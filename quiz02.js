// quiz02.js
const Quiz02 = GuitareApp.creerQuiz(
  'QUIZ • FICHE 2 (INTERVALLES — PARTIE 1)',
  [
    {
      q: 'Comment trouve-t-on le numéro d’un intervalle ?',
      o: ['En comptant les degrés, extrémités incluses', 'En comptant les cases', 'En comptant les cordes'],
      a: 0
    },
    {
      q: 'Do → Sol correspond à quel intervalle ?',
      o: ['3M · Tierce majeure', '5P · Quinte juste (juste)', '7M · Septième majeure'],
      a: 1
    },
    {
      q: 'Do → Mi correspond à quel intervalle ?',
      o: ['3m · Tierce mineure', '3M · Tierce majeure', '4P · Quarte juste (juste)'],
      a: 1
    },
    {
      q: 'Quels intervalles peuvent être augmentés (A) ou diminués (d) ?',
      o: ['Seulement les majeurs', 'Seulement les parfaits (justes)', 'Les parfaits, majeurs et mineurs'],
      a: 2
    }
  ],
  score => {
    scoresQuiz.quiz02 = score;
    actualiser();
  }
);
