import type { HintMap } from '../hints'

/**
 * Spanish rules and worked examples.
 *
 * A rule here is one line you can read mid-drill without losing the thread:
 * what the tense *means*, then the one mechanical step. The long version lives in
 * `formation` on the paradigm and is shown when you miss.
 *
 * Examples deliberately use ordinary high-frequency verbs, and there are always
 * two on different lemmas so the drill can avoid handing you the answer.
 */
export const HINTS: HintMap = {
  presente: {
    rule: 'What happens now, or is generally true. The unmarked default.',
    examples: [
      { text: 'Yo trabajo en una escuela.', form: 'trabajo', lemma: 'trabajar', en: 'I work at a school.' },
      { text: 'Ellos comen a las dos.', form: 'comen', lemma: 'comer', en: 'They eat at two.' },
    ],
  },
  preterito: {
    rule: 'One finished event in the past. It happened, and it is over.',
    examples: [
      { text: 'Ayer hablé con mi hermana.', form: 'hablé', lemma: 'hablar', en: 'Yesterday I spoke with my sister.' },
      { text: 'Comimos en el jardín.', form: 'Comimos', lemma: 'comer', en: 'We ate in the garden.' },
    ],
  },
  imperfecto: {
    rule: 'What used to happen or was going on — background, habit, no endpoint.',
    examples: [
      { text: 'De niño vivía en Madrid.', form: 'vivía', lemma: 'vivir', en: 'As a child I lived in Madrid.' },
      { text: 'Siempre comíamos juntos.', form: 'comíamos', lemma: 'comer', en: 'We always used to eat together.' },
    ],
  },
  futuro: {
    rule: 'What will happen. Endings go on the whole infinitive: hablar + é.',
    examples: [
      { text: 'Mañana hablaré con el jefe.', form: 'hablaré', lemma: 'hablar', en: 'Tomorrow I will speak to the boss.' },
      { text: 'Ellos vivirán en Dublín.', form: 'vivirán', lemma: 'vivir', en: 'They will live in Dublin.' },
    ],
  },
  condicional: {
    rule: 'What would happen. Same stem as the future, but the -ía endings.',
    examples: [
      { text: 'Yo hablaría con ella, pero no está.', form: 'hablaría', lemma: 'hablar', en: 'I would speak with her, but she is not here.' },
      { text: '¿Comerías algo ahora?', form: 'Comerías', lemma: 'comer', en: 'Would you eat something now?' },
    ],
  },
  preterito_perfecto: {
    rule: 'Has happened, in a stretch of time that includes now. he/has/ha + participle.',
    examples: [
      { text: 'Hoy he trabajado mucho.', form: 'he trabajado', lemma: 'trabajar', en: 'Today I have worked a lot.' },
      { text: 'Esta semana hemos comido fuera.', form: 'hemos comido', lemma: 'comer', en: 'This week we have eaten out.' },
    ],
  },
  pluscuamperfecto: {
    rule: 'Had already happened before another past event. había + participle.',
    examples: [
      { text: 'Cuando llegué, ya habían comido.', form: 'habían comido', lemma: 'comer', en: 'When I arrived, they had already eaten.' },
      { text: 'Yo había vivido allí antes.', form: 'había vivido', lemma: 'vivir', en: 'I had lived there before.' },
    ],
  },
  futuro_perfecto: {
    rule: 'Will already be finished by some future point. habré + participle.',
    examples: [
      { text: 'Para mayo habré terminado el curso.', form: 'habré terminado', lemma: 'terminar', en: 'By May I will have finished the course.' },
      { text: 'Mañana ya habremos hablado con ellos.', form: 'habremos hablado', lemma: 'hablar', en: 'By tomorrow we will have spoken with them.' },
    ],
  },
  condicional_perfecto: {
    rule: 'Would have happened, but did not. habría + participle.',
    examples: [
      { text: 'Yo habría hablado, pero no me dejaron.', form: 'habría hablado', lemma: 'hablar', en: 'I would have spoken, but they did not let me.' },
      { text: 'Ellos habrían venido con más tiempo.', form: 'habrían venido', lemma: 'venir', en: 'They would have come with more time.' },
    ],
  },
  presente_progresivo: {
    rule: 'Happening at this very moment. estar + -ando / -iendo.',
    examples: [
      { text: 'Estoy leyendo tu carta.', form: 'Estoy leyendo', lemma: 'leer', en: 'I am reading your letter.' },
      { text: 'Los niños están comiendo.', form: 'están comiendo', lemma: 'comer', en: 'The children are eating.' },
    ],
  },
  pasado_progresivo: {
    rule: 'Was in the middle of happening. estaba + -ando / -iendo.',
    examples: [
      { text: 'Estaba leyendo cuando sonó el teléfono.', form: 'Estaba leyendo', lemma: 'leer', en: 'I was reading when the phone rang.' },
      { text: 'Estábamos comiendo a esa hora.', form: 'Estábamos comiendo', lemma: 'comer', en: 'We were eating at that time.' },
    ],
  },
  futuro_perifrastico: {
    rule: 'Going to do it. Present of ir + a + the infinitive.',
    examples: [
      { text: 'Voy a hablar con ella mañana.', form: 'Voy a hablar', lemma: 'hablar', en: 'I am going to speak with her tomorrow.' },
      { text: 'Vamos a comer a las tres.', form: 'Vamos a comer', lemma: 'comer', en: 'We are going to eat at three.' },
    ],
  },
  subjuntivo_presente: {
    rule: 'After wanting, doubt, emotion or purpose. Take the yo form, drop -o, swap the vowel.',
    examples: [
      { text: 'Quiero que hables con él.', form: 'hables', lemma: 'hablar', en: 'I want you to speak with him.' },
      { text: 'Espero que coman bien.', form: 'coman', lemma: 'comer', en: 'I hope they eat well.' },
    ],
  },
  subjuntivo_imperfecto: {
    rule: 'Irrealis in the past, and the "si" of unreal conditions. From the ellos preterite.',
    examples: [
      { text: 'Si hablara español, trabajaría allí.', form: 'hablara', lemma: 'hablar', en: 'If I spoke Spanish, I would work there.' },
      { text: 'Quería que comiéramos juntos.', form: 'comiéramos', lemma: 'comer', en: 'He wanted us to eat together.' },
    ],
  },
  subjuntivo_perfecto: {
    rule: 'Subjunctive, and already done. haya + participle.',
    examples: [
      { text: 'Espero que hayas comido.', form: 'hayas comido', lemma: 'comer', en: 'I hope you have eaten.' },
      { text: 'Me alegro de que hayan llegado.', form: 'hayan llegado', lemma: 'llegar', en: 'I am glad they have arrived.' },
    ],
  },
  subjuntivo_pluscuamperfecto: {
    rule: 'The "si hubiera" of lost chances — it did not happen. hubiera + participle.',
    examples: [
      { text: 'Si hubiera hablado, todo sería distinto.', form: 'hubiera hablado', lemma: 'hablar', en: 'If I had spoken, everything would be different.' },
      { text: 'Ojalá hubiéramos comido antes.', form: 'hubiéramos comido', lemma: 'comer', en: 'If only we had eaten earlier.' },
    ],
  },
  imperativo: {
    rule: 'A direct order. For tú it is the él form of the present.',
    examples: [
      { text: '¡Habla más despacio!', form: 'Habla', lemma: 'hablar', en: 'Speak more slowly!' },
      { text: 'Come la sopa.', form: 'Come', lemma: 'comer', en: 'Eat the soup.' },
    ],
  },
  imperativo_negativo: {
    rule: 'Telling someone not to. no + the present subjunctive, tú included.',
    examples: [
      { text: 'No hables tan rápido.', form: 'No hables', lemma: 'hablar', en: 'Do not speak so fast.' },
      { text: 'No comas eso.', form: 'No comas', lemma: 'comer', en: 'Do not eat that.' },
    ],
  },
  infinitivo: {
    rule: 'The dictionary form, ending in -ar, -er or -ir. Carries no tense.',
    examples: [
      { text: 'Quiero hablar contigo.', form: 'hablar', lemma: 'hablar', en: 'I want to speak with you.' },
      { text: 'Es importante comer bien.', form: 'comer', lemma: 'comer', en: 'It is important to eat well.' },
    ],
  },
  gerundio: {
    rule: 'The -ing form: -ando for -ar verbs, -iendo for -er and -ir.',
    examples: [
      { text: 'Sigue hablando.', form: 'hablando', lemma: 'hablar', en: 'He carries on talking.' },
      { text: 'Pasamos la tarde leyendo.', form: 'leyendo', lemma: 'leer', en: 'We spent the afternoon reading.' },
    ],
  },
  participio: {
    rule: 'The -ado / -ido form that compounds are built from.',
    examples: [
      { text: 'El trabajo está terminado.', form: 'terminado', lemma: 'terminar', en: 'The work is finished.' },
      { text: 'Tengo el libro leído.', form: 'leído', lemma: 'leer', en: 'I have the book read.' },
    ],
  },
}
