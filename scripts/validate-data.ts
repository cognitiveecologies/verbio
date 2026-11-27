/**
 * Data integrity check for every language pack.
 *
 * This is the safety net for a self-testing app: a wrong form here doesn't crash
 * anything, it just quietly teaches you the wrong thing. Run it before trusting a
 * pack.
 *
 *   npm run validate
 */

import { swatchKey, resolveCell } from '../src/theme/resolveColor'
import { conjugate, personsFor } from '../src/languages/conjugate'
import { LANGUAGE_METAS, makePack } from '../src/languages/registry'
import { NONFINITE, POLARITIES, type LanguagePack } from '../src/languages/types'

import { verbs as esVerbs } from '../src/languages/es/verbs'
import { texts as esTexts } from '../src/languages/es/texts'
import { verbs as frVerbs } from '../src/languages/fr/verbs'
import { texts as frTexts } from '../src/languages/fr/texts'
import { verbs as gaVerbs } from '../src/languages/ga/verbs'
import { texts as gaTexts } from '../src/languages/ga/texts'
import { irregulars as gaIrregulars } from '../src/languages/ga/irregulars'

const DATA: Record<
  string,
  [typeof esVerbs, typeof esTexts, LanguagePack['irregulars']?]
> = {
  es: [esVerbs, esTexts],
  fr: [frVerbs, frTexts],
  ga: [gaVerbs, gaTexts, gaIrregulars],
}

const errors: string[] = []
const warnings: string[] = []

const fail = (msg: string) => errors.push(msg)
const warn = (msg: string) => warnings.push(msg)

function checkColours(pack: LanguagePack) {
  const { code, paradigms } = pack.meta
  const seen = new Map<string, string>()

  for (const p of paradigms) {
    let key: string
    try {
      key = swatchKey(p.cell)
    } catch (e) {
      fail(`${code}: paradigm "${p.id}" — ${(e as Error).message}`)
      continue
    }

    const clash = seen.get(key)
    if (clash) {
      fail(
        `${code}: "${p.id}" and "${clash}" both resolve to ${key}. Two paradigms in one ` +
          `language cannot share a swatch — the identification palette would be ambiguous.`,
      )
    }
    seen.set(key, p.id)

    const resolved = resolveCell(p.cell)
    if (resolved.derived) {
      warn(`${code}: "${p.id}" uses a derived colour (${key}, near ${resolved.base.id}).`)
    }
  }
}

function checkVerbs(pack: LanguagePack) {
  const { code } = pack.meta
  const lemmas = new Set(pack.verbs.map((v) => v.lemma))

  if (lemmas.size !== pack.verbs.length) fail(`${code}: duplicate lemmas in the verb list.`)

  const personIds = new Set(pack.meta.persons.map((p) => p.id))
  const paradigmIds = new Set(pack.meta.paradigms.map((p) => p.id))

  for (const p of pack.meta.paradigms) {
    // Every auxiliary a compound paradigm names has to actually be in the pack,
    // or that whole paradigm silently produces nothing.
    if (p.build) {
      if (!paradigmIds.has(p.build.auxParadigm)) {
        fail(`${code}: "${p.id}" builds on unknown paradigm "${p.build.auxParadigm}".`)
      }
      if (!paradigmIds.has(p.build.part)) {
        fail(`${code}: "${p.id}" builds on unknown paradigm "${p.build.part}".`)
      }
      if (!lemmas.has(p.build.aux)) {
        fail(`${code}: "${p.id}" needs auxiliary "${p.build.aux}", which is not in the verb list.`)
      }
    }
    if (p.wrap && !paradigmIds.has(p.wrap.from)) {
      fail(`${code}: "${p.id}" wraps unknown paradigm "${p.wrap.from}".`)
    }
    if (p.persons) {
      for (const id of p.persons) {
        if (!personIds.has(id)) fail(`${code}: "${p.id}" lists unknown person "${id}".`)
      }
    }
  }

  for (const verb of pack.verbs) {
    for (const paradigmId of Object.keys(verb.forms)) {
      if (!paradigmIds.has(paradigmId)) {
        fail(`${code}: ${verb.lemma} has forms for unknown paradigm "${paradigmId}".`)
      }
    }
    if (verb.aux && !lemmas.has(verb.aux)) {
      fail(`${code}: ${verb.lemma} names auxiliary "${verb.aux}", which is not in the verb list.`)
    }

    for (const paradigm of pack.meta.paradigms) {
      const persons = personsFor(pack, paradigm, true)
      const filled = persons.filter((person) => conjugate(pack, verb, paradigm.id, person))

      // Partial paradigms are the real hazard: a drill would present the missing
      // slots as if they were simply not applicable.
      if (filled.length > 0 && filled.length < persons.length) {
        const missing = persons.filter((p) => !filled.includes(p))
        // vos is a declared regional variant nobody is expected to author.
        const real = missing.filter((m) => m !== '2s_vos')
        if (real.length) {
          fail(`${code}: ${verb.lemma}/${paradigm.id} is missing ${real.join(', ')}.`)
        }
      }

      for (const person of filled) {
        for (const form of conjugate(pack, verb, paradigm.id, person)!) {
          if (!form.trim()) fail(`${code}: ${verb.lemma}/${paradigm.id}/${person} is blank.`)
          if (/undefined|null/.test(form)) {
            fail(`${code}: ${verb.lemma}/${paradigm.id}/${person} = "${form}" — bad composition.`)
          }
        }
      }
    }
  }
}

