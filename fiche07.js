const Fiche07 = (() => {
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

  // Fondamentales disponibles (toutes jouables sur les 4 groupes, même en diminué : -1 case sur 3 et -1 case sur 5)
  const fondamentales = [
    { nom: 'Do', lettre: 'C', st: 0, n3: { maj: 'E', min: 'Eb', dim: 'Eb' }, n5: { maj: 'G', min: 'G', dim: 'Gb' } },
    { nom: 'Ré', lettre: 'D', st: 2, n3: { maj: 'F#', min: 'F', dim: 'F' }, n5: { maj: 'A', min: 'A', dim: 'Ab' } },
    { nom: 'Mi', lettre: 'E', st: 4, n3: { maj: 'G#', min: 'G', dim: 'G' }, n5: { maj: 'B', min: 'B', dim: 'Bb' } },
    { nom: 'Fa', lettre: 'F', st: 5, n3: { maj: 'A', min: 'Ab', dim: 'Ab' }, n5: { maj: 'C', min: 'C', dim: 'Cb' } },
    { nom: 'Sol', lettre: 'G', st: 7, n3: { maj: 'B', min: 'Bb', dim: 'Bb' }, n5: { maj: 'D', min: 'D', dim: 'Db' } },
    { nom: 'La', lettre: 'A', st: 9, n3: { maj: 'C#', min: 'C', dim: 'C' }, n5: { maj: 'E', min: 'E', dim: 'Eb' } }
  ];

  // Les 4 groupes de 3 cordes voisines (du grave à l'aigu : 5, 1, 3)
  const groupes = [
    { id: 0, titre: 'Cordes E – A – D', cordesIdx: [5, 4, 3], avecGB: false },
    { id: 1, titre: 'Cordes A – D – G', cordesIdx: [4, 3, 2], avecGB: false },
    { id: 2, titre: 'Cordes D – G – B', cordesIdx: [3, 2, 1], avecGB: true },
    { id: 3, titre: 'Cordes G – B – e', cordesIdx: [2, 1, 0], avecGB: true }
  ];

  const natures = [
    { id: 'maj', label: 'Majeur (5 – 1 – 3)', suffixe: '', col: rouge, fond: '#fee2e2', role3: '3', role5: '5', dec3: 0, dec5: 0 },
    { id: 'min', label: 'mineur (5 – 1 – b3)', suffixe: 'm', col: bleu, fond: '#dbeafe', role3: 'b3', role5: '5', dec3: -1, dec5: 0 },
    { id: 'dim', label: 'diminué (d5 – 1 – b3)', suffixe: 'dim', col: violet, fond: '#ede9fe', role3: 'b3', role5: 'd5', dec3: -1, dec5: -1 }
  ];

  let idxFond = 0; // Do (C) par défaut
  let groupeActif = 0;
  let natureActive = 'maj'; // 'maj' | 'min' | 'dim'
  // phase : 'positions' (4 endroits en majeur) -> 'transformation' (maj -> min -> dim) -> 'libre'
  let phase = 'positions';
  let etape = 0;
  let dernierChangement = 0;

  function calculerPosition(iFond, iGroupe, idNature) {
    const f = fondamentales[iFond];
    const g = groupes[iGroupe];
    const nat = natures.find(n => n.id === idNature) || natures[0];
    const [c5, c1, c3] = g.cordesIdx;

    // On place le 1 (fondamentale) sur la corde du milieu, avec assez de marge à gauche pour b3 (-1) et d5 (-1)
    let fret1 = (f.st - cordes[c1].st) % 12;
    if (fret1 < 0) fret1 += 12;
    if (fret1 < 2) fret1 += 12;

    const dec5GB = c5 === 2 && c1 === 1 ? 1 : 0;
    const pasC1C3 = c1 === 2 && c3 === 1 ? 0 : -1;

    let fret5Maj = fret1 - dec5GB;
    let fret3Maj = fret1 + pasC1C3;

    // Si -1 case descend sous 0 (case à vide), on remonte d'une octave (+12)
    if (fret5Maj - 1 < 0 || fret3Maj - 1 < 0) {
      fret1 += 12;
      fret5Maj += 12;
      fret3Maj += 12;
    }

    const fret5 = fret5Maj + nat.dec5;
    const fret3 = fret3Maj + nat.dec3;

    return {
      groupe: g,
      nat,
      notes: [
        { role: nat.role5, lettre: f.n5[idNature], corde: c5, fret: fret5, fretMaj: fret5Maj, bouge: nat.dec5 !== 0, col: nat.dec5 !== 0 ? violet : bleu },
        { role: '1', lettre: f.lettre, corde: c1, fret: fret1, fretMaj: fret1, bouge: false, col: rouge },
        { role: nat.role3, lettre: f.n3[idNature], corde: c3, fret: fret3, fretMaj: fret3Maj, bouge: nat.dec3 !== 0, col: nat.dec3 !== 0 ? (idNature === 'dim' ? violet : bleu) : vert }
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

  // Géométrie du manche 6 cordes (cases 0 à 14 pour garder tous les renversements lisibles même après +12)
  const xSillet = 148;
  const largCase = 56;
  const nbFrets = 14;
  const xFin = xSillet + nbFrets * largCase;
  const yTop = 186;
  const espCorde = 41;
  const yCorde = i => yTop + i * espCorde;
  const xFret = f => (f === 0 ? xSillet - 22 : xSillet + (f - 0.5) * largCase);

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
    rect(xSillet - 40, yTop - 16, 40, h + 32, 8, 0, 0, 8);

    fill('#b68c52');
    [3, 5, 7, 9].forEach(f => circle(xFret(f), yTop + h / 2, 12));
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
      line(xSillet - 40, yCorde(i), xFin, yCorde(i));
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
      text(cordes[i].label, xSillet - 48, yCorde(i));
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
          // Enchaîne automatiquement sur la 2e animation : Majeur -> mineur (3 -> b3) -> diminué (5 -> d5)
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
    textSize(23.5);
    text('LA TRIADE LA PLUS SIMPLE À LA GUITARE (LE 2E RENVERSEMENT)', 525, 34);

    // Définition demandée
    fill(51, 65, 85);
    textSize(13.5);
    text('Quand un accord commence par sa fondamentale, on appelle ça la position fondamentale.', 525, 62);
    text('Si la note de départ (la plus grave) n’est pas la fondamentale, c’est un renversement.', 525, 84);

    // Sélecteur des 3 natures (animé pendant la phase 2 puis cliquable librement)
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

    // Affiche les 4 emplacements (en mettant en avant le groupe actif)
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

      // Sur le groupe actif, montre un fantôme de la position majeure + flèche "-1 case" quand 3 ou 5 recule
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
            circle(xOld, y, 26);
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
        circle(x, y, estActif ? 29 : 21);
        fill('#ffffff');
        textAlign(CENTER, CENTER);
        textSize(estActif ? 12.5 : 10);
        text(n.role, x, y + 0.5);
      });
    }

    // 4 cartes cliquables pour les 4 endroits possibles du même accord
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

    // Choix de l'accord + bouton dédié pour rejouer la transformation Maj -> min -> dim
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
      `Accord actuel : ${f.lettre}${natAct.suffixe} (${f.n5[natureActive]} – ${f.lettre} – ${f.n3[natureActive]})`,
      525,
      620
    );
    fill(bleu);
    textSize(15);
    text('Triade mineure (5 – 1 – b3) : on recule simplement la tierce (3 → b3) d’une case vers le grave.', 525, 654);
    fill(violet);
    textSize(15);
    text('Triade diminuée (d5 – 1 – b3) : en plus de b3, on recule aussi la quinte (5 → d5) d’une case vers le grave.', 525, 686);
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
