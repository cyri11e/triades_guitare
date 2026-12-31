const RESUMES = {
  0: {
    titre: 'À retenir : les 12 notes et la gamme',
    points: [
      'Il existe <strong>12 demi-tons</strong> au total, organisés en gammes de <strong>7 notes uniques</strong> rangées dans l’ordre.',
      'Seules 7 notes ont leur propre nom (<strong>A à G</strong>, devenues <strong>La, Si, Do, Ré, Mi, Fa, Sol</strong> dans les pays latins) ; les 5 autres prennent <strong>♯</strong> ou <strong>♭</strong> selon le contexte.',
      'Toute la théorie musicale occidentale s’appuie sur la <strong>gamme majeure</strong>.'
    ]
  },
  1: {
    titre: 'À retenir : la gamme majeure',
    points: [
      'La gamme majeure comporte <strong>7 notes différentes</strong>, séparées essentiellement par des tons, sauf entre les degrés <strong>3–4 et 7–1</strong> : deux demi-tons.',
      'Un <strong>intervalle</strong> est la distance entre deux notes.',
      'La première note donne son nom à la gamme et s’appelle la <strong>tonique</strong>.',
      'Les numéros des notes dans la gamme s’appellent les <strong>degrés</strong>.',
      'Avant chaque tonique (degré 1), on retrouve le degré <strong>7</strong> un demi-ton plus bas (Si à vide → Do case 1).'
    ]
  },
  2: {
    titre: 'À retenir : les intervalles',
    points: [
      'Le numéro d’un intervalle indique le <strong>nombre de notes ou de degrés parcourus</strong>, extrémités comprises.',
      'Les intervalles <strong>majeurs</strong> ont une forme <strong>mineure</strong> (en descendant d’un demi-ton) : secondes, tierces, sixtes et septièmes.',
      'Les intervalles <strong>justes</strong> (unisson, quarte, quinte, octave) peuvent être <strong>augmentés ou diminués (d’un demi-ton)</strong>.',
      'Les intervalles majeurs et mineurs peuvent aussi être augmentés ou diminués, plus rarement dans cette présentation.',
      'Abréviations : <strong>2M</strong> = seconde majeure ; <strong>3M</strong> = tierce majeure ; <strong>5J</strong> = quinte juste (parfois notée 5P).'
    ]
  },
  3: {
    titre: 'À retenir : intervalles descendants, complémentaires et les 3 mouvements',
    points: [
      '<strong>Intervalles complémentaires :</strong> deux intervalles qui s’additionnent pour former une octave (<strong>12 demi-tons</strong>, somme des chiffres = <strong>9</strong>). Monter d’une <strong>quinte juste (↑5P)</strong> depuis Do grave ou descendre d’une <strong>quarte juste (↓4P)</strong> depuis Do aigu mène exactement sur la même note (<strong>Sol</strong>).',
      'En renversant le sens (majeur ↔ mineur, juste ↔ juste), la quarte se ramène à la quinte, la sixte à la tierce et la septième à la seconde.',
      'Au final, sans tenir compte de l’octave, il n’y a que <strong>3 sortes de mouvements</strong> : monter ou descendre d’une <strong>seconde</strong>, monter ou descendre d’une <strong>tierce</strong>, ou monter ou descendre d’une <strong>quinte</strong>.'
    ]
  },
  4: {
    titre: '',
    points: [
      'Une triade est comme une petite gamme avec <strong>3 notes différentes</strong>.',
      'La méthode rapide, pour trouver une triade dans ta gamme, est de partir de la note et <strong>sauter une note pour la suivante</strong>.',
      'Recette de la triade : <strong>des 1, des 3, des 5, au moins un de chaque</strong>.'
    ]
  },
  5: {
    titre: 'À retenir',
    points: [
      '<strong>Quelle que soit la tonalité, la nature et la position des accords sont immuables</strong> : I (M) · ii (m) · iii (m) · IV (M) · V (M) · vi (m) · vii° (dim).',
      'En sautant une note sur deux dans la gamme, on obtient directement les 3 notes (<strong>1, 3, 5</strong>) de chaque accord.',
      'Aucune triade <strong>augmentée</strong> n’existe naturellement dans la gamme majeure.'
    ]
  },
  6: {
    titre: 'À retenir',
    points: [
      'La guitare est accordée en <strong>quartes</strong> (E – A – D – G – B – e), <strong>SAUF G–B</strong> (tierce majeure).',
      'Là où il y a un <strong>1</strong>, il y a un <strong>4</strong> en dessous (corde suivante) et un <strong>5</strong> au-dessus (corde précédente), <strong>SAUF G–B</strong>.'
    ]
  },
  7: {
    titre: 'À retenir',
    points: [
      'Quand un accord commence par sa fondamentale, c’est la <strong>position fondamentale</strong> ; sinon, c’est un <strong>renversement</strong>.',
      'En <strong>2e renversement (5 – 1 – 3)</strong>, reculer <strong>3 → b3</strong> d’une case donne mineur ; reculer aussi <strong>5 → d5</strong> donne diminué.'
    ]
  },
  8: {
    titre: 'À retenir',
    points: [
      'En <strong>position fondamentale (1 – 3 – 5)</strong>, la fondamentale est sur la corde la plus grave du groupe de 3 cordes.',
      'La règle de transformation reste identique : reculer <strong>3 → b3</strong> donne mineur, reculer aussi <strong>5 → d5</strong> donne diminué.'
    ]
  },
  9: {
    titre: 'À retenir',
    points: [
      'En <strong>1er renversement (3 – 5 – 1)</strong>, la tierce (<strong>3</strong> ou <strong>b3</strong>) est sur la corde la plus grave, puis <strong>5</strong> et <strong>1</strong> vers l’aigu.',
      'Les 3 formes couvrent tout le manche : <strong>1 – 3 – 5</strong> (fondamentale), <strong>3 – 5 – 1</strong> (1er renversement) et <strong>5 – 1 – 3</strong> (2e renversement).'
    ]
  },
  10: {
    titre: 'À retenir : passage de tierce / sixte',
    points: [
      'Deux triades séparées d’une tierce partagent toujours <strong>2 notes communes</strong> : sur le même set de 3 cordes, <strong>une seule note bouge</strong> d’une note dans la gamme.',
      'Monter d’une tierce (ex. <strong>I → iii</strong>) : on recule la <strong>fondamentale</strong> d’une note dans la gamme.',
      'Monter d’une sixte (= descendre d’une tierce, ex. <strong>I → vi</strong>) : on avance la <strong>quinte</strong> d’une note dans la gamme.'
    ]
  },
  11: {
    titre: 'À retenir : passage de quinte / quarte',
    points: [
      'Deux triades séparées d’une quinte ou d’une quarte partagent <strong>1 note commune</strong> : sur le même set de 3 cordes, <strong>deux notes bougent</strong> d’une note dans la gamme.',
      'Monter d’une quinte (= descendre d’une quarte, ex. <strong>I → V</strong>) : la <strong>quinte</strong> ne bouge pas, fondamentale et tierce reculent d’une note dans la gamme.',
      'Descendre d’une quinte (= monter d’une quarte, ex. <strong>I → IV</strong>) : la <strong>fondamentale</strong> ne bouge pas, tierce et quinte avancent d’une note dans la gamme.'
    ]
  }
};

