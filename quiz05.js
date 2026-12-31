// quiz05.js
const Quiz05 = GuitareApp.creerQuiz(
  'QUIZ 5 • TRIADES DE LA GAMME MAJEURE',
  [
    {
      q: 'Quels degrés de la gamme majeure donnent une triade majeure ?',
      o: ['I, IV et V', 'ii, iii et vi', 'I, ii et vii°'],
      a: 0
    },
    {
      q: 'Quel degré de Do majeur donne une triade diminuée (Si – Ré – Fa) ?',
      o: ['le degré iii (Mi)', 'le degré vi (La)', 'le degré vii° (Si)'],
      a: 2
    },
    {
      q: 'Quelle sorte de triade n’apparaît pas naturellement dans la gamme majeure ?',
      o: ['mineure', 'diminuée', 'augmentée'],
      a: 2
    },
    {
      q: 'Quelle que soit la tonalité majeure, l’ordre des natures (I à vii°) est…',
      o: ['toujours immuable (M, m, m, M, M, m, dim)', 'différent selon la note de départ', 'uniquement majeur et mineur'],
      a: 0
    },
    {
      q: 'Comment passer d’un accord à l’accord médiant (une tierce au dessus)',
      o: ['on diminue la fondamentale d’un demi ton', 
        'on diminue la fondamentale d’une note dans la gamme', 
        'on diminue la fondamentale d’un ton'],
      a: 1
    }
  ],
  score => {
    scoresQuiz.quiz05 = score;
    actualiser();
  }
);
