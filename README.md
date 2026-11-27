# Verbio

Two drills for the two things that stay hard after you can already read a language:
producing conjugations fast, and naming what tense something is when you see it.

Irish also has an **Irregulars** section (`src/irregulars/`): the eleven irregular verbs,
one tense per level, each as a statement, a negative and a question, in every person
including the saorbhriathar. A level is passed when every verb has been answered right
in every form and person twice. Statements come from the main pack; the negative and
question forms are derived from a small curated table in `src/languages/ga/irregulars.ts`,
and `npm test` checks them against forms taken from published inflection tables and
against Irish's mutation rules, so a typo can't quietly teach the wrong form.

## Try it

**Live:** https://cognitiveecologies.github.io/verbio/

Verbio has no backend. The language packs are bundled and your progress stays in your
own browser's localStorage, so nothing you type leaves your device. After the first
visit it works offline, and Chrome or Edge can install it as an app (⊕ in the
address bar).

## Run it locally

```bash
npm install
npm run dev
```

| | |
|---|---|
| `npm run dev` | dev server on :5183, for editing |
| `npm run app` | build and open the production preview (with the service worker) |
| `npm test` | unit tests (colour resolver, grader, conjugation engine, sampler, levels) |
| `npm run validate` | data integrity across every language pack |
| `npm run build` | production build into `dist/` |

**Why two ports.** Dev runs with no service worker; the preview has one. A worker
registered on the dev origin would serve cached modules over the top of hot reload.

## Deploying

`.github/workflows/pages.yml` builds and publishes to GitHub Pages on every push to
`main`. In the repo's **Settings → Pages**, set **Source** to **GitHub Actions** once.
The workflow sets `BASE_PATH` to `/<repo name>/` so assets resolve under the
project sub-path.

## The colour system

The load-bearing idea. A single language-independent registry of tense-aspect-mood
**cells** (`src/theme/tam-registry.ts`) assigns each one a hue family and a step:

- **hue = the TAM zone** — past blue, present green, future violet, conditional
  amber, subjunctive magenta, imperative red, non-finite slate
- **step = aspect** within that zone

Languages never pick colours. Each one maps its *natively named* paradigms onto a
cell, and the colour follows. So `pretérito`, `passé composé` and `aimsir chaite`
are not coincidentally the same blue — they are the same cell, and they cannot
drift apart.

Cells are keyed by **function, not morphology**. A compound form that does a simple
past's job shares the simple past's colour.

### When a language has something the registry doesn't

It declares a neighbour instead of an exact cell:

```ts
cell: { nearest: 'past.perfective', offset: -1 }   // French passé simple → past/540
```

The resolver derives a shade one step away in the same family, deterministically,
and `npm run validate` fails the build if two paradigms in one language ever land
on the same swatch. "Same colour for the same thing, similar colour for something
new" is enforced mechanically rather than by discipline.

### Things that are deliberately not colours

Voice and impersonality. Irish **saorbhriathar** is a voice, not a tense, so it
lives as a person slot in the paradigm table. Giving it a hue would start a second
colour language competing with the first.

### Accessibility

Seven hues is a lot, so colour is never the only channel:

- every swatch carries a short code (`PRF`, `IPF`, `SBJ-I`…), always visible in the
  palette and optionally inline
- a **wide-separation palette** in settings moves conditional off amber to teal and
  imperative off red to orange-brown
- the ramp is spaced so adjacent steps stay distinguishable on lightness alone
- a unit test asserts every swatch clears 4.5:1 contrast in both themes — this is
  what pins the light ramp to L ≤ 0.535 and the dark ramp to L ≥ 0.53

## Adding a language

Copy `src/languages/_template/`, fill it in, register it in `registry.ts`. That's
the whole change — no code outside the pack. The template carries notes for the
languages already planned (Arabic, Russian, Welsh), including the awkward cases.

Packs are TypeScript rather than JSON so a mistyped paradigm id is a compile error
instead of a silent hole in a drill.

### Curated vs. derived data

