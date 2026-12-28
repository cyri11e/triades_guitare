// quiz07.js
const Quiz07 = GuitareApp.creerQuiz(
  'QUIZ 7 • LE 2E RENVERSEMENT (5 – 1 – 3)',
  [
    {
      q: 'Quand dit-on qu’un accord est en renversement ?',
      o: [
        'Quand la note la plus grave n’est pas la fondamentale',
        'Quand il contient une tierce mineure',
        'Quand il est joué au-dessus de la case 5'
      ],
      a: 0
    },
    {
      q: 'Quel est l’ordre des degrés (du grave à l’aigu) en 2e renversement ?',
      o: ['1 – 3 – 5', '3 – 5 – 1', '5 – 1 – 3'],
      a: 2
    },
    {
      q: 'Depuis une triade majeure (5 – 1 – 3), comment obtient-on la triade mineure ?',
      o: [
        'On recule la tierce (3 → b3) d’une case vers le grave',
        'On avance la fondamentale d’une case vers l’aigu',
        'On recule la quinte (5 → d5) d’une case'
      ],
      a: 0
    },
    {
      q: 'En plus de b3, que modifie-t-on pour obtenir la triade diminuée (d5 – 1 – b3) ?',
      o: [
        'On monte la fondamentale d’une case',
        'On recule aussi la quinte (5 → d5) d’une case vers le grave',
        'Rien, b3 suffit'
      ],
      a: 1
    }
  ],
  score => {
    scoresQuiz.quiz07 = score;
    actualiser();
  }
);
