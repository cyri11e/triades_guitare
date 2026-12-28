// quiz06.js
const Quiz06 = GuitareApp.creerQuiz(
  'QUIZ 6 • ACCORDAGE STANDARD & REPÈRES',
  [
    {
      q: 'Quel est l’accordage standard de la guitare, du grave à l’aigu ?',
      o: ['E – A – D – G – B – e', 'E – A – D – G – C – F', 'D – A – D – G – B – e'],
      a: 0
    },
    {
      q: 'Entre quelles deux cordes voisines trouve-t-on une tierce majeure (et non une quarte) ?',
      o: ['entre D et G', 'entre G et B', 'entre B et e'],
      a: 1
    },
    {
      q: 'Là où il y a un 1 (hors paire G–B), que trouve-t-on sur la corde suivante (plus aiguë) ?',
      o: ['un 4 sur la même case', 'un 5 sur la même case', 'un 3 deux cases plus loin'],
      a: 0
    },
    {
      q: 'Là où il y a un 1 (hors paire G–B), que trouve-t-on sur la corde précédente (plus grave) ?',
      o: ['un 4 sur la même case', 'un 5 sur la même case', 'un 1 à l’octave'],
      a: 1
    }
  ],
  score => {
    scoresQuiz.quiz06 = score;
    actualiser();
  }
);