Both, chosen per paradigm on one rule: **derive only what a grammar states without
exceptions.**

Curated — Spanish `presente`/`pretérito`, French `présent`, all of Irish. Derived —
future and conditional from a declared stem, the imperfect subjunctive from the 3rd
plural preterite, compound tenses from auxiliary + participle. Hand-typing the
~4,000 compound forms a full Spanish table needs would introduce far more errors
than the composition can, and an app you test yourself against must not teach you a
typo.

Text tags are resolved by scanning (`text-builder.ts`), never by hand-written
offsets, and the validator asserts every tag still slices back to the word it
claims.

## Levels and scaffolding

Per language, four levels. Two different things ramp up, and they are kept apart on
purpose: **levels 1→2 widen what you are asked**, **levels 2→4 withdraw the help**.
Learning a new mood and losing your scaffolding in the same step is how people stall.

| Level | Asked for | Help on every card |
|---|---|---|
| 1 · One tense at a time | indicative tenses, **one at a time** | rule + worked example |
| 2 · Tenses and moods | the whole inventory | rule + worked example |
| 3 · Example only | everything | worked example |
| 4 · Unprompted | everything | nothing |

**Level 1 stages the tenses.** You start with one — Spanish opens on `presente` — and
a new one unlocks each time you get 15 right. Everything you have earned stays open,
plus exactly one unfinished tense, so there is always precisely one new thing in
front of you. Moods never appear at level 1.

**Your level is set by your weakest paradigm in scope.** Level 2 needs 15 correct in
every *tense*; level 3 needs 15 in every tense *and mood*; level 4 needs 30 in every
one. Grinding the preterite to 500 moves nothing while the future perfect sits at
zero. The level card lists exactly what is holding you back, and each entry there is
a button that drills only that.

Tense vs. mood is read off the colour family, so it needs no separate annotation and
works for a new language automatically. The **conditional is filed as a mood** —
traditional Spanish grammar files it with the indicative, but it is irrealis in the
way the subjunctive is, and level 1 is meant to be about placing events in time.

The worked example always uses a **different verb** than the one on the card, so it
shows the shape of the conjugation without handing you the answer. When the card asks
for Irish `ól` in the negative imperative, you get `Ná bris an fhuinneog` rather than
`Ná hól é sin` — which would have given away the h-insertion.

## Practising one tense or mood

Under the drill setup, every tense and mood is listed with your running tally, grouped
into tenses / moods / non-finite. One click starts a session drawing only from it.

Focused practice deliberately **ignores the level-1 unlock**. The staged curriculum is
a default path, not a cage: if you want to work on the subjunctive early that is a
considered choice, and it still counts toward levelling normally.

Identification-mode answers are tracked separately and do **not** count toward levels —
recognising a tense in a passage and producing one cold are different skills, and the
levels gate on production.

## Grading

Three tiers, not two. An accent-only miss is **almost**: it counts as correct so the
rhythm survives, and the dropped diacritic is underlined so it doesn't rot. Strict
mode turns the tier off.

Each language declares `protect` — characters that must never be folded as accents.
Spanish `ñ` is the motivating case: folding `ñ→n` would score `anos` as an
almost-right `años` and quietly train the error.

## Current data

| | verbs | paradigms | texts | drillable forms |
|---|---|---|---|---|
| Spanish | 52 | 21 | 5 | 4,669 |
| French | 20 | 19 | 2 | 1,854 |
| Irish | 12 | 13 | 2 | 684 |

## Known gaps

- **Discontinuous verb forms.** Tag spans are contiguous, so French `ne l'ai jamais
  oublié` can't be tagged as one verb. Passages currently avoid the construction;
  supporting it means a multi-span tag model.
- **Reflexive verbs** are not seeded in Spanish.
- **Non-Latin input.** The schema carries `script` and `dir`, and the drill input
  honours `dir`, but nothing has exercised RTL or Cyrillic yet.
- **Progress is localStorage**, which is not durable. Export from Settings.

## License

MIT. See [LICENSE](LICENSE).
