const Fiche05 = (() => {
  const { bleu, rouge, violet, jouerNote } = GuitareApp;
  const orange = '#d97706';
  const jauneBande = 'rgba(253, 224, 71, 0.35)';
  const jauneBandeBord = 'rgba(234, 179, 8, 0.45)';
  const jaunePastille = '#fde047';

  const gamme = [
    { nom: 'Do', lettre: 'C', st: 0 },
    { nom: 'Ré', lettre: 'D', st: 2 },
    { nom: 'Mi', lettre: 'E', st: 4 },
    { nom: 'Fa', lettre: 'F', st: 5 },
    { nom: 'Sol', lettre: 'G', st: 7 },
    { nom: 'La', lettre: 'A', st: 9 },
    { nom: 'Si', lettre: 'B', st: 11 }
  ];

  // 11 colonnes affichées : 1 2 3 4 5 6 7 1 2 3 4 (C D E F G A B C D E F) puis "..." à la place de Sol (G)
  const nbCols = 11;
  const nbCases = 20; // Demi-tons 0 (Do) à 19 (Sol aigu / "...") : 1 case = 1 frette
  const stCols = Array.from({ length: 13 }, (_, c) => gamme[c % 7].st + Math.floor(c / 7) * 12);
  const romains = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  const nomsDegres = [
    'Tonique',
    'Sus-tonique',
    'Médiant',
    'Sous-dominant',
    'Dominant',
    'Sous-médiant',
    'Sensible'
  ];

  const dureeEtape = 1200;
  const dureeCommunes = 2600;
  let depart = 0;
  let modeLibre = false;
  let nbRevelees = 1;
  let indexActif = 0;
  let debutCommunes = -Infinity;

  function construireDepuisDegre(i) {
    const n1 = gamme[i];
    const n3 = gamme[(i + 2) % 7];
    const n5 = gamme[(i + 4) % 7];

    const st1 = stCols[i];
    const st3 = stCols[i + 2];
    const st5 = stCols[i + 4];

    const d1 = st3 - st1;
    const d2 = st5 - st3;

    let nature = 'Majeur';
    let suffixe = '';
    let deg3 = '3';
    let deg5 = '5';
    let couleur = rouge;
    let fond = '#fee2e2';

    if (d1 === 3 && d2 === 4) {
      nature = 'mineur';
      suffixe = 'm';
      deg3 = 'b3';
      deg5 = '5';
      couleur = bleu;
      fond = '#dbeafe';
    } else if (d1 === 3 && d2 === 3) {
      nature = 'diminué';
      suffixe = 'dim';
      deg3 = 'b3';
      deg5 = 'd5';
      couleur = violet;
      fond = '#ede9fe';
    }

    return {
      i,
      romain: romains[i],
      nomDegre: nomsDegres[i],
      n1,
      n3,
      n5,
      cols: [i, i + 2, i + 4],
      classesNotes: [i % 7, (i + 2) % 7, (i + 4) % 7],
      sts: [st1, st3, st5],
      nature,
      suffixe,
      deg3,
      deg5,
      couleur,
      fond
    };
  }

  function freq(st) {
    return 261.63 * Math.pow(2, st / 12);
  }

  let timersAccord = [];

  function jouerAccord(acc) {
    timersAccord.forEach(id => clearTimeout(id));
    timersAccord = [];

    const pasArpege = 320;     // 0 ms, 220 ms, 440 ms : arpège plus posé
    const respiration = 620;   // silence / tenue avant l'accord complet
    const departAccord = (acc.sts.length - 1) * pasArpege + respiration; // 960 ms

    acc.sts.forEach((s, k) => {
      timersAccord.push(setTimeout(() => jouerNote(freq(s)), k * pasArpege));
    });

    timersAccord.push(
      setTimeout(() => {
        // Léger brossé de 18 ms entre cordes pour éviter l'attaque mécanique simultanée
        acc.sts.forEach((s, k) => {
          timersAccord.push(setTimeout(() => jouerNote(freq(s)), k * 18));
        });
      }, departAccord)
    );
  }


  function selectionnerAccord(i) {
    modeLibre = true;
    nbRevelees = 7;
    indexActif = i;
    debutCommunes = millis();
    jouerAccord(construireDepuisDegre(i));
  }

  function reset() {
    depart = millis();
    modeLibre = false;
    nbRevelees = 1;
    indexActif = 0;
    debutCommunes = -Infinity;
  }

  // Grille façon manche de guitare : 1 case = 1 demi-ton (20 cases de 33 px = 660 px)
  const tabX = 140;
  const tabW = 810;
  const grilleX = 216;
  const caseW = 33;
  const xCase = st => grilleX + st * caseW;
  const xCol = c => xCase(stCols[c]) + caseW / 2;

  const yGrille = 92;
  const hLigne = 40;
  const yDegAccordHaut = yGrille + hLigne * 0.5;
  const yDegGamme = yGrille + hLigne * 1.5;
  const yNoteGamme = yGrille + hLigne * 2.5;
  const yListeStart = 258;
  const pasLigne = 44;

  const zEcouter = { x: 644, y: 590, w: 142, h: 38 };
  const zRevoir = { x: 794, y: 590, w: 136, h: 38 };

  function dans(x, y, z) {
    return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
  }
  function draw() {
    background(248);

    if (!modeLibre) {
      const idx = Math.floor((millis() - depart) / dureeEtape);
      if (idx < 7) {
        nbRevelees = idx + 1;
        indexActif = idx;
      } else {
        modeLibre = true;
        nbRevelees = 7;
      }
    }

    const actif = construireDepuisDegre(indexActif);
    const rolesAccord = ['1', actif.deg3, actif.deg5];
    const afficherCommunes = modeLibre && (millis() - debutCommunes) < dureeCommunes;
    const colsCommunes = afficherCommunes ? actif.cols.filter(c => c <= 11) : [];

    // Titre
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(26);
    text('LES TRIADES DE LA GAMME MAJEURE', 545, 36);

    fill(71, 85, 105);
    textSize(14.5);
    text('1 case = 1 demi-ton (frette) : les degrés 3–4 et 7–1 se touchent, et on prend une note sur deux.', 545, 64);

    // Bandeau de la gamme avec tableau à cases visibles (type manche)
    fill('#ffffff');
    stroke('#cbd5e1');
    strokeWeight(1.5);
    rect(tabX, 82, tabW, 140, 12);

    noStroke();
    textAlign(LEFT, CENTER);
    fill(actif.couleur);
    textSize(13);
    text('Accord', tabX + 14, yDegAccordHaut);

    fill('#64748b');
    text('Degré', tabX + 14, yDegGamme);
    text('Note', tabX + 14, yNoteGamme);

    // Dessin de toutes les cases (frettes) pour les 3 lignes
    for (let st = 0; st < nbCases; st++) {
      const cx = xCase(st);
      const colIndex = stCols.slice(0, nbCols + 1).indexOf(st);
      const estNoteGamme = colIndex !== -1;
      const posDansAccord = estNoteGamme ? actif.cols.indexOf(colIndex) : -1;
      const estPrise = posDansAccord !== -1;

      for (let r = 0; r < 3; r++) {
        const cy = yGrille + r * hLigne;
        if (estPrise) {
          fill(actif.fond);
        } else if (estNoteGamme) {
          fill('#ffffff');
        } else {
          fill('#f1f5f9');
        }
        stroke('#cbd5e1');
        strokeWeight(1);
        rect(cx, cy, caseW, hLigne);
      }

      if (estPrise) {
        noFill();
        stroke(actif.couleur);
        strokeWeight(2);
        rect(cx, yGrille, caseW, hLigne * 3);
      }
    }

    // Contenu des notes de la gamme (colonnes 0 à 10)
    for (let c = 0; c < nbCols; c++) {
      const x = xCol(c);
      const deg = (c % 7) + 1;
      const g = gamme[c % 7];
      const posDansAccord = actif.cols.indexOf(c);
      const estPrise = posDansAccord !== -1;

      noStroke();
      textAlign(CENTER, CENTER);

      if (estPrise) {
        fill(actif.couleur);
        textSize(15.5);
        text(rolesAccord[posDansAccord], x, yDegAccordHaut);
      }

      fill(estPrise ? actif.couleur : 40);
      textSize(17.5);
      text(deg, x, yDegGamme);

      fill(estPrise ? 20 : '#475569');
      textSize(17.5);
      text(g.lettre, x, yNoteGamme);
    }

    // Points de suspension "..." à la place de Sol (colonne 11, case 19)
    const xSuite = xCol(11);
    const suitePrise = actif.cols.includes(11);

    noStroke();
    textAlign(CENTER, CENTER);
    if (suitePrise) {
      fill(actif.couleur);
      textSize(15.5);
      text(rolesAccord[actif.cols.indexOf(11)], xSuite, yDegAccordHaut);
    }

    fill(suitePrise ? actif.couleur : '#64748b');
    textSize(17.5);
    text('...', xSuite, yDegGamme);
    text('...', xSuite, yNoteGamme);

    // Fonds des lignes de la liste des accords
    for (let i = 0; i < nbRevelees; i++) {
      const a = construireDepuisDegre(i);
      const y = yListeStart + i * pasLigne;
      const estActif = i === indexActif;
      const nbCom = a.classesNotes.filter(cl => actif.classesNotes.includes(cl)).length;
      const estEstompee = afficherCommunes && !estActif && nbCom === 0;

      fill(estActif ? a.fond : estEstompee ? '#f8fafc' : '#ffffff');
      stroke(estActif ? a.couleur : '#e2e8f0');
      strokeWeight(estActif ? 2 : 1.1);
      rect(tabX, y - 18, tabW, 36, 8);
    }

    // Bandes jaunes verticales temporaires sur les 3 colonnes de l'accord actif
    if (afficherCommunes) {
      const yTopBande = yListeStart - 18;
      const hBande = (nbRevelees - 1) * pasLigne + 36;
      fill(jauneBande);
      stroke(jauneBandeBord);
      strokeWeight(1);
      colsCommunes.forEach(c => {
        rect(xCol(c) - 16, yTopBande, 32, hBande, 6);
      });
    }

    // Contenu de chaque ligne : liaison fondamentale, surlignage jaune dans et hors colonne, compteur
    for (let i = 0; i < nbRevelees; i++) {
      const a = construireDepuisDegre(i);
      const y = yListeStart + i * pasLigne;
      const estActif = i === indexActif;
      const nbCom = a.classesNotes.filter(cl => actif.classesNotes.includes(cl)).length;
      const estEstompee = afficherCommunes && !estActif && nbCom === 0;

      if (estEstompee) drawingContext.globalAlpha = 0.35;

      noStroke();
      fill(a.couleur);
      textAlign(LEFT, CENTER);
      textSize(16);
      text(a.romain, tabX + 14, y);

      const colsFond = a.cols.filter(col => col <= 11);

      // Trait horizontal reliant les 3 notes de la position fondamentale
      if (colsFond.length >= 2) {
        stroke(a.couleur);
        strokeWeight(afficherCommunes && !estActif ? 1.2 : 2);
        line(xCol(colsFond[0]), y, xCol(colsFond[colsFond.length - 1]), y);
      }

      const colsLigne = [...colsFond];
      if (afficherCommunes && !estActif) {
        colsCommunes.forEach(col => {
          if (a.classesNotes.includes(col % 7) && !colsLigne.includes(col)) {
            colsLigne.push(col);
          }
        });
      }

      colsLigne.forEach(col => {
        const x = xCol(col);
        const degGamme = (col % 7) + 1;
        const estFond = colsFond.includes(col);
        const estCommune = afficherCommunes && !estActif && actif.classesNotes.includes(col % 7);

        if (estCommune) {
          // Pastille jaune franc identique dans et hors colonne
          noStroke();
          fill(jaunePastille);
          rect(x - 16, y - 16, 32, 32, 7);

          fill(actif.fond);
          stroke(actif.couleur);
          strokeWeight(2.8);
          circle(x, y, 30);
          noStroke();
          fill(actif.couleur);
        } else if (estFond) {
          fill(a.fond);
          stroke(a.couleur);
          strokeWeight(afficherCommunes && !estActif ? 1.2 : 1.8);
          circle(x, y, 26);
          noStroke();
          fill(a.couleur);
        } else {
          noStroke();
          fill(a.couleur);
        }

        textAlign(CENTER, CENTER);
        textSize(estCommune ? 15.5 : 14.5);
        text(col === 11 ? '...' : degGamme, x, y);
      });

      // Compteur discret de notes communes + appellation alignée à droite
      noStroke();
      textAlign(RIGHT, CENTER);
      fill(a.couleur);
      textSize(13.5);
      const texteDroite = afficherCommunes && !estActif && nbCom > 0
        ? `${nbCom} com. · ${a.nomDegre}`
        : a.nomDegre;
      text(texteDroite, tabX + tabW - 14, y);

      if (estEstompee) drawingContext.globalAlpha = 1;
    }

    // Barre d'info + boutons en bas
    fill('#f1f5f9');
    stroke('#94a3b8');
    strokeWeight(1.4);
    rect(tabX, 574, tabW, 70, 12);

    noStroke();
    textAlign(LEFT, CENTER);
    fill(actif.couleur);
    textSize(18.5);
    text(
      `${actif.romain} · ${actif.n1.nom} ${actif.nature} (${actif.n1.lettre}${actif.suffixe}) — ${actif.nomDegre}`,
      tabX + 18,
      598
    );

    fill(40);
    textSize(15);
    text(
      `Degrés : 1 – ${actif.deg3} – ${actif.deg5} | Notes : ${actif.n1.lettre} – ${actif.n3.lettre} – ${actif.n5.lettre}`,
      tabX + 18,
      624
    );

    fill(actif.couleur);
    noStroke();
    rect(zEcouter.x, zEcouter.y, zEcouter.w, zEcouter.h, 19);
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(14);
    text('▶ Écouter', zEcouter.x + zEcouter.w / 2, zEcouter.y + zEcouter.h / 2 + 0.5);

    fill('#e2e8f0');
    rect(zRevoir.x, zRevoir.y, zRevoir.w, zRevoir.h, 19);
    fill(30);
    textSize(13.5);
    text('↻ Revoir', zRevoir.x + zRevoir.w / 2, zRevoir.y + zRevoir.h / 2 + 0.5);

    // À retenir en bas
    noStroke();
    textAlign(CENTER, BASELINE);
    fill(30);
    textSize(16);
    text('À retenir : quelle que soit la tonalité, la nature et la position des accords sont immuables.', 545, 680);

    fill(orange);
    textSize(14.5);
    text('I (M) · ii (m) · iii (m) · IV (M) · V (M) · vi (m) · vii° (dim) — aucune triade augmentée.', 545, 708);
  }

  function click(x, y) {
    for (let i = 0; i < nbRevelees; i++) {
      const yy = yListeStart + i * pasLigne;
      if (x >= tabX && x <= tabX + tabW && y >= yy - 18 && y <= yy + 18) {
        selectionnerAccord(i);
        return true;
      }
    }

    for (let c = 0; c < nbCols; c++) {
      const cx = xCase(stCols[c]);
      if (x >= cx && x <= cx + caseW && y >= yGrille && y <= yGrille + hLigne * 3) {
        selectionnerAccord(c % 7);
        return true;
      }
    }

    if (dans(x, y, zEcouter)) {
      selectionnerAccord(indexActif);
      return true;
    }

    if (dans(x, y, zRevoir)) {
      reset();
      return true;
    }

    return false;
  }

  function isHover(x, y) {
    for (let i = 0; i < nbRevelees; i++) {
      const yy = yListeStart + i * pasLigne;
      if (x >= tabX && x <= tabX + tabW && y >= yy - 18 && y <= yy + 18) return true;
    }

    for (let c = 0; c < nbCols; c++) {
      const cx = xCase(stCols[c]);
      if (x >= cx && x <= cx + caseW && y >= yGrille && y <= yGrille + hLigne * 3) return true;
    }

    return dans(x, y, zEcouter) || dans(x, y, zRevoir);
  }

  return { reset, draw, click, isHover };
})();
