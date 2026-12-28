const Quiz01 = GuitareApp.creerQuiz(
  'QUIZ • FICHE 1',
  [
    { q: 'Combien de notes différentes contient la gamme de Do majeur ?', o: ['7', '8', '12'], a: 0 },
    { q: 'Comment s’appelle la première note (premier degré) ?', o: ['La dominante', 'La tonique', 'La sensible'], a: 1 },
    { q: 'Quel intervalle retrouve-t-on le plus ?', o: ['Le demi-ton', 'Le ton', 'L’octave'], a: 1 },
    { q: 'Où sont les demi-tons ?', o: ['1–2 et 5–6', '3–4 et 7–1', '2–3 et 6–7'], a: 1 }
  ],
  score => {
    scoresQuiz.quiz01 = score;
    actualiser();
  }
);
