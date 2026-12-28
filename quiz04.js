// quiz04.js
const Quiz04 = (() => {
  const titre = 'QUIZ • FICHE 4 (LES TRIADES)';
  const questions = [
    {
      q: 'Combien de notes possède une triade ?',
      o: ['au moins 3', 'exactement 3', 'au plus 3'],
      a: 0
    },
    {
      q: 'Combien de notes différentes possède une triade ?',
      o: ['au moins 3', 'exactement 3', 'au plus 3'],
      a: 1
    },
    {
      q: 'Trouve la triade :',
      o: ['F A C', 'F A B', 'C F G'],
      a: 0
    },
    {
      q: 'Quelle est la méthode rapide pour trouver les notes d’une triade ?',
      o: ['Une note ou un degré sur deux (1 · 3 · 5)', 'Prendre 3 notes qui se suivent', 'Compter 3 cordes à vide'],
      a: 0
    },
    {
      q: 'Comment s’appelle la note qui donne son nom à l’accord ?',
      o: ['la tonique', 'la fondamentale', 'la quinte'],
      a: 1
    },
    {
      q: 'Quelle note donne sa nature majeure ou mineure à l’accord ?',
      o: ['la fondamentale', 'la tierce', 'la quinte'],
      a: 1
    },
    {
      q: 'Quelle triade n’existe pas ?',
      o: ['1 3 d5', '1 b3 d5', '1 b3 5'],
      a: 0
    }
  ];

  let choix = Array(questions.length).fill(-1);
  let corrige = false;
  let message = 'Quiz facultatif : réponds à ton rythme puis vérifie.';

  function reset() {
    choix = Array(questions.length).fill(-1);
    corrige = false;
    message = 'Quiz facultatif : réponds à ton rythme puis vérifie.';
  }

  function draw() {
    background(248);
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(24);
    text(titre, 525, 36);
    fill(71, 85, 105);
    textSize(14);
    text('Facultatif — aucune note minimale requise pour naviguer entre les fiches.', 525, 60);

    questions.forEach((q, i) => {
      const y = 92 + i * 82;
      textAlign(LEFT, BASELINE);
      fill(30);
      textSize(15);
      text(`${i + 1}. ${q.q}`, 80, y);

      q.o.forEach((opt, j) => {
        const x = 80 + j * 315;
        const yy = y + 10;
        const sel = choix[i] === j;
        let bg = sel ? '#bfdbfe' : '#e5e7eb';
        let bd = sel ? '#2563eb' : '#cbd5e1';

        if (corrige) {
          if (j === q.a) {
            bg = '#dcfce7';
            bd = '#16a34a';
          } else if (sel && j !== q.a) {
            bg = '#fee2e2';
            bd = '#dc2626';
          }
        }

        fill(bg);
        stroke(bd);
        strokeWeight(sel || (corrige && j === q.a) ? 2 : 1);
        rect(x, yy, 295, 38, 8);

        noStroke();
        fill(30);
        rectMode(CENTER);
        textAlign(CENTER, CENTER);
        textSize(13.5);
        text(opt, x + 147.5, yy + 19, 275, 32);
        rectMode(CORNER);
      });
    });

    noStroke();
    fill('#2563eb');
    rect(80, 676, 195, 42, 8);
    fill('white');
    textAlign(CENTER, CENTER);
    textSize(15);
    text('Vérifier mes réponses', 177.5, 697);

    fill('#e2e8f0');
    rect(290, 676, 145, 42, 8);
    fill(30);
    text('Réinitialiser', 362.5, 697);

    fill(30);
    textAlign(LEFT, CENTER);
    textSize(14.5);
    text(message, 455, 697);
  }

  function click(x, y) {
    for (let i = 0; i < questions.length; i++) {
      const top = 102 + i * 82;
      if (y >= top && y <= top + 38) {
        for (let j = 0; j < 3; j++) {
          const left = 80 + j * 315;
          if (x >= left && x <= left + 295) {
            choix[i] = j;
            corrige = false;
            message = '';
            return true;
          }
        }
      }
    }
    if (x >= 80 && x <= 275 && y >= 676 && y <= 718) {
      const repondues = choix.filter(v => v >= 0).length;
      if (repondues === 0) {
        message = 'Choisis au moins une réponse avant de vérifier.';
        return true;
      }
      const score = questions.reduce((n, q, i) => n + (choix[i] === q.a ? 1 : 0), 0);
      corrige = true;
      message = `Score : ${score}/${questions.length} (vert = bonne réponse, rouge = erreur).`;
      scoresQuiz.quiz04 = score;
      actualiser();
      return true;
    }
    if (x >= 290 && x <= 435 && y >= 676 && y <= 718) {
      reset();
      return true;
    }
    return false;
  }

  function isHover(x, y) {
    for (let i = 0; i < questions.length; i++) {
      const top = 102 + i * 82;
      if (y >= top && y <= top + 38) {
        for (let j = 0; j < 3; j++) {
          const left = 80 + j * 315;
          if (x >= left && x <= left + 295) return true;
        }
      }
    }
    return y >= 676 && y <= 718 && ((x >= 80 && x <= 275) || (x >= 290 && x <= 435));
  }

  return { reset, draw, click, isHover };
})();
