const Quiz03 = GuitareApp.creerQuiz(
  'QUIZ • FICHE 3 (INTERVALLES — PARTIE 2)',
  [
    {
      q: 'Monter d’une quinte juste (↑5P) revient à descendre de quel intervalle ?',
      o: ['Une tierce majeure (↓3M)', 'Une quarte juste (↓4P)', 'Une sixte mineure (↓6m)'],
      a: 1
    },
    {
      q: 'Quelle est la somme en demi-tons de deux intervalles complémentaires ?',
      o: ['7 demi-tons', '9 demi-tons', '12 demi-tons (une octave)'],
      a: 2
    },
    {
      q: 'À l’octave près, quel mouvement correspond à une sixte (6te) ?',
      o: ['Une tierce (3ce)', 'Une seconde (2nde)', 'Une quinte (5te)'],
      a: 0
    },
    {
      q: 'Quelles sont les 3 seules familles de mouvements (monter ou descendre) ?',
      o: ['Seconde, tierce et quinte', 'Seconde, quarte et triton', 'Tierce, sixte et octave'],
      a: 0
    }
  ],
  score => {
    scoresQuiz.quiz03 = score;
    actualiser();
  }
);

