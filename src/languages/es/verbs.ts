/**
 * Spanish verbs.
 *
 * Chosen for coverage rather than for a round number: the auxiliaries the
 * compound paradigms need (haber, estar, ir), the irregular core, one clean model
 * of each conjugation class, every stem-change pattern (e>ie, o>ue, e>i, u>ue,
 * and the -ir verbs that also change in the preterite and gerund), the
 * orthographic changers, and the irregular participles.
 *
 * Forms are written in the order yo, tú, él, nosotros, vosotros, ellos. See
 * build.ts for which paradigms are derived from these and why.
 */

import { verb } from './build'
import type { VerbEntry } from '../types'

export const verbs: VerbEntry[] = [
  // ---- The irregular core -------------------------------------------
  verb({
    lemma: 'ser', gloss: 'to be (essence)', freqRank: 1, tags: ['irregular'],
    pres: ['soy', 'eres', 'es', 'somos', 'sois', 'son'],
    pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
    impf: ['era', 'eras', 'era', 'éramos', 'erais', 'eran'],
    subjPres: ['sea', 'seas', 'sea', 'seamos', 'seáis', 'sean'],
    imp2s: 'sé', ger: 'siendo', part: 'sido',
  }),
  verb({
    lemma: 'estar', gloss: 'to be (state, location)', freqRank: 2, tags: ['irregular'],
    // "estoy estando" is not Spanish.
    excludeFrom: ['presente_progresivo', 'pasado_progresivo'],
    pres: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'],
    pret: ['estuve', 'estuviste', 'estuvo', 'estuvimos', 'estuvisteis', 'estuvieron'],
    subjPres: ['esté', 'estés', 'esté', 'estemos', 'estéis', 'estén'],
    ger: 'estando', part: 'estado',
  }),
  verb({
    lemma: 'haber', gloss: 'to have (auxiliary)', freqRank: 3, tags: ['irregular'],
    // haber is only ever the auxiliary; running it through its own compounds
    // yields forms nobody says.
    excludeFrom: [
      'preterito_perfecto', 'pluscuamperfecto', 'futuro_perfecto', 'condicional_perfecto',
      'subjuntivo_perfecto', 'subjuntivo_pluscuamperfecto', 'presente_progresivo',
      'pasado_progresivo', 'futuro_perifrastico', 'imperativo', 'imperativo_negativo',
    ],
    pres: ['he', 'has', 'ha', 'hemos', 'habéis', 'han'],
    pret: ['hube', 'hubiste', 'hubo', 'hubimos', 'hubisteis', 'hubieron'],
    futStem: 'habr',
    subjPres: ['haya', 'hayas', 'haya', 'hayamos', 'hayáis', 'hayan'],
    ger: 'habiendo', part: 'habido',
  }),
  verb({
    lemma: 'tener', gloss: 'to have', freqRank: 4, tags: ['irregular', 'stem-change'],
    pres: ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen'],
    pret: ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvisteis', 'tuvieron'],
    futStem: 'tendr', imp2s: 'ten', ger: 'teniendo', part: 'tenido',
  }),
  verb({
    lemma: 'ir', gloss: 'to go', freqRank: 5, tags: ['irregular'],
    pres: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'],
    pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
    impf: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'],
    subjPres: ['vaya', 'vayas', 'vaya', 'vayamos', 'vayáis', 'vayan'],
    imp2s: 've', ger: 'yendo', part: 'ido',
  }),
  verb({
    lemma: 'hacer', gloss: 'to do, to make', freqRank: 6, tags: ['irregular', 'irregular-participle'],
    pres: ['hago', 'haces', 'hace', 'hacemos', 'hacéis', 'hacen'],
    pret: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicisteis', 'hicieron'],
    futStem: 'har', imp2s: 'haz', ger: 'haciendo', part: 'hecho',
  }),
  verb({
    lemma: 'poder', gloss: 'to be able to', freqRank: 7, tags: ['irregular', 'stem-change'],
    pres: ['puedo', 'puedes', 'puede', 'podemos', 'podéis', 'pueden'],
    pret: ['pude', 'pudiste', 'pudo', 'pudimos', 'pudisteis', 'pudieron'],
    futStem: 'podr',
    subjPres: ['pueda', 'puedas', 'pueda', 'podamos', 'podáis', 'puedan'],
    ger: 'pudiendo', part: 'podido',
  }),
  verb({
    lemma: 'decir', gloss: 'to say, to tell', freqRank: 8, tags: ['irregular', 'irregular-participle'],
    pres: ['digo', 'dices', 'dice', 'decimos', 'decís', 'dicen'],
    pret: ['dije', 'dijiste', 'dijo', 'dijimos', 'dijisteis', 'dijeron'],
    futStem: 'dir', imp2s: 'di', ger: 'diciendo', part: 'dicho',
  }),
  verb({
    lemma: 'ver', gloss: 'to see', freqRank: 9, tags: ['irregular', 'irregular-participle'],
    pres: ['veo', 'ves', 've', 'vemos', 'veis', 'ven'],
    pret: ['vi', 'viste', 'vio', 'vimos', 'visteis', 'vieron'],
    impf: ['veía', 'veías', 'veía', 'veíamos', 'veíais', 'veían'],
    ger: 'viendo', part: 'visto',
  }),
  verb({
    lemma: 'dar', gloss: 'to give', freqRank: 10, tags: ['irregular'],
    pres: ['doy', 'das', 'da', 'damos', 'dais', 'dan'],
    pret: ['di', 'diste', 'dio', 'dimos', 'disteis', 'dieron'],
    subjPres: ['dé', 'des', 'dé', 'demos', 'deis', 'den'],
    ger: 'dando', part: 'dado',
  }),
  verb({
    lemma: 'saber', gloss: 'to know (a fact)', freqRank: 11, tags: ['irregular'],
    pres: ['sé', 'sabes', 'sabe', 'sabemos', 'sabéis', 'saben'],
    pret: ['supe', 'supiste', 'supo', 'supimos', 'supisteis', 'supieron'],
    futStem: 'sabr',
    subjPres: ['sepa', 'sepas', 'sepa', 'sepamos', 'sepáis', 'sepan'],
    ger: 'sabiendo', part: 'sabido',
  }),
  verb({
    lemma: 'querer', gloss: 'to want, to love', freqRank: 12, tags: ['irregular', 'stem-change'],
    pres: ['quiero', 'quieres', 'quiere', 'queremos', 'queréis', 'quieren'],
    pret: ['quise', 'quisiste', 'quiso', 'quisimos', 'quisisteis', 'quisieron'],
    futStem: 'querr',
    subjPres: ['quiera', 'quieras', 'quiera', 'queramos', 'queráis', 'quieran'],
    ger: 'queriendo', part: 'querido',
  }),
  verb({
    lemma: 'poner', gloss: 'to put', freqRank: 13, tags: ['irregular', 'irregular-participle'],
    pres: ['pongo', 'pones', 'pone', 'ponemos', 'ponéis', 'ponen'],
    pret: ['puse', 'pusiste', 'puso', 'pusimos', 'pusisteis', 'pusieron'],
    futStem: 'pondr', imp2s: 'pon', ger: 'poniendo', part: 'puesto',
  }),
  verb({
    lemma: 'venir', gloss: 'to come', freqRank: 14, tags: ['irregular', 'stem-change'],
    pres: ['vengo', 'vienes', 'viene', 'venimos', 'venís', 'vienen'],
    pret: ['vine', 'viniste', 'vino', 'vinimos', 'vinisteis', 'vinieron'],
    futStem: 'vendr', imp2s: 'ven', ger: 'viniendo', part: 'venido',
  }),
  verb({
    lemma: 'salir', gloss: 'to leave, to go out', freqRank: 15, tags: ['irregular'],
    pres: ['salgo', 'sales', 'sale', 'salimos', 'salís', 'salen'],
    pret: ['salí', 'saliste', 'salió', 'salimos', 'salisteis', 'salieron'],
    futStem: 'saldr', imp2s: 'sal', ger: 'saliendo', part: 'salido',
  }),
  verb({
    lemma: 'traer', gloss: 'to bring', freqRank: 16, tags: ['irregular'],
    pres: ['traigo', 'traes', 'trae', 'traemos', 'traéis', 'traen'],
    pret: ['traje', 'trajiste', 'trajo', 'trajimos', 'trajisteis', 'trajeron'],
    ger: 'trayendo', part: 'traído',
  }),
  verb({
    lemma: 'caer', gloss: 'to fall', freqRank: 17, tags: ['irregular', 'orthographic'],
    pres: ['caigo', 'caes', 'cae', 'caemos', 'caéis', 'caen'],
    pret: ['caí', 'caíste', 'cayó', 'caímos', 'caísteis', 'cayeron'],
    ger: 'cayendo', part: 'caído',
  }),
  verb({
    lemma: 'oír', gloss: 'to hear', freqRank: 18, tags: ['irregular', 'orthographic'],
    pres: ['oigo', 'oyes', 'oye', 'oímos', 'oís', 'oyen'],
    pret: ['oí', 'oíste', 'oyó', 'oímos', 'oísteis', 'oyeron'],
    // The infinitive's accent is not carried into the future stem: oiré, not "oíré".
    futStem: 'oir', ger: 'oyendo', part: 'oído',
  }),
  verb({
    lemma: 'andar', gloss: 'to walk, to go about', freqRank: 19, tags: ['irregular'],
    pres: ['ando', 'andas', 'anda', 'andamos', 'andáis', 'andan'],
    pret: ['anduve', 'anduviste', 'anduvo', 'anduvimos', 'anduvisteis', 'anduvieron'],
    ger: 'andando', part: 'andado',
  }),
  verb({
    lemma: 'caber', gloss: 'to fit', freqRank: 20, tags: ['irregular'],
    pres: ['quepo', 'cabes', 'cabe', 'cabemos', 'cabéis', 'caben'],
    pret: ['cupe', 'cupiste', 'cupo', 'cupimos', 'cupisteis', 'cupieron'],
    futStem: 'cabr', ger: 'cabiendo', part: 'cabido',
  }),
  verb({
    lemma: 'conocer', gloss: 'to know (a person, a place)', freqRank: 21, tags: ['irregular'],
    pres: ['conozco', 'conoces', 'conoce', 'conocemos', 'conocéis', 'conocen'],
    pret: ['conocí', 'conociste', 'conoció', 'conocimos', 'conocisteis', 'conocieron'],
    ger: 'conociendo', part: 'conocido',
  }),
  verb({
    lemma: 'conducir', gloss: 'to drive, to lead', freqRank: 22, tags: ['irregular'],
    pres: ['conduzco', 'conduces', 'conduce', 'conducimos', 'conducís', 'conducen'],
    pret: ['conduje', 'condujiste', 'condujo', 'condujimos', 'condujisteis', 'condujeron'],
    ger: 'conduciendo', part: 'conducido',
  }),

  // ---- Regular models -----------------------------------------------
  verb({
    lemma: 'hablar', gloss: 'to speak', freqRank: 23,
    pres: ['hablo', 'hablas', 'habla', 'hablamos', 'habláis', 'hablan'],
    pret: ['hablé', 'hablaste', 'habló', 'hablamos', 'hablasteis', 'hablaron'],
    ger: 'hablando', part: 'hablado',
  }),
  verb({
    lemma: 'comer', gloss: 'to eat', freqRank: 24,
    pres: ['como', 'comes', 'come', 'comemos', 'coméis', 'comen'],
    pret: ['comí', 'comiste', 'comió', 'comimos', 'comisteis', 'comieron'],
    ger: 'comiendo', part: 'comido',
  }),
  verb({
    lemma: 'vivir', gloss: 'to live', freqRank: 25,
    pres: ['vivo', 'vives', 'vive', 'vivimos', 'vivís', 'viven'],
    pret: ['viví', 'viviste', 'vivió', 'vivimos', 'vivisteis', 'vivieron'],
    ger: 'viviendo', part: 'vivido',
  }),
  verb({
    lemma: 'trabajar', gloss: 'to work', freqRank: 26,
    pres: ['trabajo', 'trabajas', 'trabaja', 'trabajamos', 'trabajáis', 'trabajan'],
    pret: ['trabajé', 'trabajaste', 'trabajó', 'trabajamos', 'trabajasteis', 'trabajaron'],
    ger: 'trabajando', part: 'trabajado',
  }),
  verb({
    lemma: 'aprender', gloss: 'to learn', freqRank: 27,
    pres: ['aprendo', 'aprendes', 'aprende', 'aprendemos', 'aprendéis', 'aprenden'],
    pret: ['aprendí', 'aprendiste', 'aprendió', 'aprendimos', 'aprendisteis', 'aprendieron'],
    ger: 'aprendiendo', part: 'aprendido',
  }),
  verb({
    lemma: 'escribir', gloss: 'to write', freqRank: 28, tags: ['irregular-participle'],
    pres: ['escribo', 'escribes', 'escribe', 'escribimos', 'escribís', 'escriben'],
    pret: ['escribí', 'escribiste', 'escribió', 'escribimos', 'escribisteis', 'escribieron'],
    ger: 'escribiendo', part: 'escrito',
  }),
  verb({
    lemma: 'abrir', gloss: 'to open', freqRank: 29, tags: ['irregular-participle'],
    pres: ['abro', 'abres', 'abre', 'abrimos', 'abrís', 'abren'],
    pret: ['abrí', 'abriste', 'abrió', 'abrimos', 'abristeis', 'abrieron'],
    ger: 'abriendo', part: 'abierto',
  }),
  verb({
    lemma: 'recibir', gloss: 'to receive', freqRank: 30,
    pres: ['recibo', 'recibes', 'recibe', 'recibimos', 'recibís', 'reciben'],
    pret: ['recibí', 'recibiste', 'recibió', 'recibimos', 'recibisteis', 'recibieron'],
    ger: 'recibiendo', part: 'recibido',
  }),
  verb({
    lemma: 'llevar', gloss: 'to carry, to wear', freqRank: 31,
    pres: ['llevo', 'llevas', 'lleva', 'llevamos', 'lleváis', 'llevan'],
    pret: ['llevé', 'llevaste', 'llevó', 'llevamos', 'llevasteis', 'llevaron'],
    ger: 'llevando', part: 'llevado',
  }),
  verb({
    lemma: 'dejar', gloss: 'to leave, to let', freqRank: 32,
    pres: ['dejo', 'dejas', 'deja', 'dejamos', 'dejáis', 'dejan'],
    pret: ['dejé', 'dejaste', 'dejó', 'dejamos', 'dejasteis', 'dejaron'],
    ger: 'dejando', part: 'dejado',
  }),
  verb({
    lemma: 'pasar', gloss: 'to pass, to happen', freqRank: 33,
    pres: ['paso', 'pasas', 'pasa', 'pasamos', 'pasáis', 'pasan'],
    pret: ['pasé', 'pasaste', 'pasó', 'pasamos', 'pasasteis', 'pasaron'],
    ger: 'pasando', part: 'pasado',
  }),
  verb({
    lemma: 'quedar', gloss: 'to stay, to remain', freqRank: 34,
    pres: ['quedo', 'quedas', 'queda', 'quedamos', 'quedáis', 'quedan'],
    pret: ['quedé', 'quedaste', 'quedó', 'quedamos', 'quedasteis', 'quedaron'],
    ger: 'quedando', part: 'quedado',
  }),
  verb({
    lemma: 'leer', gloss: 'to read', freqRank: 35, tags: ['orthographic'],
    pres: ['leo', 'lees', 'lee', 'leemos', 'leéis', 'leen'],
    pret: ['leí', 'leíste', 'leyó', 'leímos', 'leísteis', 'leyeron'],
    ger: 'leyendo', part: 'leído',
  }),
  verb({
    lemma: 'creer', gloss: 'to believe', freqRank: 36, tags: ['orthographic'],
    pres: ['creo', 'crees', 'cree', 'creemos', 'creéis', 'creen'],
    pret: ['creí', 'creíste', 'creyó', 'creímos', 'creísteis', 'creyeron'],
    ger: 'creyendo', part: 'creído',
  }),

  // ---- Orthographic changers ----------------------------------------
  verb({
    lemma: 'llegar', gloss: 'to arrive', freqRank: 37, tags: ['orthographic'],
    pres: ['llego', 'llegas', 'llega', 'llegamos', 'llegáis', 'llegan'],
    pret: ['llegué', 'llegaste', 'llegó', 'llegamos', 'llegasteis', 'llegaron'],
    ger: 'llegando', part: 'llegado',
  }),
  verb({
    lemma: 'buscar', gloss: 'to look for', freqRank: 38, tags: ['orthographic'],
    pres: ['busco', 'buscas', 'busca', 'buscamos', 'buscáis', 'buscan'],
    pret: ['busqué', 'buscaste', 'buscó', 'buscamos', 'buscasteis', 'buscaron'],
    ger: 'buscando', part: 'buscado',
  }),

  // ---- Stem changers -------------------------------------------------
  verb({
    lemma: 'pensar', gloss: 'to think', freqRank: 39, tags: ['stem-change'],
    pres: ['pienso', 'piensas', 'piensa', 'pensamos', 'pensáis', 'piensan'],
    pret: ['pensé', 'pensaste', 'pensó', 'pensamos', 'pensasteis', 'pensaron'],
    // -ar and -er stem changers keep the unstressed stem in nosotros/vosotros.
    subjPres: ['piense', 'pienses', 'piense', 'pensemos', 'penséis', 'piensen'],
    ger: 'pensando', part: 'pensado',
  }),
  verb({
    lemma: 'empezar', gloss: 'to begin', freqRank: 40, tags: ['stem-change', 'orthographic'],
    pres: ['empiezo', 'empiezas', 'empieza', 'empezamos', 'empezáis', 'empiezan'],
    pret: ['empecé', 'empezaste', 'empezó', 'empezamos', 'empezasteis', 'empezaron'],
    subjPres: ['empiece', 'empieces', 'empiece', 'empecemos', 'empecéis', 'empiecen'],
    ger: 'empezando', part: 'empezado',
  }),
  verb({
    lemma: 'cerrar', gloss: 'to close', freqRank: 41, tags: ['stem-change'],
    pres: ['cierro', 'cierras', 'cierra', 'cerramos', 'cerráis', 'cierran'],
    pret: ['cerré', 'cerraste', 'cerró', 'cerramos', 'cerrasteis', 'cerraron'],
    subjPres: ['cierre', 'cierres', 'cierre', 'cerremos', 'cerréis', 'cierren'],
    ger: 'cerrando', part: 'cerrado',
  }),
  verb({
    lemma: 'contar', gloss: 'to count, to tell', freqRank: 42, tags: ['stem-change'],
    pres: ['cuento', 'cuentas', 'cuenta', 'contamos', 'contáis', 'cuentan'],
    pret: ['conté', 'contaste', 'contó', 'contamos', 'contasteis', 'contaron'],
    subjPres: ['cuente', 'cuentes', 'cuente', 'contemos', 'contéis', 'cuenten'],
    ger: 'contando', part: 'contado',
  }),
  verb({
    lemma: 'encontrar', gloss: 'to find', freqRank: 43, tags: ['stem-change'],
    pres: ['encuentro', 'encuentras', 'encuentra', 'encontramos', 'encontráis', 'encuentran'],
    pret: ['encontré', 'encontraste', 'encontró', 'encontramos', 'encontrasteis', 'encontraron'],
    subjPres: ['encuentre', 'encuentres', 'encuentre', 'encontremos', 'encontréis', 'encuentren'],
    ger: 'encontrando', part: 'encontrado',
  }),
  verb({
    lemma: 'jugar', gloss: 'to play', freqRank: 44, tags: ['stem-change', 'orthographic'],
    pres: ['juego', 'juegas', 'juega', 'jugamos', 'jugáis', 'juegan'],
    pret: ['jugué', 'jugaste', 'jugó', 'jugamos', 'jugasteis', 'jugaron'],
    subjPres: ['juegue', 'juegues', 'juegue', 'juguemos', 'juguéis', 'jueguen'],
    ger: 'jugando', part: 'jugado',
  }),
  verb({
    lemma: 'volver', gloss: 'to return', freqRank: 45, tags: ['stem-change', 'irregular-participle'],
    pres: ['vuelvo', 'vuelves', 'vuelve', 'volvemos', 'volvéis', 'vuelven'],
    pret: ['volví', 'volviste', 'volvió', 'volvimos', 'volvisteis', 'volvieron'],
    subjPres: ['vuelva', 'vuelvas', 'vuelva', 'volvamos', 'volváis', 'vuelvan'],
    ger: 'volviendo', part: 'vuelto',
  }),
  verb({
    lemma: 'entender', gloss: 'to understand', freqRank: 46, tags: ['stem-change'],
    pres: ['entiendo', 'entiendes', 'entiende', 'entendemos', 'entendéis', 'entienden'],
    pret: ['entendí', 'entendiste', 'entendió', 'entendimos', 'entendisteis', 'entendieron'],
    subjPres: ['entienda', 'entiendas', 'entienda', 'entendamos', 'entendáis', 'entiendan'],
    ger: 'entendiendo', part: 'entendido',
  }),
  verb({
    lemma: 'perder', gloss: 'to lose', freqRank: 47, tags: ['stem-change'],
    pres: ['pierdo', 'pierdes', 'pierde', 'perdemos', 'perdéis', 'pierden'],
    pret: ['perdí', 'perdiste', 'perdió', 'perdimos', 'perdisteis', 'perdieron'],
    subjPres: ['pierda', 'pierdas', 'pierda', 'perdamos', 'perdáis', 'pierdan'],
    ger: 'perdiendo', part: 'perdido',
  }),
  // The -ir stem changers: unlike -ar/-er, these change in nosotros/vosotros of
  // the subjunctive, in the 3rd person of the preterite, and in the gerund.
  verb({
    lemma: 'pedir', gloss: 'to ask for', freqRank: 48, tags: ['stem-change'],
    pres: ['pido', 'pides', 'pide', 'pedimos', 'pedís', 'piden'],
    pret: ['pedí', 'pediste', 'pidió', 'pedimos', 'pedisteis', 'pidieron'],
    subjPres: ['pida', 'pidas', 'pida', 'pidamos', 'pidáis', 'pidan'],
    ger: 'pidiendo', part: 'pedido',
  }),
  verb({
    lemma: 'seguir', gloss: 'to follow, to continue', freqRank: 49, tags: ['stem-change', 'orthographic'],
    pres: ['sigo', 'sigues', 'sigue', 'seguimos', 'seguís', 'siguen'],
    pret: ['seguí', 'seguiste', 'siguió', 'seguimos', 'seguisteis', 'siguieron'],
    subjPres: ['siga', 'sigas', 'siga', 'sigamos', 'sigáis', 'sigan'],
    ger: 'siguiendo', part: 'seguido',
  }),
  verb({
    lemma: 'sentir', gloss: 'to feel, to be sorry', freqRank: 50, tags: ['stem-change'],
    pres: ['siento', 'sientes', 'siente', 'sentimos', 'sentís', 'sienten'],
    pret: ['sentí', 'sentiste', 'sintió', 'sentimos', 'sentisteis', 'sintieron'],
    subjPres: ['sienta', 'sientas', 'sienta', 'sintamos', 'sintáis', 'sientan'],
    ger: 'sintiendo', part: 'sentido',
  }),
  verb({
    lemma: 'dormir', gloss: 'to sleep', freqRank: 51, tags: ['stem-change'],
    pres: ['duermo', 'duermes', 'duerme', 'dormimos', 'dormís', 'duermen'],
    pret: ['dormí', 'dormiste', 'durmió', 'dormimos', 'dormisteis', 'durmieron'],
    subjPres: ['duerma', 'duermas', 'duerma', 'durmamos', 'durmáis', 'duerman'],
    ger: 'durmiendo', part: 'dormido',
  }),
  verb({
    lemma: 'morir', gloss: 'to die', freqRank: 52, tags: ['stem-change', 'irregular-participle'],
    pres: ['muero', 'mueres', 'muere', 'morimos', 'morís', 'mueren'],
    pret: ['morí', 'moriste', 'murió', 'morimos', 'moristeis', 'murieron'],
    subjPres: ['muera', 'mueras', 'muera', 'muramos', 'muráis', 'mueran'],
    ger: 'muriendo', part: 'muerto',
  }),
]
