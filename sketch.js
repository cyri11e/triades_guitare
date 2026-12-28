const scoresQuiz = {
  quiz01: null,
  quiz02: null,
  quiz03: null,
  quiz04: null,
  quiz05: null,
  quiz06: null,
  quiz07: null
};

const Sommaire = (() => {
  const cartes = [
    {
      ecran: 'fiche01',
      badge: 'FICHE 1',
      couleur: '#dc3232',
      titre: 'La gamme majeure (Do majeur)',
      desc: 'Portée, corde de Si, tonique, tons et demi-tons (3–4 et 7–1).'
    },
    {
      ecran: 'quiz01',
      badge: 'QUIZ 1 • OPTIONNEL',
      couleur: '#2563eb',
      titre: 'Vérifier ses repères sur la gamme',
      desc: '4 questions courtes avec correction immédiate par couleur.'
    },
    {
      ecran: 'fiche02',
      badge: 'FICHE 2',
      couleur: '#dc3232',
      titre: 'Intervalles — Partie 1 (ascendants)',
      desc: '1P, 4P, 5P, 8P (parfait = juste) et curseur sur 12 crans.'
    },
    {
      ecran: 'quiz02',
      badge: 'QUIZ 2 • OPTIONNEL',
      couleur: '#2563eb',
      titre: 'S’entraîner sur les ascendants',
      desc: '4 questions facultatives sur les intervalles et la notation P.'
    },
    {
      ecran: 'fiche03',
      badge: 'FICHE 3',
      couleur: '#dc3232',
      titre: 'Intervalles — Partie 2 (complémentaires)',
      desc: '↑5P = ↓4P, curseurs sur 12 crans et les 3 mouvements.'
    },
    {
      ecran: 'quiz03',
      badge: 'QUIZ 3 • OPTIONNEL',
      couleur: '#2563eb',
      titre: 'S’entraîner sur les complémentaires',
      desc: '4 questions facultatives sur les renversements.'
    },
    {
      ecran: 'fiche04',
      badge: 'FICHE 4',
      couleur: '#dc3232',
      titre: 'Les triades (1 · 3 · 5)',
      desc: 'Empilement de tierces : Majeur, mineur, diminué et augmenté.'
    },
    {
      ecran: 'quiz04',
      badge: 'QUIZ 4 • OPTIONNEL',
      couleur: '#2563eb',
      titre: 'S’entraîner sur les triades',
      desc: '7 questions facultatives sur 1–3–5, b3, d5, #5 et natures.'
    },
    {
      ecran: 'fiche05',
      badge: 'FICHE 5',
      couleur: '#dc3232',
      titre: 'Triades de la gamme majeure',
      desc: 'Degrés I à vii° : M, m, m, M, M, m, dim.'
    },
    {
      ecran: 'quiz05',
      badge: 'QUIZ 5 • OPTIONNEL',
      couleur: '#2563eb',
      titre: 'S’entraîner sur triades & gamme',
      desc: '4 questions facultatives sur les natures des 7 degrés.'
    },
    {
      ecran: 'fiche06',
      badge: 'FICHE 6',
      couleur: '#dc3232',
      titre: 'Accordage standard & manche',
      desc: 'E–A–D–G–B–e, repères 4 dessous / 5 dessus et exception G–B.'
    },
    {
      ecran: 'quiz06',
      badge: 'QUIZ 6 • OPTIONNEL',
      couleur: '#2563eb',
      titre: 'S’entraîner sur l’accordage',
      desc: '4 questions facultatives sur E–A–D–G–B–e et G–B.'
    },
    {
      ecran: 'fiche07',
      badge: 'FICHE 7',
      couleur: '#dc3232',
      titre: 'Triade en 2e renversement (5–1–3)',
      desc: '4 emplacements + passage Majeur → mineur → diminué.'
    },
    {
      ecran: 'quiz07',
      badge: 'QUIZ 7 • OPTIONNEL',
      couleur: '#2563eb',
      titre: 'S’entraîner sur le 2e renversement',
      desc: '4 questions facultatives sur 5–1–3, b3 et d5.'
    },
    {
      ecran: 'fiche08',
      badge: 'FICHE 8',
      couleur: '#dc3232',
      titre: 'Triade en position fondamentale (1–3–5)',
      desc: '4 groupes de 3 cordes voisines + Majeur → mineur → diminué.'
    },
    {
      ecran: 'fiche09',
      badge: 'FICHE 9',
      couleur: '#dc3232',
      titre: 'Triade en 1er renversement (3–5–1)',
      desc: '4 groupes de 3 cordes voisines + Majeur → mineur → diminué.'
    },
    {
      ecran: 'fiche10',
      badge: 'FICHE 10',
      couleur: '#dc3232',
      titre: 'Passage de tierce / sixte',
      desc: '1 note bouge (fond. −1 ou quinte +1) vs translation.'
    },
    {
      ecran: 'fiche11',
      badge: 'FICHE 11',
      couleur: '#dc3232',
      titre: 'Passage de quinte / quarte',
      desc: '2 notes bougent sur le même set de cordes vs translation.'
    }
  ];

  const totalQuiz = e => (e === 'quiz04' ? 7 : 4);

  const zone = i => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    return { x: 85 + col * 455, y: 112 + row * 70, w: 425, h: 64 };
  };

  function reset() {}

  function draw() {
    background(248);
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(26);
    text('SOMMAIRE • TRIADES GUITARE', 525, 42);
    fill(71, 85, 105);
    textSize(14);
    text('Navigation libre : choisis une fiche ou un quiz optionnel.', 525, 69);
    fill('#dc3232');
    textSize(12.5);
    text('Chaque fiche inclut un manche interactif avec son au clic.', 525, 94);

    cartes.forEach((c, i) => {
      const z = zone(i);
      const survol = mouseX >= z.x && mouseX <= z.x + z.w && mouseY >= z.y && mouseY <= z.y + z.h;
      fill(survol ? '#eff6ff' : '#ffffff');
      stroke(survol ? '#2563eb' : '#cbd5e1');
      strokeWeight(survol ? 2 : 1.2);
      rect(z.x, z.y, z.w, z.h, 9);

      noStroke();
      fill(c.couleur);
      textAlign(LEFT, BASELINE);
      textSize(9.5);
      text(c.badge, z.x + 14, z.y + 14);

      if (c.ecran in scoresQuiz && scoresQuiz[c.ecran] !== null) {
        fill('#16a34a');
        textAlign(RIGHT, BASELINE);
        text(`Dernier score : ${scoresQuiz[c.ecran]}/${totalQuiz(c.ecran)}`, z.x + z.w - 14, z.y + 14);
      }

      fill(30);
      textAlign(LEFT, BASELINE);
      textSize(14);
      text(c.titre, z.x + 14, z.y + 32);

      fill(71, 85, 105);
      textSize(10.5);
      text(c.desc, z.x + 14, z.y + 47);

      fill('#2563eb');
      textSize(10);
      text('Ouvrir →', z.x + 14, z.y + 59);
    });
  }

  function click(x, y) {
    for (let i = 0; i < cartes.length; i++) {
      const z = zone(i);
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
        allerVers(cartes[i].ecran);
        return true;
      }
    }
    return false;
  }

  function isHover(x, y) {
    return cartes.some((_, i) => {
      const z = zone(i);
      return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
    });
  }

  return { reset, draw, click, isHover };
})();

