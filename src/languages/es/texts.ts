/**
 * Spanish passages for identification mode.
 *
 * Each one is built around a contrast that is hard to *see* rather than hard to
 * conjugate — pretérito against imperfecto, the present perfect against the
 * narrative past, conditional against imperfect subjunctive. A passage where
 * every verb is the same tense would colour in nicely and teach nothing.
 */

import { taggedText } from '../text-builder'
import type { TaggedText } from '../types'

export const texts: TaggedText[] = [
  taggedText({
    id: 'es-abuela',
    title: 'El gato de mi abuela',
    level: 'A2 — pretérito vs. imperfecto',
    body:
      'Cuando era niña, mi abuela vivía en un pueblo pequeño cerca del mar. Todos los ' +
      'veranos íbamos a visitarla. Un sábado de julio, mientras ella hacía la comida, oí ' +
      'un ruido en el patio. Salí al jardín y vi un gato blanco debajo del limonero. Lo ' +
      'busqué entre las plantas, pero no vino. Mi abuela me dijo que ese gato siempre ' +
      'estaba allí. Aquella tarde le dimos leche y el gato se quedó con nosotros.',
    verbs: [
      ['era', 'ser', 'imperfecto', '1s', 'Background description, not an event — so imperfecto.'],
      ['vivía', 'vivir', 'imperfecto', '3s', 'An ongoing state with no endpoint in view.'],
      ['íbamos', 'ir', 'imperfecto', '1p', '"Todos los veranos" marks it as habitual.'],
      ['hacía', 'hacer', 'imperfecto', '3s', '"Mientras" sets a scene the main event interrupts.'],
      ['oí', 'oír', 'preterito', '1s', 'The interrupting event: bounded, complete.'],
      ['Salí', 'salir', 'preterito', '1s'],
      ['vi', 'ver', 'preterito', '1s'],
      ['busqué', 'buscar', 'preterito', '1s'],
      ['vino', 'venir', 'preterito', '3s'],
      ['dijo', 'decir', 'preterito', '3s'],
      ['estaba', 'estar', 'imperfecto', '3s', '"Siempre" — a standing state, back to imperfecto.'],
      ['dimos', 'dar', 'preterito', '1p'],
      ['quedó', 'quedar', 'preterito', '3s'],
    ],
  }),

  taggedText({
    id: 'es-semana',
    title: 'Una semana difícil',
    level: 'B1 — perfecto vs. pretérito vs. pluscuamperfecto',
    body:
      'Esta semana he trabajado demasiado. El lunes llegué tarde a la oficina porque ' +
      'había perdido las llaves. El martes escribí tres informes y no comí nada hasta ' +
      'las cuatro. Hoy he abierto el correo y he encontrado un mensaje del director. ' +
      'Dice que ya había leído mi informe antes de la reunión. Todavía no he podido ' +
      'contestarle.',
    verbs: [
      ['he trabajado', 'trabajar', 'preterito_perfecto', '1s', '"Esta semana" is still going — present-anchored.'],
      ['llegué', 'llegar', 'preterito', '1s', '"El lunes" closes the time frame off.'],
      ['había perdido', 'perder', 'pluscuamperfecto', '1s', 'Before the arriving — a past behind a past.'],
      ['escribí', 'escribir', 'preterito', '1s'],
      ['comí', 'comer', 'preterito', '1s'],
      ['he abierto', 'abrir', 'preterito_perfecto', '1s', '"Hoy" keeps it inside the current period.'],
      ['he encontrado', 'encontrar', 'preterito_perfecto', '1s'],
      ['Dice', 'decir', 'presente', '3s'],
      ['había leído', 'leer', 'pluscuamperfecto', '3s'],
      ['he podido', 'poder', 'preterito_perfecto', '1s'],
    ],
  }),

  taggedText({
    id: 'es-si-tuviera',
    title: 'Si tuviera más tiempo',
    level: 'B1 — condicional y subjuntivo',
    body:
      'Si tuviera más tiempo, aprendería irlandés. Iría a Galway en verano y viviría con ' +
      'una familia del lugar. Mis amigos me dijeron que si estudiara dos horas al día, ' +
      'hablaría bien en un año. No sé si sería verdad, pero me gustaría intentarlo. Si ' +
      'hubiera empezado hace diez años, ya lo entendería todo.',
    verbs: [
      ['tuviera', 'tener', 'subjuntivo_imperfecto', '1s', 'The "si" clause of an unreal condition takes the subjunctive.'],
      ['aprendería', 'aprender', 'condicional', '1s', 'The result clause takes the conditional. The pair is fixed.'],
      ['Iría', 'ir', 'condicional', '1s'],
      ['viviría', 'vivir', 'condicional', '1s'],
      ['dijeron', 'decir', 'preterito', '3p'],
      ['estudiara', 'estudiar', 'subjuntivo_imperfecto', '1s'],
      ['hablaría', 'hablar', 'condicional', '1s'],
      ['sé', 'saber', 'presente', '1s'],
      ['sería', 'ser', 'condicional', '3s'],
      ['gustaría', 'gustar', 'condicional', '3s'],
      ['hubiera empezado', 'empezar', 'subjuntivo_pluscuamperfecto', '1s', 'Fully counterfactual: it did not happen.'],
      ['entendería', 'entender', 'condicional', '1s'],
    ],
  }),

  taggedText({
    id: 'es-instrucciones',
    title: 'Instrucciones',
    level: 'B1 — imperativo y subjuntivo presente',
    body:
      'Escucha bien: abre la ventana antes de que entre el humo. No dejes la puerta ' +
      'cerrada. Quiero que llames a tu hermano y que le digas que venga pronto. Es ' +
      'importante que traiga las llaves. Cuando llegue, dile que espere en el patio. No ' +
      'salgas sin decírmelo.',
    verbs: [
      ['Escucha', 'escuchar', 'imperativo', '2s'],
      ['abre', 'abrir', 'imperativo', '2s'],
      ['entre', 'entrar', 'subjuntivo_presente', '3s', '"Antes de que" always takes the subjunctive.'],
      ['No dejes', 'dejar', 'imperativo_negativo', '2s', 'The negative command borrows the subjunctive — dejes, not "dejas".'],
      ['Quiero', 'querer', 'presente', '1s'],
      ['llames', 'llamar', 'subjuntivo_presente', '2s', 'Wanting someone else to act triggers the subjunctive.'],
      ['digas', 'decir', 'subjuntivo_presente', '2s'],
      ['venga', 'venir', 'subjuntivo_presente', '3s'],
      ['Es', 'ser', 'presente', '3s'],
      ['traiga', 'traer', 'subjuntivo_presente', '3s'],
      ['llegue', 'llegar', 'subjuntivo_presente', '3s', '"Cuando" + a future event takes the subjunctive.'],
      ['dile', 'decir', 'imperativo', '2s'],
      ['espere', 'esperar', 'subjuntivo_presente', '3s'],
      ['No salgas', 'salir', 'imperativo_negativo', '2s'],
    ],
  }),

  taggedText({
    id: 'es-planes',
    title: 'Planes para el otoño',
    level: 'B1 — futuro, perífrasis y progresivo',
    body:
      'El próximo mes empezaré un curso nuevo. Voy a estudiar dos idiomas a la vez, así ' +
      'que estaré muy ocupado. Ahora mismo estoy leyendo la lista de libros. Cuando ' +
      'termine el curso, habré aprendido lo suficiente para trabajar en Dublín. La semana ' +
      'pasada estaba buscando un piso, pero todavía no he encontrado nada.',
    verbs: [
      ['empezaré', 'empezar', 'futuro', '1s'],
      ['Voy a estudiar', 'estudiar', 'futuro_perifrastico', '1s', 'Same time reference as the futuro, different register.'],
      ['estaré', 'estar', 'futuro', '1s'],
      ['estoy leyendo', 'leer', 'presente_progresivo', '1s', 'Explicitly in progress, unlike the plain presente.'],
      ['termine', 'terminar', 'subjuntivo_presente', '3s'],
      ['habré aprendido', 'aprender', 'futuro_perfecto', '1s', 'Complete by a point that has not arrived yet.'],
      ['estaba buscando', 'buscar', 'pasado_progresivo', '1s'],
      ['he encontrado', 'encontrar', 'preterito_perfecto', '1s'],
    ],
  }),
]
