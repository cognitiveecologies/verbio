import type { HintMap } from '../hints'

/** French rules and worked examples. See ../hints.ts for what these are for. */
export const HINTS: HintMap = {
  present: {
    rule: 'What happens now, or is generally true. The unmarked default.',
    examples: [
      { text: 'Je travaille dans une école.', form: 'travaille', lemma: 'travailler', en: 'I work at a school.' },
      { text: 'Ils mangent à midi.', form: 'mangent', lemma: 'manger', en: 'They eat at noon.' },
    ],
  },
  passe_compose: {
    rule: 'The ordinary spoken past: it happened. avoir (or être) + past participle.',
    examples: [
      { text: 'Hier j’ai mangé au restaurant.', form: 'ai mangé', lemma: 'manger', en: 'Yesterday I ate at a restaurant.' },
      { text: 'Elle est arrivée ce matin.', form: 'est arrivée', lemma: 'arriver', en: 'She arrived this morning.' },
    ],
  },
  imparfait: {
    rule: 'What used to happen or was going on — background, habit, no endpoint.',
    examples: [
      { text: 'Quand j’étais petit, je jouais ici.', form: 'jouais', lemma: 'jouer', en: 'When I was small, I used to play here.' },
      { text: 'Nous mangions toujours ensemble.', form: 'mangions', lemma: 'manger', en: 'We always used to eat together.' },
    ],
  },
  passe_simple: {
    rule: 'The written narrative past. You read it; you never say it.',
    examples: [
      { text: 'Il entra dans la salle et referma la porte.', form: 'entra', lemma: 'entrer', en: 'He entered the room and closed the door.' },
      { text: 'Elle parla longuement.', form: 'parla', lemma: 'parler', en: 'She spoke at length.' },
    ],
  },
  plus_que_parfait: {
    rule: 'Had already happened before another past event. imparfait of avoir/être + participle.',
    examples: [
      // Kept contiguous on purpose: an adverb between the auxiliary and the
      // participle would break the highlight.
      { text: 'Quand je suis arrivé, il avait mangé sans moi.', form: 'avait mangé', lemma: 'manger', en: 'When I arrived, he had eaten without me.' },
      { text: 'Nous avions travaillé toute la nuit.', form: 'avions travaillé', lemma: 'travailler', en: 'We had worked all night.' },
    ],
  },
  futur_simple: {
    rule: 'What will happen. Endings go on the infinitive: parler + ai.',
    examples: [
      { text: 'Demain je parlerai au directeur.', form: 'parlerai', lemma: 'parler', en: 'Tomorrow I will speak to the director.' },
      { text: 'Ils arriveront à huit heures.', form: 'arriveront', lemma: 'arriver', en: 'They will arrive at eight.' },
    ],
  },
  futur_proche: {
    rule: 'Going to do it. Present of aller + the infinitive.',
    examples: [
      { text: 'Je vais manger dans une heure.', form: 'vais manger', lemma: 'manger', en: 'I am going to eat in an hour.' },
      { text: 'Nous allons partir bientôt.', form: 'allons partir', lemma: 'partir', en: 'We are going to leave soon.' },
    ],
  },
  futur_anterieur: {
    rule: 'Will already be finished by some future point. futur of avoir/être + participle.',
    examples: [
      { text: 'Demain j’aurai terminé le travail.', form: 'aurai terminé', lemma: 'terminer', en: 'Tomorrow I will have finished the work.' },
      { text: 'Quand tu arriveras, nous aurons mangé.', form: 'aurons mangé', lemma: 'manger', en: 'When you arrive, we will have eaten.' },
    ],
  },
  present_progressif: {
    rule: 'Happening at this very moment. être en train de + the infinitive.',
    examples: [
      { text: 'Je suis en train de lire ton message.', form: 'suis en train de lire', lemma: 'lire', en: 'I am reading your message right now.' },
      { text: 'Ils sont en train de manger.', form: 'sont en train de manger', lemma: 'manger', en: 'They are eating right now.' },
    ],
  },
  conditionnel: {
    rule: 'What would happen. Future stem + the imparfait endings.',
    examples: [
      { text: 'Je parlerais avec elle, mais elle est absente.', form: 'parlerais', lemma: 'parler', en: 'I would speak with her, but she is away.' },
      { text: 'Nous aimerions vous aider.', form: 'aimerions', lemma: 'aimer', en: 'We would like to help you.' },
    ],
  },
  conditionnel_passe: {
    rule: 'Would have happened, but did not. conditionnel of avoir/être + participle.',
    examples: [
      { text: 'J’aurais parlé, mais je n’ai pas osé.', form: 'aurais parlé', lemma: 'parler', en: 'I would have spoken, but I did not dare.' },
      { text: 'Ils seraient partis plus tôt.', form: 'seraient partis', lemma: 'partir', en: 'They would have left earlier.' },
    ],
  },
  subjonctif_present: {
    rule: 'After que with wanting, doubt or necessity. Built on the ils stem.',
    examples: [
      { text: 'Il faut que tu parles avec lui.', form: 'parles', lemma: 'parler', en: 'You need to speak with him.' },
      { text: 'Je veux qu’ils mangent maintenant.', form: 'mangent', lemma: 'manger', en: 'I want them to eat now.' },
    ],
  },
  subjonctif_passe: {
    rule: 'Subjunctive, and already done. subjonctif of avoir/être + participle.',
    examples: [
      { text: 'Je suis content que tu aies mangé.', form: 'aies mangé', lemma: 'manger', en: 'I am glad you have eaten.' },
      { text: 'Bien qu’il soit parti tôt, il est en retard.', form: 'soit parti', lemma: 'partir', en: 'Although he left early, he is late.' },
    ],
  },
  subjonctif_imparfait: {
    rule: 'Literary only. Built on the passé simple stem.',
    examples: [
      { text: 'Il fallait qu’elle parlât la première.', form: 'parlât', lemma: 'parler', en: 'She had to speak first.' },
      { text: 'On craignait qu’il ne vînt pas.', form: 'vînt', lemma: 'venir', en: 'They feared he would not come.' },
    ],
  },
  imperatif: {
    rule: 'A direct order — the present without its pronoun.',
    examples: [
      { text: 'Parle plus lentement !', form: 'Parle', lemma: 'parler', en: 'Speak more slowly!' },
      { text: 'Mangez tranquillement.', form: 'Mangez', lemma: 'manger', en: 'Eat calmly.' },
    ],
  },
  imperatif_negatif: {
    rule: 'Telling someone not to. ne … pas around the command.',
    examples: [
      { text: 'Ne parle pas si vite.', form: 'Ne parle pas', lemma: 'parler', en: 'Do not speak so fast.' },
      { text: 'N’oublie pas tes clés.', form: 'N’oublie pas', lemma: 'oublier', en: 'Do not forget your keys.' },
    ],
  },
  infinitif: {
    rule: 'The dictionary form. Carries no tense of its own.',
    examples: [
      { text: 'Je veux parler avec toi.', form: 'parler', lemma: 'parler', en: 'I want to speak with you.' },
      { text: 'Il est important de manger.', form: 'manger', lemma: 'manger', en: 'It is important to eat.' },
    ],
  },
  participe_present: {
    rule: 'The -ant form, from the nous stem.',
    examples: [
      { text: 'En parlant, il s’est calmé.', form: 'parlant', lemma: 'parler', en: 'While talking, he calmed down.' },
      { text: 'Nous avons passé la soirée en lisant.', form: 'lisant', lemma: 'lire', en: 'We spent the evening reading.' },
    ],
  },
  participe_passe: {
    rule: 'The -é / -i / -u form that compounds are built from.',
    examples: [
      { text: 'Le repas est préparé.', form: 'préparé', lemma: 'préparer', en: 'The meal is prepared.' },
      { text: 'Le livre est fini.', form: 'fini', lemma: 'finir', en: 'The book is finished.' },
    ],
  },
}