function checkIrregulars(pack: LanguagePack) {
  const { code } = pack.meta
  const set = pack.irregulars

  if (pack.meta.irregularDrill && !set) {
    fail(`${code}: meta.irregularDrill is set but the pack has no irregular set.`)
  }
  if (!set) return
  if (!pack.meta.irregularDrill) {
    fail(`${code}: has an irregular set but meta.irregularDrill is not set, so it can't be reached.`)
  }

  const paradigmIds = new Set(pack.meta.paradigms.map((p) => p.id))
  const persons = pack.meta.persons.filter((p) => !p.variant).map((p) => p.id)
  const lemmas = new Set<string>()

  for (const v of set.verbs) {
    if (lemmas.has(v.lemma)) fail(`${code}: irregular "${v.lemma}" is listed twice.`)
    lemmas.add(v.lemma)

    for (const [paradigmId, forms] of Object.entries(v.forms)) {
      if (!paradigmIds.has(paradigmId)) {
        fail(`${code}: irregular ${v.lemma} has forms for unknown paradigm "${paradigmId}".`)
      }
      for (const polarity of POLARITIES) {
        for (const person of persons) {
          const list = forms[polarity]?.[person]
          if (!list?.length) {
            fail(`${code}: irregular ${v.lemma}/${paradigmId} has no ${polarity} form for ${person}.`)
          }
          for (const f of list ?? []) {
            if (!f.trim()) fail(`${code}: irregular ${v.lemma}/${paradigmId}/${polarity}/${person} is blank.`)
          }
        }
        for (const person of Object.keys(forms[polarity] ?? {})) {
          if (!persons.includes(person)) {
            fail(`${code}: irregular ${v.lemma}/${paradigmId}/${polarity} has unknown person "${person}".`)
          }
        }
      }
    }
  }

  const inLevels = new Set<string>()
  for (const level of set.levels) {
    if (!level.paradigmIds.length) fail(`${code}: irregular level "${level.id}" has no paradigms.`)
    for (const id of level.paradigmIds) {
      if (!paradigmIds.has(id)) fail(`${code}: irregular level "${level.id}" names unknown paradigm "${id}".`)
      if (inLevels.has(id)) fail(`${code}: paradigm "${id}" is in two irregular levels.`)
      inLevels.add(id)
      if (!set.verbs.some((v) => v.forms[id])) {
        fail(`${code}: irregular level "${level.id}" has no verb with "${id}", so it can never be passed.`)
      }
    }
  }
  console.log(`  ${code}: ${set.verbs.length} irregular verbs across ${set.levels.length} levels`)
}

function checkTexts(pack: LanguagePack) {
  const { code } = pack.meta
  const paradigmIds = new Set(pack.meta.paradigms.map((p) => p.id))
  const personIds = new Set(pack.meta.persons.map((p) => p.id))
  const lemmas = new Set(pack.verbs.map((v) => v.lemma))
  const ids = new Set<string>()

  for (const text of pack.texts) {
    if (ids.has(text.id)) fail(`${code}: duplicate text id "${text.id}".`)
    ids.add(text.id)

    if (!text.verbs.length) warn(`${code}: text "${text.id}" has no tagged verbs.`)

    let previousEnd = -1
    for (const v of text.verbs) {
      // The check that matters: a tag must still point at the words it claims to.
      const actual = text.body.slice(v.start, v.end)
      if (actual !== v.surface) {
        fail(
          `${code}/${text.id}: tag at ${v.start}-${v.end} claims "${v.surface}" but the ` +
            `passage has "${actual}".`,
        )
      }
      if (v.start < previousEnd) {
        fail(`${code}/${text.id}: tag "${v.surface}" at ${v.start} overlaps the previous one.`)
      }
      previousEnd = v.end

      if (!paradigmIds.has(v.paradigmId)) {
        fail(`${code}/${text.id}: "${v.surface}" tagged with unknown paradigm "${v.paradigmId}".`)
      }
      if (v.person && v.person !== NONFINITE && !personIds.has(v.person)) {
        fail(`${code}/${text.id}: "${v.surface}" tagged with unknown person "${v.person}".`)
      }
      // Not an error — passages are allowed to use verbs the drill doesn't cover.
      if (!lemmas.has(v.lemma)) {
        warn(`${code}/${text.id}: "${v.surface}" has lemma "${v.lemma}", not in the verb list.`)
      }
    }
  }
}

function coverage(pack: LanguagePack) {
  const drillable = pack.meta.paradigms.filter((p) => !p.archaic)
  const covered = drillable.filter((p) =>
    pack.verbs.some((v) =>
      personsFor(pack, p, false).some((person) => conjugate(pack, v, p.id, person)),
    ),
  )
  const empty = drillable.filter((p) => !covered.includes(p))

  let slots = 0
  for (const p of pack.meta.paradigms) {
    for (const v of pack.verbs) {
      slots += personsFor(pack, p, false).filter((person) => conjugate(pack, v, p.id, person)).length
    }
  }

  console.log(
    `  ${pack.meta.code}: ${pack.verbs.length} verbs, ${pack.meta.paradigms.length} paradigms, ` +
      `${pack.texts.length} texts, ${slots} drillable slots`,
  )
  if (empty.length) {
    console.log(`     no data yet for: ${empty.map((p) => p.id).join(', ')}`)
  }
}

console.log('Validating language packs…\n')

for (const meta of LANGUAGE_METAS) {
  const [verbs, texts, irregulars] = DATA[meta.code]
  const pack = makePack(meta, verbs, texts, irregulars)
  checkColours(pack)
  checkVerbs(pack)
  checkTexts(pack)
  checkIrregulars(pack)
  coverage(pack)
}

console.log('')
for (const w of warnings) console.log(`  note   ${w}`)
if (warnings.length) console.log('')

if (errors.length) {
  for (const e of errors) console.error(`  ERROR  ${e}`)
  console.error(`\n${errors.length} problem(s) found.`)
  process.exit(1)
}

console.log('All packs valid.')
