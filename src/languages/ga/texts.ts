/**
 * Irish passages.
 *
 * The first one is the cross-language payoff: aimsir chaite and aimsir
 * ghnáthchaite alternate in the same paragraph, and they colour in as exactly the
 * same two blues you get from Spanish pretérito/imperfecto and French passé
 * composé/imparfait — even though Irish builds them nothing like either.
 */

import { taggedText } from '../text-builder'
import type { TaggedText } from '../types'

export const texts: TaggedText[] = [
  taggedText({
    id: 'ga-samhradh',
    title: 'An samhradh i gConamara',
    level: 'A2 — an aimsir chaite vs. an aimsir ghnáthchaite',
    body:
      'Nuair a bhí mé óg, théadh mo mhuintir go Conamara gach samhradh. Bhíodh an teach ' +
      'lán i gcónaí. Maidin amháin i mí Iúil, chuaigh mé síos go dtí an trá liom féin. ' +
      'Chonaic mé bád beag ar an uisce agus labhair mé le seanfhear a bhí ag glanadh a ' +
      'líonta. D’ól muid tae le chéile agus dúirt sé liom scéal faoin oileán.',
    verbs: [
      ['bhí', 'bí', 'aimsir_chaite', '1s', 'A single past state — the plain past.'],
      ['théadh', 'téigh', 'aimsir_ghnathchaite', '3p', '"Gach samhradh" — habitual, so the gnáthchaite.'],
      ['Bhíodh', 'bí', 'aimsir_ghnathchaite', '3s', 'Used to be, as against bhí = was.'],
      ['chuaigh', 'téigh', 'aimsir_chaite', '1s', 'One dated morning: back to the plain past.'],
      ['Chonaic', 'feic', 'aimsir_chaite', '1s'],
      ['labhair', 'labhair', 'aimsir_chaite', '1s'],
      ['bhí', 'bí', 'aimsir_chaite', '3s'],
      ['D’ól', 'ól', 'aimsir_chaite', '1p', 'A vowel-initial root takes d’ instead of lenition.'],
      ['dúirt', 'abair', 'aimsir_chaite', '3s'],
    ],
  }),

  taggedText({
    id: 'ga-plean',
    title: 'Plean don bhliain seo chugainn',
    level: 'B1 — an aimsir fháistineach agus an modh coinníollach',
    body:
      'An bhliain seo chugainn rachaidh mé go Gaillimh. Ceannóidh mé teach beag in aice ' +
      'na farraige agus foghlaimeoidh mé níos mó Gaeilge. Dá mbeadh an t-airgead agam, ' +
      'cheannóinn bád freisin. Deir mo dheirfiúr go ndéanfainn dearmad ar an mBéarla. ' +
      'Bíonn sí i gcónaí ag magadh fúm. Tar liom, a deirim léi.',
    verbs: [
      ['rachaidh', 'téigh', 'aimsir_fhaistineach', '1s'],
      ['Ceannóidh', 'ceannaigh', 'aimsir_fhaistineach', '1s', 'Second conjugation: -óidh, not -faidh.'],
      ['foghlaimeoidh', 'foghlaim', 'aimsir_fhaistineach', '1s'],
      ['mbeadh', 'bí', 'modh_coinniollach', '3s', 'Dá + conditional: the Irish unreal condition.'],
      ['cheannóinn', 'ceannaigh', 'modh_coinniollach', '1s', 'Synthetic — the person is inside the verb.'],
      ['Deir', 'abair', 'aimsir_laithreach', '3s'],
      ['ndéanfainn', 'déan', 'modh_coinniollach', '1s'],
      ['Bíonn', 'bí', 'aimsir_ghnathlaithreach', '3s', 'The present habitual — not tá. Irish keeps them apart.'],
      ['Tar', 'tar', 'modh_ordaitheach', '2s'],
      ['deirim', 'abair', 'aimsir_laithreach', '1s'],
    ],
  }),
]
