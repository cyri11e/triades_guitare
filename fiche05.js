const Fiche05 = (() => {
  const { bleu, rouge, violet, jouerNote } = GuitareApp;
  const orange = '#d97706';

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
  const stCols = Array.from({ length: 13 }, (_, c) => gamme[c % 7].st + Math.floor(c / 7) * 12);
  const romains = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  const dureeEtape = 1200;

  let depart = 0;
  let modeLibre = false;
  let nbRevelees = 1;
  let indexActif = 0;
  let dernierSon = -1;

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
      n1,
      n3,
      n5,
      cols: [i, i + 2, i + 4],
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

  function jouerAccord(acc) {
    acc.sts.forEach((s, k) => setTimeout(() => jouerNote(freq(s)), k * 140));
    setTimeout(() => acc.sts.forEach(s => jouerNote(freq(s))), 500);
  }

  function reset() {
    depart = millis();
    modeLibre = false;
    nbRevelees = 1;
    indexActif = 0;
    dernierSon = -1;
  }

  // Tableau resserré et centré (largeur 770 px au lieu de 934 px) avec polices agrandies
  const tabX = 140;
  const tabW = 770;
  const xStart = 216;
  const pxParPas = 29; // F aigu (pas 17) à x = 709, "..." à la place de Sol (pas 19) à x = 767
  const xCol = c => xStart + stCols[c] * pxParPas;

  const yDegAccordHaut = 112;
  const yDegGamme = 152;
  const yNoteGamme = 194;
  const yListeStart = 258;
  const pasLigne = 44;

  const zEcouter = { x: 604, y: 590, w: 142, h: 38 };
  const zRevoir = { x: 754, y: 590, w: 136, h: 38 };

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
        if (idx !== dernierSon) {
          dernierSon = idx;
          jouerAccord(construireDepuisDegre(idx));
        }
      } else {
        modeLibre = true;
        nbRevelees = 7;
      }
    }

    const actif = construireDepuisDegre(indexActif);
    const rolesAccord = ['1', actif.deg3, actif.deg5];

    // Titre
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(26);
    text('LES TRIADES DE LA GAMME MAJEURE', 525, 36);

    fill(71, 85, 105);
    textSize(14.5);
    text('Gamme sur 2 octaves (1 à 4) : les degrés 3–4 et 7–1 sont rapprochés, et on prend une note sur deux.', 525, 64);

    // Bandeau de la gamme resserré
    fill('#ffffff');
    stroke('#cbd5e1');
    strokeWeight(1.5);
    rect(tabX, 82, tabW, 140, 12);

    noStroke();
    textAlign(LEFT, CENTER);
    fill(actif.couleur);
    textSize(13);
    text('Accord', tabX + 12, yDegAccordHaut);
    fill('#64748b');
    text('Degré', tabX + 12, yDegGamme);
    text('Note', tabX + 12, yNoteGamme);

    for (let c = 0; c < nbCols; c++) {
      const x = xCol(c);
      const deg = (c % 7) + 1;
      const g = gamme[c % 7];
      const posDansAccord = actif.cols.indexOf(c);
      const estPrise = posDansAccord !== -1;

      if (estPrise) {
        fill(actif.fond);
        stroke(actif.couleur);
        strokeWeight(1.8);
        rect(x - 16, 92, 32, 120, 8);

        // Degré de l'accord en haut (1, 3/b3, 5/d5)
        noStroke();
        fill(actif.couleur);
        textAlign(CENTER, CENTER);
        textSize(16.5);
        text(rolesAccord[posDansAccord], x, yDegAccordHaut);
      }

      // Degré de la gamme
      noStroke();
      textAlign(CENTER, CENTER);
      fill(estPrise ? actif.couleur : 40);
      textSize(19);
      text(deg, x, yDegGamme);

      // Note (C, D, E, F, G, A, B, C, D, E, F)
      fill(estPrise ? 20 : '#64748b');
      textSize(19);
      text(g.lettre, x, yNoteGamme);
    }

    // Points de suspension "..." à la place de Sol (colonne 11)
    const xSuite = xCol(11);
    const suitePrise = actif.cols.includes(11);
    if (suitePrise) {
      fill(actif.fond);
      stroke(actif.couleur);
      strokeWeight(1.8);
      rect(xSuite - 16, 92, 32, 120, 8);
      noStroke();
      fill(actif.couleur);
      textAlign(CENTER, CENTER);
      textSize(16.5);
      text(rolesAccord[actif.cols.indexOf(11)], xSuite, yDegAccordHaut);
    }
    noStroke();
    textAlign(CENTER, CENTER);
    fill(suitePrise ? actif.couleur : '#64748b');
    textSize(19);
    text('...', xSuite, yDegGamme);
    text('...', xSuite, yNoteGamme);

    // Liste qui se constitue dessous, alignée sous l'espacement réel des colonnes
    for (let i = 0; i < nbRevelees; i++) {
      const a = construireDepuisDegre(i);
      const y = yListeStart + i * pasLigne;
      const estActif = i === indexActif;
      const roles = ['1', a.deg3, a.deg5];
      const notes = [a.n1, a.n3, a.n5];

      fill(estActif ? a.fond : '#ffffff');
      stroke(estActif ? a.couleur : '#e2e8f0');
      strokeWeight(estActif ? 2 : 1.1);
      rect(tabX, y - 18, tabW, 36, 8);

      // Chiffre romain à gauche (I, ii, iii…)
      noStroke();
      fill(a.couleur);
      textAlign(LEFT, CENTER);
      textSize(16);
      text(a.romain, tabX + 14, y);

      // Les 3 colonnes de l'accord alignées verticalement sous la gamme
      a.cols.forEach((col, k) => {
        if (col > 11) return;
        const x = xCol(col);
        fill(a.couleur);
        textAlign(CENTER, CENTER);
        textSize(14.5);
        text(col === 11 ? `${roles[k]}·...` : `${roles[k]}·${notes[k].lettre}`, x, y);
      });

      // Chiffrage + nature à droite
      fill(a.couleur);
      textAlign(RIGHT, CENTER);
      textSize(15);
      text(`${a.n1.lettre}${a.suffixe} (${a.nature})`, tabX + tabW - 14, y);
    }

    // Barre d'info + boutons en bas (alignée sur la largeur du tableau)
    fill('#f1f5f9');
    stroke('#94a3b8');
    strokeWeight(1.4);
    rect(tabX, 574, tabW, 70, 12);

    noStroke();
    textAlign(LEFT, CENTER);
    fill(actif.couleur);
    textSize(20);
    text(
      `${actif.romain}  ·  ${actif.n1.nom} ${actif.nature} (${actif.n1.lettre}${actif.suffixe})`,
      tabX + 18,
      598
    );
    fill(40);
    textSize(15);
    text(
      `Degrés : 1 – ${actif.deg3} – ${actif.deg5}   |   Notes : ${actif.n1.lettre} – ${actif.n3.lettre} – ${actif.n5.lettre}`,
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
    text('À retenir : quelle que soit la tonalité, la nature et la position des accords sont immuables.', 525, 680);
    fill(orange);
    textSize(14.5);
    text('I (M) · ii (m) · iii (m) · IV (M) · V (M) · vi (m) · vii° (dim) — aucune triade augmentée.', 525, 708);
  }

  function click(x, y) {
    for (let i = 0; i < nbRevelees; i++) {
      const yy = yListeStart + i * pasLigne;
      if (x >= tabX && x <= tabX + tabW && y >= yy - 18 && y <= yy + 18) {
        modeLibre = true;
        indexActif = i;
        jouerAccord(construireDepuisDegre(i));
        return true;
      }
    }
    for (let c = 0; c < nbCols; c++) {
      const xc = xCol(c);
      if (x >= xc - 15 && x <= xc + 15 && y >= 92 && y <= 212) {
        modeLibre = true;
        nbRevelees = 7;
        indexActif = c % 7;
        jouerAccord(construireDepuisDegre(indexActif));
        return true;
      }
    }
    if (dans(x, y, zEcouter)) {
      modeLibre = true;
      jouerAccord(construireDepuisDegre(indexActif));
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
      const xc = xCol(c);
      if (x >= xc - 15 && x <= xc + 15 && y >= 92 && y <= 212) return true;
    }
    return dans(x, y, zEcouter) || dans(x, y, zRevoir);
  }

  return { reset, draw, click, isHover };
})();