let ecran = 'sommaire';
let modules = {};

function allerVers(cible) {
  if (!modules[cible]) return;
  ecran = cible;
  if (modules[ecran].reset) modules[ecran].reset();
  actualiser();
}

function setup() {
  const candidats = {
    sommaire: typeof Sommaire !== 'undefined' ? Sommaire : null,
    fiche01: typeof Fiche01 !== 'undefined' ? Fiche01 : null,
    fiche02: typeof Fiche02 !== 'undefined' ? Fiche02 : null,
    quiz01: typeof Quiz01 !== 'undefined' ? Quiz01 : null,
    quiz02: typeof Quiz02 !== 'undefined' ? Quiz02 : null,
    fiche03: typeof Fiche03 !== 'undefined' ? Fiche03 : null,
    quiz03: typeof Quiz03 !== 'undefined' ? Quiz03 : null,
    fiche04: typeof Fiche04 !== 'undefined' ? Fiche04 : null,
    quiz04: typeof Quiz04 !== 'undefined' ? Quiz04 : null,
    fiche05: typeof Fiche05 !== 'undefined' ? Fiche05 : null,
    quiz05: typeof Quiz05 !== 'undefined' ? Quiz05 : null,
    fiche06: typeof Fiche06 !== 'undefined' ? Fiche06 : null,
    quiz06: typeof Quiz06 !== 'undefined' ? Quiz06 : null,
    fiche07: typeof Fiche07 !== 'undefined' ? Fiche07 : null,
    quiz07: typeof Quiz07 !== 'undefined' ? Quiz07 : null,
    fiche08: typeof Fiche08 !== 'undefined' ? Fiche08 : null,
    fiche09: typeof Fiche09 !== 'undefined' ? Fiche09 : null,
    fiche10: typeof Fiche10 !== 'undefined' ? Fiche10 : null,
    fiche11: typeof Fiche11 !== 'undefined' ? Fiche11 : null
  };
  modules = {};
  Object.entries(candidats).forEach(([k, v]) => {
    if (v) modules[k] = v;
  });

  const c = createCanvas(1050, 750);
  c.parent('canvas');
  textFont('Arial');

  const liaisons = [
    ['btnSommaire', 'sommaire'],
    ['btnFiche1', 'fiche01'],
    ['btnQuiz1', 'quiz01'],
    ['btnFiche2', 'fiche02'],
    ['btnQuiz2', 'quiz02'],
    ['btnFiche3', 'fiche03'],
    ['btnQuiz3', 'quiz03'],
    ['btnFiche4', 'fiche04'],
    ['btnQuiz4', 'quiz04'],
    ['btnFiche5', 'fiche05'],
    ['btnQuiz5', 'quiz05'],
    ['btnFiche6', 'fiche06'],
    ['btnQuiz6', 'quiz06'],
    ['btnFiche7', 'fiche07'],
    ['btnQuiz7', 'quiz07'],
    ['btnFiche8', 'fiche08'],
    ['btnFiche9', 'fiche09'],
    ['btnFiche10', 'fiche10'],
    ['btnFiche11', 'fiche11']
  ];
  liaisons.forEach(([id, cible]) => {
    const el = document.getElementById(id);
    if (el) el.onclick = () => allerVers(cible);
  });
  const replay = document.getElementById('replay');
  if (replay) replay.onclick = () => modules[ecran] && modules[ecran].reset && modules[ecran].reset();

  allerVers('sommaire');
}

