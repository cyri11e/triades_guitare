const Fiche09 = (() => {
  const { bleu, rouge, violet, jouerNote } = GuitareApp;
  const orange = '#d97706';
  const vert = '#16a34a';

  // Du haut (corde 1, e aigu) au bas (corde 6, E grave), comme une tablature
  const cordes = [
    { label: 'e', nom: 'Mi', st: 28, freq: 329.63 },
    { label: 'B', nom: 'Si', st: 23, freq: 246.94 },
    { label: 'G', nom: 'Sol', st: 19, freq: 196.00 },
    { label: 'D', nom: 'Ré', st: 14, freq: 146.83 },
    { label: 'A', nom: 'La', st: 9, freq: 110.00 },
    { label: 'E', nom: 'Mi', st: 4, freq: 82.41 }
  ];

  const fondamentales = [
    { nom: 'Do', lettre: 'C', st: 0, n3: { maj: 'E', min: 'Eb', dim: 'Eb' }, n5: { maj: 'G', min: 'G', dim: 'Gb' } },
    { nom: 'Ré', lettre: 'D', st: 2, n3: { maj: 'F#', min: 'F', dim: 'F' }, n5: { maj: 'A', min: 'A', dim: 'Ab' } },
    { nom: 'Mi', lettre: 'E', st: 4, n3: { maj: 'G#', min: 'G', dim: 'G' }, n5: { maj: 'B', min: 'B', dim: 'Bb' } },
    { nom: 'Fa', lettre: 'F', st: 5, n3: { maj: 'A', min: 'Ab', dim: 'Ab' }, n5: { maj: 'C', min: 'C', dim: 'Cb' } },
    { nom: 'Sol', lettre: 'G', st: 7, n3: { maj: 'B', min: 'Bb', dim: 'Bb' }, n5: { maj: 'D', min: 'D', dim: 'Db' } },
    { nom: 'La', lettre: 'A', st: 9, n3: { maj: 'C#', min: 'C', dim: 'C' }, n5: { maj: 'E', min: 'E', dim: 'Eb' } }
  ];

  // Les 4 groupes de 3 cordes voisines en 1er renversement (du grave à l'aigu : 3, 5, 1)
  const groupes = [
    { id: 0, titre: 'Cordes E – A – D', cordesIdx: [5, 4, 3], avecGB: false },
    { id: 1, titre: 'Cordes A – D – G', cordesIdx: [4, 3, 2], avecGB: false },
    { id: 2, titre: 'Cordes D – G – B', cordesIdx: [3, 2, 1], avecGB: true },
    { id: 3, titre: 'Cordes G – B – e', cordesIdx: [2, 1, 0], avecGB: true }
  ];

  const natures = [
    { id: 'maj', label: 'Majeur (3 – 5 – 1)', suffixe: '', col: rouge, fond: '#fee2e2', role3: '3', role5: '5', dec3: 0, dec5: 0 },
    { id: 'min', label: 'mineur (b3 – 5 – 1)', suffixe: 'm', col: bleu, fond: '#dbeafe', role3: 'b3', role5: '5', dec3: -1, dec5: 0 },
    { id: 'dim', label: 'diminué (b3 – d5 – 1)', suffixe: 'dim', col: violet, fond: '#ede9fe', role3: 'b3', role5: 'd5', dec3: -1, dec5: -1 }
  ];

  let idxFond = 0; // Do (C) par défaut
  let groupeActif = 0;
  let natureActive = 'maj';
  let phase = 'positions'; // 'positions' -> 'transformation' -> 'libre'
  let etape = 0;
  let dernierChangement = 0;

  function calculerPosition(iFond, iGroupe, idNature) {
    const f = fondamentales[iFond];
    const g = groupes[iGroupe];
    const nat = natures.find(n => n.id === idNature) || natures[0];
    const [c3, c5, c1] = g.cordesIdx;

    // Tierce majeure (3 = fondamentale + 4 demi-tons) sur la corde la plus grave du groupe (c3)
    let fret3Maj = (f.st + 4 - cordes[c3].st) % 12;
    if (fret3Maj < 0) fret3Maj += 12;
    if (fret3Maj < 2) fret3Maj += 12;

    // De c3 (3 = +4 dt) vers c5 (5 = +7 dt, soit +3 dt au-dessus de 3) :
    // en quartes (5 dt) c'est -2 cases ; entre G et B (4 dt) c'est -1 case
    const pasC3C5 = c3 === 2 && c5 === 1 ? -1 : -2;
    let fret5Maj = fret3Maj + pasC3C5;

    // De c5 (5 = +7 dt) vers c1 (1 = +12 dt, soit +5 dt = quarte juste au-dessus de 5) :
    // en quartes (5 dt) c'est 0 case ; entre G et B (4 dt) c'est +1 case
    const pasC5C1 = c5 === 2 && c1 === 1 ? 1 : 0;
    let fret1 = fret5Maj + pasC5C1;

    // Assure que même en diminué (-1 case sur 3 et 5), aucune case ne passe sous 0
    while (fret3Maj - 1 < 0 || fret5Maj - 1 < 0 || fret1 < 0) {
      fret3Maj += 12;
      fret5Maj += 12;
      fret1 += 12;
    }

    const fret3 = fret3Maj + nat.dec3;
    const fret5 = fret5Maj + nat.dec5;

    return {
      groupe: g,
      nat,
      notes: [
        { role: nat.role3, lettre: f.n3[idNature], corde: c3, fret: fret3, fretMaj: fret3Maj, bouge: nat.dec3 !== 0, col: nat.dec3 !== 0 ? (idNature === 'dim' ? violet : bleu) : vert },
        { role: nat.role5, lettre: f.n5[idNature], corde: c5, fret: fret5, fretMaj: fret5Maj, bouge: nat.dec5 !== 0, col: nat.dec5 !== 0 ? violet : bleu },
        { role: '1', lettre: f.lettre, corde: c1, fret: fret1, fretMaj: fret1, bouge: false, col: rouge }
      ]
    };
  }

  function freqCase(idxCorde, fret) {
    return cordes[idxCorde].freq * Math.pow(2, fret / 12);
  }

  function jouerPosition(pos) {
    pos.notes.forEach((n, k) => {
      setTimeout(() => jouerNote(freqCase(n.corde, n.fret)), k * 140);
    });
    setTimeout(() => {
      pos.notes.forEach(n => jouerNote(freqCase(n.corde, n.fret)));
    }, 520);
  }

  function reset() {
    phase = 'positions';
    etape = 0;
    groupeActif = 0;
    natureActive = 'maj';
    dernierChangement = millis();
    jouerPosition(calculerPosition(idxFond, 0, 'maj'));
  }

  function lancerAnimTransformation() {
    phase = 'transformation';
    etape = 0;
    natureActive = 'maj';
    dernierChangement = millis();
    jouerPosition(calculerPosition(idxFond, groupeActif, 'maj'));
  }

  // Manche 6 cordes (cases 0 à 15)
  const xSillet = 144;
  const largCase = 53;
  const nbFrets = 15;
  const xFin = xSillet + nbFrets * largCase;
  const yTop = 186;
  const espCorde = 41;
  const yCorde = i => yTop + i * espCorde;
  const xFret = f => (f === 0 ? xSillet - 21 : xSillet + (f - 0.5) * largCase);

  const zBoutonNature = i => ({ x: 244 + i * 196, y: 112, w: 184, h: 32 });
  const zCarteGroupe = i => ({ x: 96 + i * 218, y: 446, w: 204, h: 72 });
  const zBoutonFond = i => ({ x: 214 + i * 76, y: 536, w: 70, h: 34 });
  const btnAnimTransfo = { x: 676, y: 536, w: 146, h: 34 };
  const btnEcouter = { x: 828, y: 536, w: 94, h: 34 };
  const btnRevoir = { x: 928, y: 536, w: 66, h: 34 };

  function dans(x, y, z) {
    return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
  }

  function dessinerManche6() {
    const h = 5 * espCorde;
    noStroke();
    fill('#d7b17a');
    rect(xSillet, yTop - 16, nbFrets * largCase, h + 32, 8);
    fill('#c69d64');
    rect(xSillet - 38, yTop - 16, 38, h + 32, 8, 0, 0, 8);

    fill('#b68c52');
    [3, 5, 7, 9, 15].forEach(f => circle(xFret(f), yTop + h / 2, 12));
    circle(xFret(12), yTop + h / 2 - 35, 11);
    circle(xFret(12), yTop + h / 2 + 35, 11);

    stroke(120);
    strokeWeight(2);
    for (let f = 1; f <= nbFrets; f++) {
      const xf = xSillet + f * largCase;
      line(xf, yTop - 16, xf, yTop + h + 16);
    }

    stroke(35);
    strokeWeight(6);
    line(xSillet, yTop - 16, xSillet, yTop + h + 16);

    for (let i = 0; i < 6; i++) {
      stroke(70);
      strokeWeight(1.4 + i * 0.45);
      line(xSillet - 38, yCorde(i), xFin, yCorde(i));
    }

    noStroke();
    fill(71, 85, 105);
    textAlign(CENTER, BASELINE);
    textSize(11.5);
    for (let f = 0; f <= nbFrets; f++) {
      text(f, xFret(f), yTop + h + 33);
    }

    textAlign(RIGHT, CENTER);
    textSize(13);
    for (let i = 0; i < 6; i++) {
      fill(40);
      text(cordes[i].label, xSillet - 46, yCorde(i));
    }
  }

  function draw() {
    background(248);
    const maintenant = millis();

    if (phase === 'positions') {
      if (maintenant - dernierChangement >= 1050) {
        if (etape < 3) {
          etape++;
          groupeActif = etape;
          dernierChangement = maintenant;
          jouerPosition(calculerPosition(idxFond, groupeActif, 'maj'));
        } else {
          phase = 'transformation';
          etape = 0;
          natureActive = 'maj';
          dernierChangement = maintenant;
        }
      }
    } else if (phase === 'transformation') {
      const ordre = ['maj', 'min', 'dim'];
      if (maintenant - dernierChangement >= 1450) {
        if (etape < ordre.length - 1) {
          etape++;
          natureActive = ordre[etape];
          dernierChangement = maintenant;
          jouerPosition(calculerPosition(idxFond, groupeActif, natureActive));
        } else {
          phase = 'libre';
        }
      }
    }

    const f = fondamentales[idxFond];
    const natAct = natures.find(n => n.id === natureActive) || natures[0];
    const nbVisibles = phase === 'positions' ? etape + 1 : 4;

    // Titre
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(24);
    text('LA TRIADE EN 1ER RENVERSEMENT (3 – 5 – 1)', 525, 34);

    // Définition
    fill(51, 65, 85);
    textSize(13.5);
    text('La note de départ (la plus grave) est la tierce (3 ou b3), suivie de la quinte (5 ou d5) puis de la fondamentale (1).', 525, 62);
    text('Avec 1–3–5 (fiche 8) et 5–1–3 (fiche 7), tu as maintenant les 3 renversements sur tout le manche.', 525, 84);

    // Sélecteur des 3 natures
    natures.forEach((nat, i) => {
      const z = zBoutonNature(i);
      const actif = nat.id === natureActive;
      fill(actif ? nat.fond : '#ffffff');
      stroke(actif ? nat.col : '#cbd5e1');
      strokeWeight(actif ? 2.4 : 1.2);
      rect(z.x, z.y, z.w, z.h, 16);
      noStroke();
      fill(actif ? nat.col : 40);
      textAlign(CENTER, CENTER);
      textSize(12.5);
      text(nat.label, z.x + z.w / 2, z.y + z.h / 2 + 0.5);
    });

    dessinerManche6();

    for (let g = 0; g < nbVisibles; g++) {
      const pos = calculerPosition(idxFond, g, natureActive);
      const estActif = g === groupeActif;

      stroke(estActif ? natAct.col : '#94a3b8');
      strokeWeight(estActif ? 3.2 : 1.5);
      line(
        xFret(pos.notes[0].fret),
        yCorde(pos.notes[0].corde),
        xFret(pos.notes[1].fret),
        yCorde(pos.notes[1].corde)
      );
      line(
        xFret(pos.notes[1].fret),
        yCorde(pos.notes[1].corde),
        xFret(pos.notes[2].fret),
        yCorde(pos.notes[2].corde)
      );

      if (estActif) {
        pos.notes.forEach(n => {
          if (n.bouge) {
            const xOld = xFret(n.fretMaj);
            const xNew = xFret(n.fret);
            const y = yCorde(n.corde);
            noFill();
            stroke('#94a3b8');
            strokeWeight(1.8);
            drawingContext.setLineDash([4, 3]);
            circle(xOld, y, 25);
            drawingContext.setLineDash([]);

            stroke(n.col);
            strokeWeight(2.4);
            line(xOld - 11, y, xNew + 14, y);
            noStroke();
            fill(n.col);
            textAlign(CENTER, BASELINE);
            textSize(10.5);
            text('-1 case', (xOld + xNew) / 2, y - 16);
          }
        });
      }

      pos.notes.forEach(n => {
        const x = xFret(n.fret);
        const y = yCorde(n.corde);
        noStroke();
        fill(estActif ? n.col : '#64748b');
        circle(x, y, estActif ? 28 : 20);
        fill('#ffffff');
        textAlign(CENTER, CENTER);
        textSize(estActif ? 12 : 9.5);
        text(n.role, x, y + 0.5);
      });
    }

    // 4 cartes des 4 groupes de 3 cordes voisines
    for (let g = 0; g < 4; g++) {
      const z = zCarteGroupe(g);
      const pos = calculerPosition(idxFond, g, natureActive);
      const estActif = g === groupeActif;
      fill(estActif ? natAct.fond : '#ffffff');
      stroke(estActif ? natAct.col : '#cbd5e1');
      strokeWeight(estActif ? 2.4 : 1.2);
      rect(z.x, z.y, z.w, z.h, 10);

      noStroke();
      textAlign(CENTER, CENTER);
      fill(estActif ? natAct.col : 30);
      textSize(13.5);
      text(`${g + 1}. ${pos.groupe.titre}`, z.x + z.w / 2, z.y + 19);

      fill(51, 65, 85);
      textSize(12);
      const casesTxt = pos.notes.map(n => `${n.role}:${n.fret}`).join('  ·  ');
      text(casesTxt, z.x + z.w / 2, z.y + 41);

      fill(pos.groupe.avecGB ? orange : '#15803d');
      textSize(11);
      text(pos.groupe.avecGB ? 'décalage corde B (+1)' : 'sans corde B', z.x + z.w / 2, z.y + 60);
    }

    // Choix de la fondamentale + boutons d'action
    noStroke();
    fill(30);
    textAlign(RIGHT, CENTER);
    textSize(13);
    text('Fondamentale :', 206, 553);

    fondamentales.forEach((item, i) => {
      const z = zBoutonFond(i);
      const actif = i === idxFond;
      fill(actif ? natAct.col : '#ffffff');
      stroke(actif ? natAct.col : '#cbd5e1');
      strokeWeight(actif ? 2 : 1.2);
      rect(z.x, z.y, z.w, z.h, 8);
      noStroke();
      fill(actif ? '#ffffff' : 30);
      textAlign(CENTER, CENTER);
      textSize(13);
      text(`${item.lettre}${natAct.suffixe}`, z.x + z.w / 2, z.y + z.h / 2 + 0.5);
    });

    fill(bleu);
    noStroke();
    rect(btnAnimTransfo.x, btnAnimTransfo.y, btnAnimTransfo.w, btnAnimTransfo.h, 17);
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(12);
    text('▶ Maj → min → dim', btnAnimTransfo.x + btnAnimTransfo.w / 2, btnAnimTransfo.y + btnAnimTransfo.h / 2 + 0.5);

    fill(natAct.col);
    rect(btnEcouter.x, btnEcouter.y, btnEcouter.w, btnEcouter.h, 17);
    fill('#ffffff');
    textSize(12.5);
    text('▶ Écouter', btnEcouter.x + btnEcouter.w / 2, btnEcouter.y + btnEcouter.h / 2 + 0.5);

    fill('#e2e8f0');
    rect(btnRevoir.x, btnRevoir.y, btnRevoir.w, btnRevoir.h, 17);
    fill(30);
    textSize(12);
    text('↻ Tout', btnRevoir.x + btnRevoir.w / 2, btnRevoir.y + btnRevoir.h / 2 + 0.5);

    // Encadré À retenir
    fill('#f1f5f9');
    stroke('#94a3b8');
    strokeWeight(1.5);
    rect(96, 588, 898, 126, 12);

    noStroke();
    textAlign(CENTER, BASELINE);
    fill(natAct.col);
    textSize(16);
    text(
      `Accord actuel : ${f.lettre}${natAct.suffixe} (${f.n3[natureActive]} – ${f.n5[natureActive]} – ${f.lettre})`,
      525,
      620
    );
    fill(30);
    textSize(15);
    text('1er renversement : la tierce (3 ou b3) est la note la plus grave, puis 5 et 1 en haut.', 525, 654);
    fill(bleu);
    textSize(14.5);
    text('Les 3 positions du manche : 1–3–5 (fondamentale)  •  3–5–1 (1er renv.)  •  5–1–3 (2e renv.).', 525, 686);
  }

  function click(x, y) {
    for (let i = 0; i < natures.length; i++) {
      if (dans(x, y, zBoutonNature(i))) {
        phase = 'libre';
        natureActive = natures[i].id;
        jouerPosition(calculerPosition(idxFond, groupeActif, natureActive));
        return true;
      }
    }
    for (let g = 0; g < 4; g++) {
      if (dans(x, y, zCarteGroupe(g))) {
        phase = 'libre';
        groupeActif = g;
        jouerPosition(calculerPosition(idxFond, g, natureActive));
        return true;
      }
    }
    for (let i = 0; i < fondamentales.length; i++) {
      if (dans(x, y, zBoutonFond(i))) {
        phase = 'libre';
        idxFond = i;
        jouerPosition(calculerPosition(idxFond, groupeActif, natureActive));
        return true;
      }
    }
    if (dans(x, y, btnAnimTransfo)) {
      lancerAnimTransformation();
      return true;
    }
    if (dans(x, y, btnEcouter)) {
      phase = 'libre';
      jouerPosition(calculerPosition(idxFond, groupeActif, natureActive));
      return true;
    }
    if (dans(x, y, btnRevoir)) {
      reset();
      return true;
    }
    return false;
  }

  function isHover(x, y) {
    if (natures.some((_, i) => dans(x, y, zBoutonNature(i)))) return true;
    if (groupes.some((_, g) => dans(x, y, zCarteGroupe(g)))) return true;
    if (fondamentales.some((_, i) => dans(x, y, zBoutonFond(i)))) return true;
    return dans(x, y, btnAnimTransfo) || dans(x, y, btnEcouter) || dans(x, y, btnRevoir);
  }

  return { reset, draw, click, isHover };
})();
