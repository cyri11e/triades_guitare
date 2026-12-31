const Fiche00 = (() => {
  const { bleu, rouge, vert, violet, jouerNote } = GuitareApp;
  const orange = '#d97706';

  // 12 demi-tons chromatiques à partir de Do (MIDI 60 = 261.63 Hz)
  const chromatique = [
    { naturelle: true, lettre: 'C', syllabe: 'Do' },
    { naturelle: false, diese: 'C♯ / Do♯', bemol: 'D♭ / Ré♭', courtD: 'C♯', courtB: 'D♭' },
    { naturelle: true, lettre: 'D', syllabe: 'Ré' },
    { naturelle: false, diese: 'D♯ / Ré♯', bemol: 'E♭ / Mi♭', courtD: 'D♯', courtB: 'E♭' },
    { naturelle: true, lettre: 'E', syllabe: 'Mi' },
    { naturelle: true, lettre: 'F', syllabe: 'Fa' },
    { naturelle: false, diese: 'F♯ / Fa♯', bemol: 'G♭ / Sol♭', courtD: 'F♯', courtB: 'G♭' },
    { naturelle: true, lettre: 'G', syllabe: 'Sol' },
    { naturelle: false, diese: 'G♯ / Sol♯', bemol: 'A♭ / La♭', courtD: 'G♯', courtB: 'A♭' },
    { naturelle: true, lettre: 'A', syllabe: 'La' },
    { naturelle: false, diese: 'A♯ / La♯', bemol: 'B♭ / Si♭', courtD: 'A♯', courtB: 'B♭' },
    { naturelle: true, lettre: 'B', syllabe: 'Si' }
  ];

  // Ordre alphabétique d'origine : A B C D E F G
  const correspondance = [
    { lettre: 'A', syllabe: 'La' },
    { lettre: 'B', syllabe: 'Si' },
    { lettre: 'C', syllabe: 'Do' },
    { lettre: 'D', syllabe: 'Ré' },
    { lettre: 'E', syllabe: 'Mi' },
    { lettre: 'F', syllabe: 'Fa' },
    { lettre: 'G', syllabe: 'Sol' }
  ];

  const freqDemiTon = st => 261.63 * Math.pow(2, st / 12);

  // Grille chromatique : 13 cases (0 à 12, de Do à Do octave)
  const nbCases = 13;
  const grilleX = 68;
  const caseW = 70;
  const yGrille = 114;
  const hGrille = 92;

  const zDiese = { x: 726, y: 218, w: 124, h: 30 };
  const zBemol = { x: 858, y: 218, w: 120, h: 30 };
  const zDemoDemi = { x: 548, y: 492, w: 196, h: 34 };
  const zDemoTon = { x: 756, y: 492, w: 196, h: 34 };

  const dureeEtape = 950;
  let depart = 0;
  let modeDiese = true;
  let caseActive = -1;
  let activeJusqua = 0;
  let paireActive = null; // [st1, st2, couleur, label]
  let paireJusqua = 0;
  let hoverPrecedent = null;
  let dernierSonAuto = -1;
  let timers = [];

  function viderTimers() {
    timers.forEach(id => clearTimeout(id));
    timers = [];
  }

  function jouerCase(st, duree = 480) {
    caseActive = st;
    activeJusqua = millis() + duree;
    jouerNote(freqDemiTon(st));
  }

  function jouerIntervalle(st1, st2, couleur, label) {
    viderTimers();
    paireActive = [st1, st2, couleur, label];
    paireJusqua = millis() + 1250;
    jouerCase(st1, 420);
    timers.push(setTimeout(() => jouerCase(st2, 620), 340));
  }

  function reset() {
    viderTimers();
    depart = millis();
    modeDiese = true;
    caseActive = -1;
    activeJusqua = 0;
    paireActive = null;
    paireJusqua = 0;
    hoverPrecedent = null;
    dernierSonAuto = -1;
  }

  function dans(x, y, z) {
    return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
  }
  function draw() {
    background(248);
    const maintenant = millis();
    const ecoule = maintenant - depart;
    const nbCasesVisibles = Math.min(nbCases, 1 + Math.floor(ecoule / 220));
    const etape = Math.min(4, Math.floor(ecoule / dureeEtape));

    // Son discret à l'apparition des 12 notes + octave lors de l'animation d'entrée
    const idxAuto = nbCasesVisibles - 1;
    if (idxAuto !== dernierSonAuto && idxAuto >= 0 && idxAuto < nbCases) {
      dernierSonAuto = idxAuto;
      caseActive = idxAuto;
      activeJusqua = maintenant + 240;
      jouerNote(freqDemiTon(idxAuto));
    }

    // Titre
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(27);
    text('INTRODUCTION • LES 12 NOTES ET LA GAMME', 525, 42);
    fill(71, 85, 105);
    textSize(14.5);
    text('La théorie musicale occidentale est basée sur la gamme majeure : 7 notes choisies parmi 12.', 525, 70);

    // Libellé au-dessus de la bande chromatique
    textAlign(LEFT, BASELINE);
    fill(30);
    textSize(15);
    text('1. Les 12 demi-tons (1 case de guitare = 1 touche voisine de piano)', grilleX, 102);

    // Ruban des 12 notes + octave (Do → Do)
    for (let st = 0; st < nbCases; st++) {
      const x = grilleX + st * caseW;
      const visible = st < nbCasesVisibles;
      const info = chromatique[st % 12];
      const estActive = caseActive === st && maintenant < activeJusqua;
      const dansPaire =
        paireActive && maintenant < paireJusqua && (paireActive[0] === st || paireActive[1] === st);

      if (!visible) {
        fill('#f1f5f9');
        stroke('#e2e8f0');
        strokeWeight(1);
        rect(x, yGrille, caseW - 2, hGrille, 7);
        continue;
      }

      let fond = info.naturelle ? '#ffffff' : '#334155';
      let bord = info.naturelle ? '#cbd5e1' : '#1e293b';
      if (dansPaire) {
        fond = info.naturelle ? '#fef3c7' : '#475569';
        bord = paireActive[2];
      }
      if (estActive) {
        fond = info.naturelle ? '#dbeafe' : '#1d4ed8';
        bord = bleu;
      }

      fill(fond);
      stroke(bord);
      strokeWeight(estActive || dansPaire ? 2.4 : 1.2);
      rect(x, yGrille, caseW - 2, hGrille, 7);

      noStroke();
      textAlign(CENTER, CENTER);
      if (info.naturelle) {
        fill(st === 0 || st === 12 ? rouge : 25);
        textSize(18);
        text(info.lettre, x + (caseW - 2) / 2, yGrille + 32);
        fill('#475569');
        textSize(13.5);
        text(info.syllabe, x + (caseW - 2) / 2, yGrille + 60);
      } else {
        fill('#f8fafc');
        textSize(15.5);
        text(modeDiese ? info.courtD : info.courtB, x + (caseW - 2) / 2, yGrille + 38);
        fill('#cbd5e1');
        textSize(10.5);
        text(modeDiese ? 'dièse ♯' : 'bémol ♭', x + (caseW - 2) / 2, yGrille + 62);
      }

      // Numéro de demi-ton (0 à 12)
      fill(info.naturelle ? '#94a3b8' : '#cbd5e1');
      textSize(10);
      text(st, x + (caseW - 2) / 2, yGrille + hGrille - 11);
    }

    // Arc d'intervalle quand on teste ½ ton ou 1 ton
    if (paireActive && maintenant < paireJusqua) {
      const [s1, s2, coul, txt] = paireActive;
      const x1 = grilleX + s1 * caseW + (caseW - 2) / 2;
      const x2 = grilleX + s2 * caseW + (caseW - 2) / 2;
      stroke(coul);
      strokeWeight(2.5);
      line(x1, yGrille + hGrille + 10, x2, yGrille + hGrille + 10);
      line(x1, yGrille + hGrille + 5, x1, yGrille + hGrille + 15);
      line(x2, yGrille + hGrille + 5, x2, yGrille + hGrille + 15);
      noStroke();
      fill(coul);
      textAlign(CENTER, BASELINE);
      textSize(12.5);
      text(txt, (x1 + x2) / 2, yGrille + hGrille + 29);
    }

    // Sélecteur de contexte ♯ / ♭ pour les 5 notes altérées
    noStroke();
    textAlign(LEFT, CENTER);
    fill('#475569');
    textSize(12.5);
    text('Les 5 notes sombres empruntent le nom d’une voisine selon le contexte :', grilleX, 233);

    fill(modeDiese ? violet : '#e2e8f0');
    rect(zDiese.x, zDiese.y, zDiese.w, zDiese.h, 15);
    fill(modeDiese ? '#ffffff' : 30);
    textAlign(CENTER, CENTER);
    textSize(12.5);
    text('♯ Dièse (+½ ton)', zDiese.x + zDiese.w / 2, zDiese.y + zDiese.h / 2 + 0.5);

    fill(!modeDiese ? violet : '#e2e8f0');
    rect(zBemol.x, zBemol.y, zBemol.w, zBemol.h, 15);
    fill(!modeDiese ? '#ffffff' : 30);
    text('♭ Bémol (−½ ton)', zBemol.x + zBemol.w / 2, zBemol.y + zBemol.h / 2 + 0.5);

    // Carte gauche : Lettres A–G → syllabes chantables
    if (etape >= 1) {
      fill('#ffffff');
      stroke('#cbd5e1');
      strokeWeight(1.4);
      rect(68, 268, 444, 176, 12);

      noStroke();
      textAlign(LEFT, BASELINE);
      fill(bleu);
      textSize(16);
      text('2. Seules 7 notes ont leur propre nom', 88, 298);
      fill(50);
      textSize(13.5);
      text('À l’origine, ce sont les 7 lettres A à G. Dans les pays latins,', 88, 324);
      text('elles sont devenues des syllabes plus faciles à chanter :', 88, 344);

      correspondance.forEach((item, idx) => {
        const cx = 88 + idx * 58;
        fill('#eff6ff');
        stroke('#bfdbfe');
        strokeWeight(1);
        rect(cx, 360, 50, 62, 7);
        noStroke();
        textAlign(CENTER, CENTER);
        fill(bleu);
        textSize(17);
        text(item.lettre, cx + 25, 381);
        fill(30);
        textSize(13.5);
        text(item.syllabe, cx + 25, 405);
      });
    }

    // Carte droite : Altérations & règle d'unicité dans une gamme
    if (etape >= 2) {
      fill('#ffffff');
      stroke('#cbd5e1');
      strokeWeight(1.4);
      rect(532, 268, 446, 176, 12);

      noStroke();
      textAlign(LEFT, BASELINE);
      fill(violet);
      textSize(16);
      text('3. Altérations et règle des 7 noms uniques', 552, 298);
      fill(50);
      textSize(13.5);
      text('• Dièse (♯) = +½ ton au-dessus · Bémol (♭) = −½ ton en dessous.', 552, 326);
      text('• Une même touche change de nom selon le contexte (ex. F♯ ou G♭).', 552, 350);
      text('• Règle : dans une gamme de 7 notes, chaque lettre (A à G)', 552, 378);
      text('  apparaît une seule fois, rangée dans l’ordre.', 552, 398);

      fill(vert);
      textSize(12.5);
      text('Ex. en Sol majeur : G  A  B  C  D  E  F♯  (on écrit F♯, jamais G♭).', 552, 426);
    }

    // Bandeau bas : Intervalles de base (demi-ton et ton) + boutons d'écoute
    if (etape >= 3) {
      fill('#ffffff');
      stroke('#cbd5e1');
      strokeWeight(1.4);
      rect(68, 462, 910, 96, 12);

      noStroke();
      textAlign(LEFT, BASELINE);
      fill(rouge);
      textSize(16);
      text('4. Intervalle : la distance entre deux notes', 88, 492);
      fill(50);
      textSize(13.5);
      text('• Demi-ton (½ ton) : 1 case sur la guitare ou 1 touche voisine au piano.', 88, 518);
      text('• Ton (1 ton) : 2 demi-tons consécutifs (on saute 1 case / 1 touche).', 88, 540);

      fill(rouge);
      noStroke();
      rect(zDemoDemi.x, zDemoDemi.y, zDemoDemi.w, zDemoDemi.h, 17);
      fill('#ffffff');
      textAlign(CENTER, CENTER);
      textSize(13);
      text('▶ Écouter ½ ton (E → F)', zDemoDemi.x + zDemoDemi.w / 2, zDemoDemi.y + zDemoDemi.h / 2 + 0.5);

      fill(bleu);
      rect(zDemoTon.x, zDemoTon.y, zDemoTon.w, zDemoTon.h, 17);
      fill('#ffffff');
      text('▶ Écouter 1 ton (C → D)', zDemoTon.x + zDemoTon.w / 2, zDemoTon.y + zDemoTon.h / 2 + 0.5);
    }

    // Encadré À retenir
    if (etape >= 4) {
      fill('#f1f5f9');
      stroke('#94a3b8');
      strokeWeight(1.4);
      rect(68, 580, 910, 118, 12);

      noStroke();
      textAlign(CENTER, BASELINE);
      fill(30);
      textSize(16);
      text('À retenir : 12 demi-tons au total, organisés en gammes de 7 notes uniques dans l’ordre.', 525, 616);
      fill(orange);
      textSize(14.5);
      text('7 noms propres (A–G / La–Si–Do–Ré–Mi–Fa–Sol) · 5 notes altérées (♯ ou ♭ selon le contexte).', 525, 646);
      fill(rouge);
      textSize(14);
      text('Toute la théorie musicale occidentale s’appuie sur la gamme majeure (fiche suivante).', 525, 676);
    }
  }

  function cibleCase(x, y) {
    if (y < yGrille || y > yGrille + hGrille) return null;
    for (let st = 0; st < nbCases; st++) {
      const cx = grilleX + st * caseW;
      if (x >= cx && x <= cx + caseW - 2) return st;
    }
    return null;
  }

  function click(x, y) {
    if (dans(x, y, zDiese)) {
      modeDiese = true;
      return true;
    }
    if (dans(x, y, zBemol)) {
      modeDiese = false;
      return true;
    }
    if (dans(x, y, zDemoDemi)) {
      jouerIntervalle(4, 5, rouge, '½ ton (1 case)');
      return true;
    }
    if (dans(x, y, zDemoTon)) {
      jouerIntervalle(0, 2, bleu, '1 ton (2 cases)');
      return true;
    }
    const st = cibleCase(x, y);
    if (st !== null) {
      viderTimers();
      jouerCase(st, 500);
      return true;
    }
    return false;
  }

  function isHover(x, y) {
    const st = cibleCase(x, y);
    if (st !== hoverPrecedent) {
      hoverPrecedent = st;
      if (st !== null) {
        viderTimers();
        jouerCase(st, 420);
      }
    }
    return (
      st !== null ||
      dans(x, y, zDiese) ||
      dans(x, y, zBemol) ||
      dans(x, y, zDemoDemi) ||
      dans(x, y, zDemoTon)
    );
  }

  return { reset, draw, click, isHover };
})();