function draw() {
  if (!modules[ecran]) return;
  modules[ecran].draw();
  const hover = modules[ecran].isHover && modules[ecran].isHover(mouseX, mouseY);
  cursor(hover ? 'pointer' : 'default');
}

function mousePressed() {
  if (!modules[ecran]) return;
  if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return;
  if (modules[ecran].click) modules[ecran].click(mouseX, mouseY);
}

function mouseDragged() {
  if (!modules[ecran]) return;
  if (modules[ecran].drag) modules[ecran].drag(mouseX, mouseY);
}

function mouseReleased() {
  if (!modules[ecran]) return;
  if (modules[ecran].release) modules[ecran].release();
}

function actualiser() {
  const mapBtn = {
    sommaire: 'btnSommaire',
    fiche01: 'btnFiche1',
    quiz01: 'btnQuiz1',
    fiche02: 'btnFiche2',
    quiz02: 'btnQuiz2',
    fiche03: 'btnFiche3',
    quiz03: 'btnQuiz3',
    fiche04: 'btnFiche4',
    quiz04: 'btnQuiz4',
    fiche05: 'btnFiche5',
    quiz05: 'btnQuiz5',
    fiche06: 'btnFiche6',
    quiz06: 'btnQuiz6',
    fiche07: 'btnFiche7',
    quiz07: 'btnQuiz7',
    fiche08: 'btnFiche8',
    fiche09: 'btnFiche9',
    fiche10: 'btnFiche10',
    fiche11: 'btnFiche11'
  };
  Object.entries(mapBtn).forEach(([nom, id]) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', ecran === nom);
  });

  const afficher = (id, cond) => {
    const el = document.getElementById(id);
    if (el) el.style.display = cond ? '' : 'none';
  };
  afficher('replay', ecran !== 'sommaire');
  afficher('resume0', ecran === 'sommaire');
  afficher('resume1', ecran === 'fiche01' || ecran === 'quiz01');
  afficher('resume2', ecran === 'fiche02' || ecran === 'quiz02');
  afficher('resume3', ecran === 'fiche03' || ecran === 'quiz03');
  afficher('resume4', ecran === 'fiche04' || ecran === 'quiz04');
  afficher('resume5', ecran === 'fiche05' || ecran === 'quiz05');
  afficher('resume6', ecran === 'fiche06' || ecran === 'quiz06');
  afficher('resume7', ecran === 'fiche07' || ecran === 'quiz07');
  afficher('resume8', ecran === 'fiche08');
  afficher('resume9', ecran === 'fiche09');
  afficher('resume10', ecran === 'fiche10');
  afficher('resume11', ecran === 'fiche11');

  const statuts = {
    sommaire: 'Accès libre aux fiches et aux quiz optionnels',
    fiche01: 'Clique sur une note du manche pour l’entendre',
    fiche02: 'Glisse le curseur sur les 12 crans (notation internationale P / M / m / A / d)',
    quiz01:
      scoresQuiz.quiz01 !== null
        ? `Quiz 1 (optionnel) • dernier score : ${scoresQuiz.quiz01}/4`
        : 'Quiz 1 (optionnel)',
    quiz02:
      scoresQuiz.quiz02 !== null
        ? `Quiz 2 (optionnel) • dernier score : ${scoresQuiz.quiz02}/4`
        : 'Quiz 2 (optionnel)',
    fiche03: 'Glisse les curseurs (↗ montant / ↙ descendant) sur les 12 crans',
    quiz03:
      scoresQuiz.quiz03 !== null
        ? `Quiz 3 (optionnel) • dernier score : ${scoresQuiz.quiz03}/4`
        : 'Quiz 3 (optionnel)',
    fiche04: 'Clique sur les boutons [tierce] et sur une note naturelle pour construire ta triade',
    quiz04:
      scoresQuiz.quiz04 !== null
        ? `Quiz 4 (optionnel) • dernier score : ${scoresQuiz.quiz04}/7`
        : 'Quiz 4 (optionnel)',
    fiche05: 'Clique sur un degré (I à vii°) ou sur une note de Do majeur pour écouter sa triade',
    quiz05:
      scoresQuiz.quiz05 !== null
        ? `Quiz 5 (optionnel) • dernier score : ${scoresQuiz.quiz05}/4`
        : 'Quiz 5 (optionnel)',
    fiche06: 'Clique sur une étape en haut ou directement sur le manche pour placer un 1 (avec son 4 et son 5)',
    quiz06:
      scoresQuiz.quiz06 !== null
        ? `Quiz 6 (optionnel) • dernier score : ${scoresQuiz.quiz06}/4`
        : 'Quiz 6 (optionnel)',
    fiche07: 'Clique sur une carte ou sur Maj → min → dim pour voir le 2e renversement (5–1–3)',
    quiz07:
      scoresQuiz.quiz07 !== null
        ? `Quiz 7 (optionnel) • dernier score : ${scoresQuiz.quiz07}/4`
        : 'Quiz 7 (optionnel)',
    fiche08: 'Clique sur une carte ou sur Maj → min → dim pour voir la position fondamentale (1–3–5)',
    fiche09: 'Clique sur une carte ou sur Maj → min → dim pour voir le 1er renversement (3–5–1)',
    fiche10: 'Choisis un degré (I à vii°) et clique sur un grand bouton (+tierce ou −tierce / +sixte)',
    fiche11: 'Choisis un degré (I à vii°) et clique sur un grand bouton (+quinte ou −quinte / +quarte)'
  };
  const statusEl = document.getElementById('status');
  if (statusEl) statusEl.textContent = statuts[ecran] || '';
}
