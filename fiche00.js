const Fiche00 = (() => {
  const { bleu, rouge, vert, violet, jouerNote } = GuitareApp;
  const orange = '#d97706';

  const indicesMajeure = new Array(0, 2, 4, 5, 7, 9, 11);
  const lettresMajeure = new Array('C', 'D', 'E', 'F', 'G', 'A', 'B');
  const syllabesMajeure = new Array('Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si');

  const alterees = {
    1: { g: 0, d: 2, dL: 'C♯', dS: 'Do♯', bL: 'D♭', bS: 'Ré♭' },
    3: { g: 2, d: 4, dL: 'D♯', dS: 'Ré♯', bL: 'E♭', bS: 'Mi♭' },
    6: { g: 5, d: 7, dL: 'F♯', dS: 'Fa♯', bL: 'G♭', bS: 'Sol♭' },
    8: { g: 7, d: 9, dL: 'G♯', dS: 'Sol♯', bL: 'A♭', bS: 'La♭' },
    10: { g: 9, d: 11, dL: 'A♯', dS: 'La♯', bL: 'B♭', bS: 'Si♭' }
  };

  // Lettres naturelles dans l'ordre à partir de D
  const lettresOrdreD = new Array('D', 'E', 'F', 'G', 'A', 'B', 'C');

  // Exemple 1 : Ré majeur (D) — choix F♯ vs G♭ sur le 3e degré
  const gammeD = new Array(
    { deg: 1, st: 2, nom: 'D', syl: 'Ré', alt: false, rejet: '' },
    { deg: 2, st: 4, nom: 'E', syl: 'Mi', alt: false, rejet: '' },
    { deg: 3, st: 6, nom: 'F♯', syl: 'Fa♯', alt: true, rejet: 'pas G♭' },
    { deg: 4, st: 7, nom: 'G', syl: 'Sol', alt: false, rejet: '' },
    { deg: 5, st: 9, nom: 'A', syl: 'La', alt: false, rejet: '' },
    { deg: 6, st: 11, nom: 'B', syl: 'Si', alt: false, rejet: '' },
    { deg: 7, st: 13, nom: 'C♯', syl: 'Do♯', alt: true, rejet: 'pas D♭' }
  );

  // Exemple 2 : Ré♭ majeur (D♭) — contient déjà F (Fa), donc la suivante est forcément G♭ (Sol♭)
  const gammeDb = new Array(
    { deg: 1, st: 1, nom: 'D♭', syl: 'Ré♭', alt: true },
    { deg: 2, st: 3, nom: 'E♭', syl: 'Mi♭', alt: true },
    { deg: 3, st: 5, nom: 'F', syl: 'Fa', alt: false },
    { deg: 4, st: 6, nom: 'G♭', syl: 'Sol♭', alt: true },
    { deg: 5, st: 8, nom: 'A♭', syl: 'La♭', alt: true },
    { deg: 6, st: 10, nom: 'B♭', syl: 'Si♭', alt: true },
    { deg: 7, st: 12, nom: 'C', syl: 'Do', alt: false }
  );

  const freqCase = idx => 261.63 * Math.pow(2, idx / 12);

  const nbCases = 12;
  const grilleX = 93;
  const caseW = 72;
  const yTab1 = 80;
  const hTab1 = 44;
  const yTab2 = 180;
  const hTab2 = 82;

  const zDiese = { x: 676, y: 298, w: 138, h: 24 };
  const zBemol = { x: 822, y: 298, w: 132, h: 24 };

  const xTabEx = 113;
  const wCaseEx = 116;
  const yOrdre = 374;
  const yTabD = 406;
  const hCaseD = 54;
  const yTabDb = 508;
  const hCaseDb = 50;

  const zDemoDemi = { x: 540, y: 634, w: 196, h: 30 };
  const zDemoTon = { x: 748, y: 634, w: 196, h: 30 };

  // Chronologie ralentie sur l'exemple de Ré majeur + exemple Ré♭ majeur
  const pauseLecture = 3500;
  const tFinTab1 = 12 * 150;
  const tDebutTab2 = tFinTab1 + pauseLecture;
  const tFinTab2 = tDebutTab2 + 7 * 180;
  const tLettres = tFinTab2 + pauseLecture;
  const tSyllabes = tLettres + pauseLecture;
  const tAlterees = tSyllabes + pauseLecture;
  const tBemolAuto = tAlterees + 2000;
  const tFinAlterees = tBemolAuto + 2000;

  const tD1 = tFinAlterees + pauseLecture; // D
  const tD2 = tD1 + 1200;                  // E
  const tDQuestion = tD2 + 1200;           // ? ("la prochaine note est forcément un fa")
  const tDFaDiese = tDQuestion + 3800;     // F♯ choisi (pas G♭)
  const tDSuite = tDFaDiese + 2200;        // G, A, B, C♯ (pas de 1100 ms)
  const tFinD = tDSuite + 4 * 1100;

  const tExDb = tFinD + 2600;              // Exemple avec F déjà présent -> G♭
  const tFinDb = tExDb + 4 * 1100;
  const tIntervalles = tFinDb + 2800;

  let depart = 0;
  let modeForce = null;
  let caseActive = -1;
  let activeJusqua = 0;
  let exActif = '';
  let paireActive = null;
  let paireJusqua = 0;
  let hoverPrecedent = null;
  let dernierSonTab1 = -1;
  let dernierSonTab2 = -1;
  let dernierSonD = -1;
  let dernierSonDb = -1;
  let timers = new Array();

  function viderTimers() {
    timers.forEach(id => clearTimeout(id));
    timers = new Array();
  }

  function reset() {
    viderTimers();
    depart = millis();
    modeForce = null;
    caseActive = -1;
    activeJusqua = 0;
    exActif = '';
    paireActive = null;
    paireJusqua = 0;
    hoverPrecedent = null;
    dernierSonTab1 = -1;
    dernierSonTab2 = -1;
    dernierSonD = -1;
    dernierSonDb = -1;
  }

  function dans(x, y, z) {
    return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
  }

  function jouerCase(idx, duree = 450) {
    caseActive = idx;
    exActif = '';
    activeJusqua = millis() + duree;
    jouerNote(freqCase(idx));
  }

  function jouerDegreD(k, duree = 480) {
    const item = gammeD.at(k);
    exActif = `D${k}`;
    caseActive = item.st % 12;
    activeJusqua = millis() + duree;
    jouerNote(freqCase(item.st));
  }

  function jouerDegreDb(k, duree = 480) {
    const item = gammeDb.at(k);
    exActif = `Db${k}`;
    caseActive = item.st % 12;
    activeJusqua = millis() + duree;
    jouerNote(freqCase(item.st));
  }

  function jouerIntervalle(i1, i2, coul, label) {
    viderTimers();
    paireActive = { i1, i2, coul, label };
    paireJusqua = millis() + 1300;
    jouerCase(i1, 420);
    timers.push(setTimeout(() => jouerCase(i2, 620), 340));
  }
  function draw() {
    background(248);
    const maintenant = millis();
    const ecoule = maintenant - depart;

    const nbTab1 = Math.min(nbCases, 1 + Math.floor(ecoule / 150));
    const nbTab2 = ecoule < tDebutTab2 ? 0 : Math.min(7, 1 + Math.floor((ecoule - tDebutTab2) / 180));
    const voirLettres = ecoule >= tLettres;
    const voirSyllabes = ecoule >= tSyllabes;
    const voirAlterees = ecoule >= tAlterees;
    const voirContexte = ecoule >= tD1;
    const voirQuestion = ecoule >= tDQuestion && ecoule < tDFaDiese;
    const voirExDb = ecoule >= tExDb;
    const voirIntervalles = ecoule >= tIntervalles;

    let nbD = 0;
    if (ecoule >= tDSuite) nbD = Math.min(7, 3 + 1 + Math.floor((ecoule - tDSuite) / 1100));
    else if (ecoule >= tDFaDiese) nbD = 3;
    else if (ecoule >= tD2) nbD = 2;
    else if (ecoule >= tD1) nbD = 1;

    const nbDb = !voirExDb ? 0 : Math.min(7, 4 + Math.floor((ecoule - tExDb) / 1100));

    let afficheDiese = true;
    if (modeForce !== null) afficheDiese = modeForce === 'diese';
    else if (ecoule >= tBemolAuto && ecoule < tFinAlterees) afficheDiese = false;

    const idx1 = nbTab1 - 1;
    if (idx1 !== dernierSonTab1 && idx1 >= 0 && idx1 < nbCases) {
      dernierSonTab1 = idx1;
      caseActive = idx1;
      activeJusqua = maintenant + 170;
      jouerNote(freqCase(idx1));
    }

    const idx2 = nbTab2 - 1;
    if (nbTab2 > 0 && idx2 !== dernierSonTab2 && idx2 < 7) {
      dernierSonTab2 = idx2;
      const pos = indicesMajeure.at(idx2);
      caseActive = pos;
      activeJusqua = maintenant + 240;
      jouerNote(freqCase(pos));
    }

    const idxD = nbD - 1;
    if (nbD > 0 && idxD !== dernierSonD && idxD < 7) {
      dernierSonD = idxD;
      jouerDegreD(idxD, 450);
    }

    const idxDb = nbDb - 1;
    if (nbDb > 0 && idxDb !== dernierSonDb && idxDb < 7) {
      dernierSonDb = idxDb;
      jouerDegreDb(idxDb, 450);
    }

    // Titre
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(23);
    text('FICHE 0 • NOTES, CONTEXTE DE GAMME ET INTERVALLES', 525, 32);
    fill(71, 85, 105);
    textSize(12.5);
    text('Survole ou clique n’importe quelle case pour écouter sa hauteur.', 525, 52);

    // 1er tableau : numéros de 1 à 12
    textAlign(LEFT, BASELINE);
    fill(30);
    textSize(13);
    text('1. Il y a en tout 12 notes (numérotées de 1 à 12)', grilleX, 73);

    for (let i = 0; i < nbCases; i++) {
      const x = grilleX + i * caseW;
      const visible = i < nbTab1;
      const estActive = caseActive === i && maintenant < activeJusqua;
      const dansPaire = paireActive && maintenant < paireJusqua && (paireActive.i1 === i || paireActive.i2 === i);

      fill(!visible ? '#f1f5f9' : estActive ? '#dbeafe' : dansPaire ? '#fef3c7' : '#ffffff');
      stroke(!visible ? '#e2e8f0' : estActive ? bleu : dansPaire ? paireActive.coul : '#cbd5e1');
      strokeWeight(visible && (estActive || dansPaire) ? 2.2 : 1.1);
      rect(x, yTab1, caseW - 4, hTab1, 6);

      if (visible) {
        noStroke();
        fill(estActive ? bleu : 25);
        textAlign(CENTER, CENTER);
        textSize(16.5);
        text(i + 1, x + (caseW - 4) / 2, yTab1 + hTab1 / 2 + 1);
      }
    }

    if (ecoule >= tFinTab1) {
      noStroke();
      textAlign(LEFT, BASELINE);
      fill('#475569');
      textSize(11.8);
      text('Toutes les autres notes sur un instrument sont des variantes plus aiguës ou plus graves de ces 12 notes.', grilleX, 141);
    }

    // 2e tableau : 7 cases peuplées (pattern gamme majeure)
    if (ecoule >= tDebutTab2) {
      noStroke();
      textAlign(LEFT, BASELINE);
      fill(30);
      textSize(13);
      text('2. On les organise en gamme de 7 notes (pattern de la gamme majeure : 1 à 7)', grilleX, 171);

      for (let i = 0; i < nbCases; i++) {
        const x = grilleX + i * caseW;
        const cx = x + (caseW - 4) / 2;
        const rangMaj = indicesMajeure.indexOf(i);
        const estMaj = rangMaj !== -1;
        const estActive = caseActive === i && maintenant < activeJusqua;

        if (estMaj) {
          const peuplee = rangMaj < nbTab2;
          fill(!peuplee ? '#f1f5f9' : estActive ? '#dbeafe' : '#ffffff');
          stroke(!peuplee ? '#e2e8f0' : estActive ? bleu : rangMaj === 0 ? rouge : '#94a3b8');
          strokeWeight(peuplee ? (estActive ? 2.2 : 1.4) : 1);
          rect(x, yTab2, caseW - 4, hTab2, 7);

          if (peuplee) {
            noStroke();
            textAlign(CENTER, CENTER);
            fill(rangMaj === 0 ? rouge : bleu);
            textSize(16);
            text(rangMaj + 1, cx, yTab2 + 18);

            if (voirLettres) {
              fill(25);
              textSize(15);
              text(lettresMajeure.at(rangMaj), cx, yTab2 + 43);
            }
            if (voirSyllabes) {
              fill('#475569');
              textSize(11.8);
              text(syllabesMajeure.at(rangMaj), cx, yTab2 + 65);
            }
          }
        } else {
          fill(voirAlterees ? (afficheDiese ? '#f5f3ff' : '#fff7ed') : '#e2e8f0');
          stroke(voirAlterees ? (afficheDiese ? violet : orange) : '#cbd5e1');
          strokeWeight(voirAlterees ? 1.6 : 1);
          rect(x, yTab2, caseW - 4, hTab2, 7);

          if (voirAlterees) {
            const alt = alterees.valueOf()[i];
            const xVoisine = grilleX + (afficheDiese ? alt.g : alt.d) * caseW + (caseW - 4) / 2;
            const coul = afficheDiese ? violet : orange;

            stroke(coul);
            strokeWeight(1.8);
            line(xVoisine, yTab2 + 18, cx, yTab2 + 18);
            const sens = afficheDiese ? 1 : -1;
            line(cx, yTab2 + 18, cx - sens * 4, yTab2 + 14);
            line(cx, yTab2 + 18, cx - sens * 4, yTab2 + 22);

            noStroke();
            textAlign(CENTER, CENTER);
            fill(coul);
            textSize(14.5);
            text(afficheDiese ? alt.dL : alt.bL, cx, yTab2 + 43);
            textSize(11);
            text(afficheDiese ? alt.dS : alt.bS, cx, yTab2 + 65);
          } else if (nbTab2 === 7) {
            noStroke();
            textAlign(CENTER, CENTER);
            fill('#94a3b8');
            textSize(15);
            text('?', cx, yTab2 + hTab2 / 2);
          }
        }
      }

      noStroke();
      textAlign(LEFT, BASELINE);
      if (voirLettres) {
        fill(35);
        textSize(11.5);
        text('Seules ces 7 notes ont un nom propre : au départ, les lettres A, B, C, D, E, F, G.', grilleX, 280);
      }
      if (voirSyllabes) {
        fill('#475569');
        textSize(11.5);
        text('Dans les pays latins, elles sont devenues Do, Ré, Mi, Fa, Sol, La, Si (plus faciles à chanter).', grilleX, 296);
      }
      if (voirAlterees) {
        fill(violet);
        textSize(11.5);
        text('Les 5 autres empruntent le nom d’une voisine : dièse (♯, +½ ton) ou bémol (♭, −½ ton).', grilleX, 313);

        fill(afficheDiese ? violet : '#e2e8f0');
        rect(zDiese.x, zDiese.y, zDiese.w, zDiese.h, 12);
        fill(afficheDiese ? '#ffffff' : 30);
        textAlign(CENTER, CENTER);
        textSize(11);
        text('♯ Voisine gauche', zDiese.x + zDiese.w / 2, zDiese.y + zDiese.h / 2 + 0.5);

        fill(!afficheDiese ? orange : '#e2e8f0');
        rect(zBemol.x, zBemol.y, zBemol.w, zBemol.h, 12);
        fill(!afficheDiese ? '#ffffff' : 30);
        text('♭ Voisine droite', zBemol.x + zBemol.w / 2, zBemol.y + zBemol.h / 2 + 0.5);
      }
    }
    // Point 3 : lettres naturelles au-dessus + Ré majeur pas à pas + exemple avec Fa déjà présent (Ré♭ majeur)
    if (voirContexte) {
      fill('#ffffff');
      stroke('#cbd5e1');
      strokeWeight(1.4);
      rect(grilleX, 336, nbCases * caseW - 4, 256, 12);

      noStroke();
      textAlign(LEFT, BASELINE);
      fill(violet);
      textSize(13.5);
      text('3. Le nom dépend du contexte (de la gamme) : 7 lettres uniques dans l’ordre', grilleX + 18, 360);

      // Ligne des 7 notes naturelles dans l'ordre au-dessus du tableau de Ré
      for (let k = 0; k < 7; k++) {
        const x = xTabEx + k * wCaseEx;
        const cx = x + (wCaseEx - 6) / 2;
        const focusF = k === 2 && (voirQuestion || nbD === 3);

        fill(focusF ? '#fef3c7' : '#f8fafc');
        stroke(focusF ? orange : '#cbd5e1');
        strokeWeight(focusF ? 1.8 : 1);
        rect(x, yOrdre, wCaseEx - 6, 24, 5);

        noStroke();
        textAlign(CENTER, CENTER);
        fill(focusF ? orange : '#475569');
        textSize(12);
        text(`Naturelle : ${lettresOrdreD.at(k)}`, cx, yOrdre + 12.5);
      }

      // Tableau 3a : Ré majeur (D) : D, E, puis ? -> F♯ (pas G♭), puis G, A, B, C♯
      for (let k = 0; k < 7; k++) {
        const g = gammeD.at(k);
        const x = xTabEx + k * wCaseEx;
        const cx = x + (wCaseEx - 6) / 2;
        const estQuestion = k === 2 && voirQuestion;
        const visible = k < nbD;
        const activeD = exActif === `D${k}` && maintenant < activeJusqua;

        if (!visible && !estQuestion) {
          fill('#f1f5f9');
          stroke('#e2e8f0');
          strokeWeight(1);
          rect(x, yTabD, wCaseEx - 6, hCaseD, 7);
          continue;
        }

        if (estQuestion) {
          fill('#fef3c7');
          stroke(orange);
          strokeWeight(2.2);
          rect(x, yTabD, wCaseEx - 6, hCaseD, 7);
          noStroke();
          textAlign(CENTER, CENTER);
          fill(orange);
          textSize(19);
          text('?', cx, yTabD + 19);
          textSize(10.5);
          text('F♯ ou G♭ ?', cx, yTabD + 41);
          continue;
        }

        fill(activeD ? '#dbeafe' : g.alt ? '#f5f3ff' : '#ffffff');
        stroke(activeD ? bleu : g.alt ? violet : k === 0 ? rouge : '#94a3b8');
        strokeWeight(activeD || g.alt ? 2 : 1.1);
        rect(x, yTabD, wCaseEx - 6, hCaseD, 7);

        noStroke();
        textAlign(CENTER, CENTER);
        fill(g.alt ? violet : 25);
        textSize(15.5);
        text(`${g.nom} · ${g.syl}`, cx, yTabD + 20);
        if (g.alt) {
          fill(vert);
          textSize(10.5);
          text(g.rejet, cx, yTabD + 41);
        }
      }

      // Phrase dédiée au choix de la 3e note de Ré majeur (reste affichée sous son tableau)
      if (ecoule >= tDQuestion) {
        noStroke();
        textAlign(LEFT, BASELINE);
        fill(ecoule < tDFaDiese ? orange : vert);
        textSize(11.8);
        text(
          ecoule < tDFaDiese
            ? 'Après D et E, la prochaine note est forcément un Fa (F) : entre F♯ et G♭, on choisit F♯.'
            : 'Après D et E, la prochaine note est forcément un Fa (F) → F♯ (pas G♭), puis G, A, B et C♯ (pas D♭).',
          grilleX + 18,
          481
        );
      }

      // Tableau 3b : Ré♭ majeur — contient déjà un Fa (F), donc la suivante est forcément Sol♭ (G♭)
      if (voirExDb) {
        noStroke();
        textAlign(LEFT, BASELINE);
        fill(orange);
        textSize(11.8);
        text('Inversement, si la gamme contient déjà un Fa (F), la note suivante ne peut pas être Fa♯ (F♯) : c’est forcément Sol♭ (G♭) :', grilleX + 18, 500);

        for (let k = 0; k < 7; k++) {
          const g = gammeDb.at(k);
          const x = xTabEx + k * wCaseEx;
          const cx = x + (wCaseEx - 6) / 2;
          const visible = k < nbDb;
          const estFaOuSolb = k === 2 || k === 3;
          const activeDb = exActif === `Db${k}` && maintenant < activeJusqua;

          fill(!visible ? '#f1f5f9' : activeDb ? '#dbeafe' : estFaOuSolb ? '#fff7ed' : '#ffffff');
          stroke(!visible ? '#e2e8f0' : activeDb ? bleu : estFaOuSolb ? orange : '#94a3b8');
          strokeWeight(visible && (activeDb || estFaOuSolb) ? 2 : 1.1);
          rect(x, yTabDb, wCaseEx - 6, hCaseDb, 7);

          if (visible) {
            noStroke();
            textAlign(CENTER, CENTER);
            fill(estFaOuSolb ? orange : 25);
            textSize(15);
            text(`${g.nom} · ${g.syl}`, cx, yTabDb + 19);
            if (k === 2) {
              fill('#475569');
              textSize(10);
              text('Fa déjà pris', cx, yTabDb + 38);
            } else if (k === 3) {
              fill(orange);
              textSize(10);
              text('donc G♭ (pas F♯)', cx, yTabDb + 38);
            }
          }
        }

        noStroke();
        textAlign(LEFT, BASELINE);
        fill('#475569');
        textSize(11.5);
        text('Gamme de Ré♭ majeur : D♭ – E♭ – F – G♭ – A♭ – B♭ – C (jamais deux Fa dans la même gamme).', grilleX + 18, 578);
      }
    }

    // Point 4 : Intervalles de base (demi-ton et ton) + gamme majeure
    if (voirIntervalles) {
      fill('#f1f5f9');
      stroke('#94a3b8');
      strokeWeight(1.4);
      rect(grilleX, 608, nbCases * caseW - 4, 106, 12);

      noStroke();
      textAlign(LEFT, BASELINE);
      fill(rouge);
      textSize(14);
      text('4. Intervalle : la distance entre deux notes (base de la théorie occidentale)', grilleX + 18, 634);
      fill(45);
      textSize(12);
      text('• Demi-ton (½ ton) : 1 case / 1 touche consécutive · Ton (1 ton) : 2 demi-tons.', grilleX + 18, 660);
      fill(rouge);
      text('• Toute la théorie musicale occidentale est basée sur la gamme majeure (fiche suivante).', grilleX + 18, 688);

      fill(rouge);
      rect(zDemoDemi.x, zDemoDemi.y, zDemoDemi.w, zDemoDemi.h, 15);
      fill('#ffffff');
      textAlign(CENTER, CENTER);
      textSize(11.8);
      text('▶ Écouter ½ ton (E → F)', zDemoDemi.x + zDemoDemi.w / 2, zDemoDemi.y + zDemoDemi.h / 2 + 0.5);

      fill(bleu);
      rect(zDemoTon.x, zDemoTon.y, zDemoTon.w, zDemoTon.h, 15);
      fill('#ffffff');
      text('▶ Écouter 1 ton (C → D)', zDemoTon.x + zDemoTon.w / 2, zDemoTon.y + zDemoTon.h / 2 + 0.5);
    }
  }

  function cibleCase(x, y) {
    const dansTab1 = y >= yTab1 && y <= yTab1 + hTab1;
    const dansTab2 = y >= yTab2 && y <= yTab2 + hTab2;
    if (!dansTab1 && !dansTab2) return null;
    for (let i = 0; i < nbCases; i++) {
      const cx = grilleX + i * caseW;
      if (x >= cx && x <= cx + caseW - 4) return i;
    }
    return null;
  }

  function cibleEx(x, y) {
    const ecoule = millis() - depart;
    if (ecoule < tD1) return null;
    for (let k = 0; k < 7; k++) {
      const cx = xTabEx + k * wCaseEx;
      if (x >= cx && x <= cx + wCaseEx - 6) {
        if (y >= yTabD && y <= yTabD + hCaseD) return { type: 'D', k };
        if (ecoule >= tExDb && y >= yTabDb && y <= yTabDb + hCaseDb) return { type: 'Db', k };
      }
    }
    return null;
  }

  function click(x, y) {
    if (dans(x, y, zDiese)) {
      modeForce = 'diese';
      return true;
    }
    if (dans(x, y, zBemol)) {
      modeForce = 'bemol';
      return true;
    }
    if (dans(x, y, zDemoDemi)) {
      jouerIntervalle(4, 5, rouge, '½ ton');
      return true;
    }
    if (dans(x, y, zDemoTon)) {
      jouerIntervalle(0, 2, bleu, '1 ton');
      return true;
    }
    const ex = cibleEx(x, y);
    if (ex !== null) {
      viderTimers();
      if (ex.type === 'D') jouerDegreD(ex.k, 500);
      else jouerDegreDb(ex.k, 500);
      return true;
    }
    const idx = cibleCase(x, y);
    if (idx !== null) {
      viderTimers();
      jouerCase(idx, 500);
      return true;
    }
    return false;
  }

  function isHover(x, y) {
    const ex = cibleEx(x, y);
    if (ex !== null) {
      const cle = `${ex.type}${ex.k}`;
      if (hoverPrecedent !== cle) {
        hoverPrecedent = cle;
        viderTimers();
        if (ex.type === 'D') jouerDegreD(ex.k, 420);
        else jouerDegreDb(ex.k, 420);
      }
      return true;
    }
    const idx = cibleCase(x, y);
    if (idx !== hoverPrecedent) {
      hoverPrecedent = idx;
      if (idx !== null) {
        viderTimers();
        jouerCase(idx, 420);
      }
    }
    return (
      idx !== null ||
      dans(x, y, zDiese) ||
      dans(x, y, zBemol) ||
      dans(x, y, zDemoDemi) ||
      dans(x, y, zDemoTon)
    );
  }

  return { reset, draw, click, isHover };
})();