const MANIFESTE = [
  { id: 'fiche00', var: 'Fiche00', type: 'fiche', num: 0, nav: '0. Introduction', badge: 'FICHE 0 • INTRO', titre: 'Les 12 notes, altérations et intervalles', desc: 'A–G / Do–Si, dièses/bémols selon le contexte, ton et demi-ton.', statut: 'Survole ou clique sur les 12 notes, puis bascule entre ♯ et ♭' },
  { id: 'fiche01', var: 'Fiche01', type: 'fiche', num: 1, nav: '1. Gamme majeure', badge: 'FICHE 1', titre: 'La gamme majeure (Do majeur)', desc: 'Portée, corde de Si, tonique, tons et demi-tons (3–4 et 7–1).', statut: 'Clique sur une note du manche pour l’entendre' },
  { id: 'quiz01',  var: 'Quiz01',  type: 'quiz',  num: 1, nav: 'Quiz 1 (optionnel)', badge: 'QUIZ 1 • OPTIONNEL', titre: 'Vérifier ses repères sur la gamme', desc: 'Questions courtes avec correction immédiate par couleur.' },
  { id: 'fiche02', var: 'Fiche02', type: 'fiche', num: 2, nav: '2. Intervalles', badge: 'FICHE 2', titre: 'Intervalles — Partie 1 (ascendants)', desc: '1P, 4P, 5P, 8P (parfait = juste) et curseur sur 12 crans.', statut: 'Glisse le curseur sur les 12 crans (notation internationale P / M / m / A / d)' },
  { id: 'quiz02',  var: 'Quiz02',  type: 'quiz',  num: 2, nav: 'Quiz 2 (optionnel)', badge: 'QUIZ 2 • OPTIONNEL', titre: 'S’entraîner sur les ascendants', desc: 'Questions facultatives sur les intervalles et la notation P.' },
  { id: 'fiche03', var: 'Fiche03', type: 'fiche', num: 3, nav: '3. Intervalles (partie 2)', badge: 'FICHE 3', titre: 'Intervalles — Partie 2 (complémentaires)', desc: '↑5P = ↓4P, curseurs sur 12 crans et les 3 mouvements.', statut: 'Glisse les curseurs (↗ montant / ↙ descendant) sur les 12 crans' },
  { id: 'quiz03',  var: 'Quiz03',  type: 'quiz',  num: 3, nav: 'Quiz 3 (optionnel)', badge: 'QUIZ 3 • OPTIONNEL', titre: 'S’entraîner sur les complémentaires', desc: 'Questions facultatives sur les renversements.' },
  { id: 'fiche04', var: 'Fiche04', type: 'fiche', num: 4, nav: '4. Les triades', badge: 'FICHE 4', titre: 'Les triades (1 · 3 · 5)', desc: 'Empilement de tierces : Majeur, mineur, diminué et augmenté.', statut: 'Clique sur les boutons [tierce] et sur une note naturelle pour construire ta triade' },
  { id: 'quiz04',  var: 'Quiz04',  type: 'quiz',  num: 4, nav: 'Quiz 4 (optionnel)', badge: 'QUIZ 4 • OPTIONNEL', titre: 'S’entraîner sur les triades', desc: 'Questions facultatives sur 1–3–5, b3, d5, #5 et natures.' },
  { id: 'fiche05', var: 'Fiche05', type: 'fiche', num: 5, nav: '5. Triades & gamme', badge: 'FICHE 5', titre: 'Triades de la gamme majeure', desc: 'Degrés I à vii° : M, m, m, M, M, m, dim.', statut: 'Clique sur un degré (I à vii°) ou sur une note de Do majeur pour écouter sa triade' },
  { id: 'quiz05',  var: 'Quiz05',  type: 'quiz',  num: 5, nav: 'Quiz 5 (optionnel)', badge: 'QUIZ 5 • OPTIONNEL', titre: 'S’entraîner sur triades & gamme', desc: 'Questions facultatives sur les natures des 7 degrés.' },
  { id: 'fiche06', var: 'Fiche06', type: 'fiche', num: 6, nav: '6. Accordage & manche', badge: 'FICHE 6', titre: 'Accordage standard & manche', desc: 'E–A–D–G–B–e, repères 4 dessous / 5 dessus et exception G–B.', statut: 'Clique sur une étape en haut ou directement sur le manche pour placer un 1 (avec son 4 et son 5)' },
  { id: 'quiz06',  var: 'Quiz06',  type: 'quiz',  num: 6, nav: 'Quiz 6 (optionnel)', badge: 'QUIZ 6 • OPTIONNEL', titre: 'S’entraîner sur l’accordage', desc: 'Questions facultatives sur E–A–D–G–B–e et G–B.' },
  { id: 'fiche07', var: 'Fiche07', type: 'fiche', num: 7, nav: '7. 2e renversement', badge: 'FICHE 7', titre: 'Triade en 2e renversement (5–1–3)', desc: '4 emplacements + passage Majeur → mineur → diminué.', statut: 'Clique sur une carte ou sur Maj → min → dim pour voir le 2e renversement (5–1–3)' },
  { id: 'quiz07',  var: 'Quiz07',  type: 'quiz',  num: 7, nav: 'Quiz 7 (optionnel)', badge: 'QUIZ 7 • OPTIONNEL', titre: 'S’entraîner sur le 2e renversement', desc: 'Questions facultatives sur 5–1–3, b3 et d5.' },
  { id: 'fiche08', var: 'Fiche08', type: 'fiche', num: 8, nav: '8. Position fondamentale', badge: 'FICHE 8', titre: 'Triade en position fondamentale (1–3–5)', desc: '4 groupes de 3 cordes voisines + Majeur → mineur → diminué.', statut: 'Clique sur une carte ou sur Maj → min → dim pour voir la position fondamentale (1–3–5)' },
  { id: 'fiche09', var: 'Fiche09', type: 'fiche', num: 9, nav: '9. 1er renversement', badge: 'FICHE 9', titre: 'Triade en 1er renversement (3–5–1)', desc: '4 groupes de 3 cordes voisines + Majeur → mineur → diminué.', statut: 'Clique sur une carte ou sur Maj → min → dim pour voir le 1er renversement (3–5–1)' },
  { id: 'fiche10', var: 'Fiche10', type: 'fiche', num: 10, nav: '10. Passage tierce / sixte', badge: 'FICHE 10', titre: 'Passage de tierce / sixte', desc: '1 note bouge (fond. −1 ou quinte +1) vs translation.', statut: 'Choisis un degré (I à vii°) et clique sur un grand bouton (+tierce ou −tierce / +sixte)' },
  { id: 'fiche11', var: 'Fiche11', type: 'fiche', num: 11, nav: '11. Passage quinte / quarte', badge: 'FICHE 11', titre: 'Passage de quinte / quarte', desc: '2 notes bougent sur le même set de cordes vs translation.', statut: 'Choisis un degré (I à vii°) et clique sur un grand bouton (+quinte ou −quinte / +quarte)' }
];
