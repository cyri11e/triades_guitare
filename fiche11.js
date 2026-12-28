const Fiche11 = (() => {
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

  // Degrés de la gamme majeure (1 à 7) : affichés sur le manche à la place des noms de notes
  const stGamme = [0, 2, 4, 5, 7, 9, 11];
  const degres = [
    { idx: 0, romain: 'I', label: 'I (1–3–5)', nature: 'maj', col: rouge, fond: '#fee2e2' },
    { idx: 1, romain: 'ii', label: 'ii (2–4–6)', nature: 'min', col: bleu, fond: '#dbeafe' },
    { idx: 2, romain: 'iii', label: 'iii (3–5–7)', nature: 'min', col: bleu, fond: '#dbeafe' },
    { idx: 3, romain: 'IV', label: 'IV (4–6–1)', nature: 'maj', col: rouge, fond: '#fee2e2' },
    { idx: 4, romain: 'V', label: 'V (5–7–2)', nature: 'maj', col: rouge, fond: '#fee2e2' },
    { idx: 5, romain: 'vi', label: 'vi (6–1–3)', nature: 'min', col: bleu, fond: '#dbeafe' },
    { idx: 6, romain: 'vii°', label: 'vii° (7–2–4)', nature: 'dim', col: violet, fond: '#ede9fe' }
  ];

  // Les 4 groupes de 3 cordes voisines (du grave à l'aigu)
  const groupes = [
    { id: 0, titre: 'E – A – D', cordesIdx: [5, 4, 3] },
    { id: 1, titre: 'A – D – G', cordesIdx: [4, 3, 2] },
    { id: 2, titre: 'D – G – B', cordesIdx: [3, 2, 1] },
    { id: 3, titre: 'G – B – e', cordesIdx: [2, 1, 0] }
  ];

  // Les 3 renversements possibles sur un même set de 3 cordes
  const renversements = [
    { id: 'fond', label: '1 – 3 – 5 (Fond.)', roles: ['1', '3', '5'] },
    { id: 'r1', label: '3 – 5 – 1 (1er renv.)', roles: ['3', '5', '1'] },
    { id: 'r2', label: '5 – 1 – 3 (2e renv.)', roles: ['5', '1', '3'] }
  ];

  // État interactif
  let idxDepart = 0;                  // Degré I par défaut
  let direction = null;               // null avant clic ; 1 = +quinte (= -quarte), -1 = -quinte (= +quarte)
  let groupeActif = 1;                // A - D - G par défaut
  let idxRenv = 2;                    // 2e renversement (5 - 1 - 3) par défaut
  let modeComparaison = 'economique'; // 'economique' (1 note fixe, 2 bougent) | 'translation' (glissement parallèle)
  let timers = [];

  function stopTimers() {
    timers.forEach(t => clearTimeout(t));
    timers = [];
  }

  function triadeDegres(idxDeg) {
    const d1 = idxDeg % 7;
    const d3 = (idxDeg + 2) % 7;
    const d5 = (idxDeg + 4) % 7;
    return [
      { role: '1', degIdx: d1, degNum: d1 + 1, st: stGamme[d1] },
      { role: '3', degIdx: d3, degNum: d3 + 1, st: stGamme[d3] },
      { role: '5', degIdx: d5, degNum: d5 + 1, st: stGamme[d5] }
    ];
  }

  function calculerVoicing(idxDeg, iGroupe, iRenv, fretRef) {
    const g = groupes[iGroupe];
    const renv = renversements[iRenv];
    const triade = triadeDegres(idxDeg);
    const parRole = {};
    triade.forEach(t => { parRole[t.role] = t; });

    return g.cordesIdx.map((cIdx, pos) => {
      const role = renv.roles[pos];
      const info = parRole[role];
      let f = (info.st - cordes[cIdx].st) % 12;
      if (f < 0) f += 12;
      let meilleur = f;
      let dist = Math.abs(f - fretRef);
      if (f + 12 <= 14 && Math.abs(f + 12 - fretRef) < dist) {
        meilleur = f + 12;
      }
      return {
        corde: cIdx,
        role,
        degIdx: info.degIdx,
        degNum: info.degNum,
        st: info.st,
        fret: meilleur
      };
    });
  }

  function idxCiblePour(dir) {
    // dir = 1 : +quinte (= -quarte) => +4 degrés diatoniques (ex: I -> V)
    // dir = -1 : -quinte (= +quarte) => +3 degrés diatoniques (ex: I -> IV)
    return (idxDepart + (dir === 1 ? 4 : 3)) % 7;
  }

  function calculerTransition() {
    const dDep = degres[idxDepart];
    const depart = calculerVoicing(idxDepart, groupeActif, idxRenv, 6);
    if (direction === null) {
      return { dDep, dCib: null, depart, economique: null, translation: null };
    }

    const idxCible = idxCiblePour(direction);
    const dCib = degres[idxCible];
    const fretMoyen = depart.reduce((s, n) => s + n.fret, 0) / 3;

    const triadeCible = triadeDegres(idxCible);
    const parDegCible = {};
    triadeCible.forEach(t => { parDegCible[t.degIdx] = t; });

    // Recette exacte sur le même set de cordes (1 note commune reste fixe, 2 notes bougent d'un degré) :
    // - +quinte (-quarte) : la quinte (5) reste fixe, fondamentale (1) et tierce (3) descendent d'une note dans la gamme
    // - -quinte (+quarte) : la fondamentale (1) reste fixe, tierce (3) et quinte (5) montent d'une note dans la gamme
    const economique = depart.map(n => {
      if (parDegCible[n.degIdx]) {
        return {
          corde: n.corde,
          fret: n.fret,
          degIdx: n.degIdx,
          degNum: n.degNum,
          roleDepart: n.role,
          roleCible: parDegCible[n.degIdx].role,
          commune: true,
          delta: 0
        };
      }
      const nouveauDegIdx = direction === 1 ? (n.degIdx + 6) % 7 : (n.degIdx + 1) % 7;
      const infoCib = parDegCible[nouveauDegIdx];
      let delta = (infoCib.st - n.st) % 12;
      if (delta > 6) delta -= 12;
      if (delta < -6) delta += 12;
      return {
        corde: n.corde,
        fret: n.fret + delta,
        degIdx: infoCib.degIdx,
        degNum: infoCib.degNum,
        roleDepart: n.role,
        roleCible: infoCib.role,
        commune: false,
        delta
      };
    });

    // Simple translation : même renversement déplacé en bloc
    const cibleRef = direction === 1 ? fretMoyen - 4.5 : fretMoyen + 4.5;
    const translation = calculerVoicing(idxCible, groupeActif, idxRenv, Math.max(1, Math.min(12, cibleRef))).map((n, k) => ({
      corde: n.corde,
      fret: n.fret,
      degIdx: n.degIdx,
      degNum: n.degNum,
      roleDepart: depart[k].role,
      roleCible: n.role,
      commune: false,
      delta: n.fret - depart[k].fret
    }));

    return { dDep, dCib, depart, economique, translation };
  }

  function freqCase(idxCorde, fret) {
    return cordes[idxCorde].freq * Math.pow(2, fret / 12);
  }

  function jouerAccord(notes, delaiMs) {
    const t = setTimeout(() => {
      notes.forEach(n => jouerNote(freqCase(n.corde, n.fret)));
    }, delaiMs);
    timers.push(t);
  }

  function jouerEtat() {
    stopTimers();
    const tr = calculerTransition();
    jouerAccord(tr.depart, 0);
    if (direction !== null) {
      const cible = modeComparaison === 'economique' ? tr.economique : tr.translation;
      jouerAccord(cible, 650);
    }
  }

  function reset() {
    stopTimers();
    idxDepart = 0;
    direction = null;
    groupeActif = 1;
    idxRenv = 2;
    modeComparaison = 'economique';
    jouerEtat();
  }

  // Géométrie du manche (cases 0 à 14)
  const xSillet = 138;
  const largCase = 58;
  const nbFrets = 14;
  const xFin = xSillet + nbFrets * largCase;
  const yTop = 216;
  const espCorde = 37;
  const yCorde = i => yTop + i * espCorde;
  const xFret = f => (f === 0 ? xSillet - 22 : xSillet + (f - 0.5) * largCase);

  // Zones cliquables : gros boutons Monter / Descendre avec accords de départ et d'arrivée en grand
  const zDegre = i => ({ x: 96 + i * 124, y: 92, w: 116, h: 32 });
  const zDir = i => ({ x: 96 + i * 282, y: 132, w: 270, h: 56 });
  const zMode = i => ({ x: 662 + i * 146, y: 140, w: 138, h: 40 });
  const zGroupe = i => ({ x: 96 + i * 118, y: 462, w: 110, h: 32 });
  const zRenv = i => ({ x: 582 + i * 136, y: 462, w: 128, h: 32 });
  const btnEcouter = { x: 420, y: 506, w: 210, h: 34 };

  function dans(x, y, z) {
    return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
  }

  function dessinerManche() {
    const h = 5 * espCorde;
    noStroke();
    fill('#d7b17a');
    rect(xSillet, yTop - 14, nbFrets * largCase, h + 28, 8);
    fill('#c69d64');
    rect(xSillet - 40, yTop - 14, 40, h + 28, 8, 0, 0, 8);

    fill('#b68c52');
    [3, 5, 7, 9].forEach(f => circle(xFret(f), yTop + h / 2, 12));
    circle(xFret(12), yTop + h / 2 - 31, 11);
    circle(xFret(12), yTop + h / 2 + 31, 11);

    stroke(120);
    strokeWeight(2);
    for (let f = 1; f <= nbFrets; f++) {
      const xf = xSillet + f * largCase;
      line(xf, yTop - 14, xf, yTop + h + 14);
    }

    stroke(35);
    strokeWeight(6);
    line(xSillet, yTop - 14, xSillet, yTop + h + 14);

    const setActif = groupes[groupeActif].cordesIdx;
    for (let i = 0; i < 6; i++) {
      const active = setActif.includes(i);
      stroke(active ? 30 : 120);
      strokeWeight((active ? 1.8 : 1.1) + i * 0.42);
      line(xSillet - 40, yCorde(i), xFin, yCorde(i));
    }

    noStroke();
    fill(71, 85, 105);
    textAlign(CENTER, BASELINE);
    textSize(11.5);
    for (let f = 0; f <= nbFrets; f++) {
      text(f, xFret(f), yTop + h + 30);
    }

    textAlign(RIGHT, CENTER);
    textSize(13);
    for (let i = 0; i < 6; i++) {
      fill(setActif.includes(i) ? 20 : 120);
      text(cordes[i].label, xSillet - 48, yCorde(i));
    }
  }

  function draw() {
    background(248);
    const tr = calculerTransition();

    // En-tête
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(21.5);
    text('TRIADES EN CONTEXTE : PASSAGE DE QUINTE / QUARTE EN DEGRÉS', 525, 32);

    fill(51, 65, 85);
    textSize(12.8);
    text('Choisis une triade de départ, puis clique sur un des deux grands boutons pour révéler la nouvelle triade.', 525, 56);

    if (direction === null) {
      fill(tr.dDep.col);
      textSize(12.8);
      text(`Triade de départ affichée : ${tr.dDep.label} — en attente d’un clic`, 525, 78);
    } else {
      fill(vert);
      textSize(12.8);
      const libDir = direction === 1 ? '+quinte (= −quarte)' : '−quinte (= +quarte)';
      text(`${tr.dDep.label}   ${libDir}   →   ${tr.dCib.label}`, 525, 78);
    }

    // Ligne 1 : choix de n'importe quel degré de la gamme (I à vii°)
    degres.forEach((d, i) => {
      const z = zDegre(i);
      const actif = i === idxDepart;
      fill(actif ? d.col : '#ffffff');
      stroke(actif ? d.col : '#cbd5e1');
      strokeWeight(actif ? 2.2 : 1.2);
      rect(z.x, z.y, z.w, z.h, 8);
      noStroke();
      fill(actif ? '#ffffff' : 30);
      textAlign(CENTER, CENTER);
      textSize(11.5);
      text(d.label, z.x + z.w / 2, z.y + z.h / 2 + 0.5);
    });

    // Ligne 2 : gros boutons [ I  +quinte  V ] et [ I  −quinte  IV ] avec les accords bien gros
    const dMonte = degres[idxCiblePour(1)];
    const dDesc = degres[idxCiblePour(-1)];
    const boutonsDir = [
      { dir: 1, dep: tr.dDep.romain, op: '+quinte', arr: dMonte.romain, sub: '(= −quarte)' },
      { dir: -1, dep: tr.dDep.romain, op: '−quinte', arr: dDesc.romain, sub: '(= +quarte)' }
    ];
    boutonsDir.forEach((b, i) => {
      const z = zDir(i);
      const actif = direction === b.dir;
      fill(actif ? '#dbeafe' : '#ffffff');
      stroke(actif ? bleu : '#94a3b8');
      strokeWeight(actif ? 2.8 : 1.6);
      rect(z.x, z.y, z.w, z.h, 12);

      const cy = z.y + z.h / 2 - 4;
      noStroke();
      textAlign(CENTER, CENTER);

      // Accord de départ en très gros
      fill(tr.dDep.col);
      textStyle(BOLD);
      textSize(24);
      text(b.dep, z.x + 48, cy);

      // Intervalle au centre
      fill(actif ? bleu : 51);
      textStyle(NORMAL);
      textSize(14);
      text(b.op, z.x + z.w / 2, cy - 1);
      fill(100, 116, 139);
      textSize(10.2);
      text(b.sub, z.x + z.w / 2, cy + 16);

      // Accord d'arrivée en très gros
      fill(b.dir === 1 ? dMonte.col : dDesc.col);
      textStyle(BOLD);
      textSize(24);
      text(b.arr, z.x + z.w - 48, cy);
      textStyle(NORMAL);
    });

    const modeItems = [
      { id: 'economique', lbl: '2 notes changent', col: vert, fond: '#dcfce7' },
      { id: 'translation', lbl: 'Translation', col: orange, fond: '#ffedd5' }
    ];
    modeItems.forEach((m, i) => {
      const z = zMode(i);
      const actif = modeComparaison === m.id;
      fill(actif ? m.fond : '#ffffff');
      stroke(actif ? m.col : '#cbd5e1');
      strokeWeight(actif ? 2.2 : 1.2);
      rect(z.x, z.y, z.w, z.h, 16);
      noStroke();
      fill(actif ? m.col : 40);
      textAlign(CENTER, CENTER);
      textSize(11.5);
      text(m.lbl, z.x + z.w / 2, z.y + z.h / 2 + 0.5);
    });

    dessinerManche();

    if (direction === null) {
      // Avant le clic : seule la triade de départ est affichée (en degrés de la gamme)
      tr.depart.forEach(nd => {
        const y = yCorde(nd.corde);
        const x = xFret(nd.fret);
        noStroke();
        fill(nd.role === '1' ? rouge : bleu);
        circle(x, y, 31);
        fill('#ffffff');
        textAlign(CENTER, CENTER);
        textSize(13.5);
        text(String(nd.degNum), x, y - 2.5);
        textSize(8.8);
        text(nd.role === '1' ? 'fond.' : nd.role === '3' ? 'tierce' : 'quinte', x, y + 8.5);
      });
    } else {
      const cible = modeComparaison === 'economique' ? tr.economique : tr.translation;
      cible.forEach((nc, k) => {
        const nd = tr.depart[k];
        const y = yCorde(nc.corde);
        const xOld = xFret(nd.fret);
        const xNew = xFret(nc.fret);

        if (nc.commune) {
          noStroke();
          fill(vert);
          circle(xNew, y, 31);
          fill('#ffffff');
          textAlign(CENTER, CENTER);
          textSize(13.5);
          text(String(nc.degNum), xNew, y - 2.5);
          textSize(8.8);
          text('fixe', xNew, y + 8.5);
        } else {
          // Ancienne position conservée en pointillé pour montrer les degrés qui ont bougé
          noFill();
          stroke('#475569');
          strokeWeight(2);
          drawingContext.setLineDash([4, 3]);
          circle(xOld, y, 28);
          drawingContext.setLineDash([]);
          noStroke();
          fill('#334155');
          textAlign(CENTER, CENTER);
          textSize(12);
          text(String(nd.degNum), xOld, y + 0.5);

          // Flèche entre l'ancienne position en pointillé et la nouvelle
          const colFleche = modeComparaison === 'economique' ? rouge : orange;
          stroke(colFleche);
          strokeWeight(2.4);
          if (Math.abs(xNew - xOld) > 24) {
            const dirX = xNew > xOld ? 1 : -1;
            line(xOld + dirX * 14, y, xNew - dirX * 15, y);
          }

          // Nouvelle position (en degré de la gamme)
          noStroke();
          fill(colFleche);
          circle(xNew, y, 31);
          fill('#ffffff');
          textAlign(CENTER, CENTER);
          textSize(13.5);
          text(String(nc.degNum), xNew, y - 2.5);
          textSize(8.8);
          const signe = nc.delta > 0 ? `+${nc.delta}` : `${nc.delta}`;
          text(`${signe} c.`, xNew, y + 8.5);
        }
      });
    }

    // Sélecteurs de set de 3 cordes et de renversement de départ
    noStroke();
    fill(51, 65, 85);
    textAlign(LEFT, BASELINE);
    textSize(11.5);
    text('Set de 3 cordes :', 96, 456);
    text('Position de départ :', 582, 456);

    groupes.forEach((g, i) => {
      const z = zGroupe(i);
      const actif = i === groupeActif;
      fill(actif ? '#1e293b' : '#ffffff');
      stroke(actif ? '#1e293b' : '#cbd5e1');
      strokeWeight(1.4);
      rect(z.x, z.y, z.w, z.h, 8);
      noStroke();
      fill(actif ? '#ffffff' : 30);
      textAlign(CENTER, CENTER);
      textSize(11.5);
      text(g.titre, z.x + z.w / 2, z.y + z.h / 2 + 0.5);
    });

    renversements.forEach((r, i) => {
      const z = zRenv(i);
      const actif = i === idxRenv;
      fill(actif ? '#1e293b' : '#ffffff');
      stroke(actif ? '#1e293b' : '#cbd5e1');
      strokeWeight(1.4);
      rect(z.x, z.y, z.w, z.h, 8);
      noStroke();
      fill(actif ? '#ffffff' : 30);
      textAlign(CENTER, CENTER);
      textSize(11);
      text(r.label, z.x + z.w / 2, z.y + z.h / 2 + 0.5);
    });

    // Bouton d'écoute
    fill(direction === null ? tr.dDep.col : tr.dCib.col);
    noStroke();
    rect(btnEcouter.x, btnEcouter.y, btnEcouter.w, btnEcouter.h, 17);
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(12);
    const txtBtn =
      direction === null
        ? `▶ Écouter ${tr.dDep.romain}`
        : `▶ Écouter ${tr.dDep.romain} → ${tr.dCib.romain}`;
    text(txtBtn, btnEcouter.x + btnEcouter.w / 2, btnEcouter.y + btnEcouter.h / 2 + 0.5);

    // Encadré avec les deux recettes quinte / quarte
    fill('#f1f5f9');
    stroke('#94a3b8');
    strokeWeight(1.5);
    rect(96, 558, 898, 156, 12);

    noStroke();
    textAlign(CENTER, BASELINE);
    fill(rouge);
    textSize(13.6);
    text('Recette 1 — Monter d’une quinte (= descendre d’une quarte) : la quinte reste fixe, fondamentale et tierce descendent d’une note.', 545, 594);

    fill(bleu);
    textSize(13.6);
    text('Recette 2 — Descendre d’une quinte (= monter d’une quarte) : la fondamentale reste fixe, tierce et quinte montent d’une note.', 545, 628);

    fill(vert);
    textSize(13);
    if (direction === null) {
      text(`Clique sur [ ${tr.dDep.romain}  +quinte  ${dMonte.romain} ] ou [ ${tr.dDep.romain}  −quinte  ${dDesc.romain} ] pour voir les 2 degrés en pointillé.`, 545, 662);
    } else {
      const fixe = tr.economique.find(n => n.commune);
      const bougent = tr.economique.filter(n => !n.commune);
      const detail = bougent
        .map(nb => {
          const nd = tr.depart.find(n => n.role === nb.roleDepart);
          const signe = nb.delta > 0 ? `+${nb.delta}` : `${nb.delta}`;
          return `${nd.degNum} → ${nb.degNum} (${signe} c.)`;
        })
        .join(' et ');
      text(`Résultat sur ${tr.dDep.romain} → ${tr.dCib.romain} : le degré ${fixe.degNum} reste fixe ; les degrés en pointillé bougent : ${detail}.`, 545, 662);
    }

    fill(orange);
    textSize(12.2);
    text('En mode Translation, les 3 doigts glissent en bloc au lieu de garder le degré commun sous le doigt.', 545, 694);
  }

  function click(x, y) {
    for (let i = 0; i < degres.length; i++) {
      if (dans(x, y, zDegre(i))) {
        idxDepart = i;
        direction = null;
        jouerEtat();
        return true;
      }
    }
    for (let i = 0; i < 2; i++) {
      if (dans(x, y, zDir(i))) {
        direction = i === 0 ? 1 : -1;
        jouerEtat();
        return true;
      }
    }
    const idsMode = ['economique', 'translation'];
    for (let i = 0; i < 2; i++) {
      if (dans(x, y, zMode(i))) {
        modeComparaison = idsMode[i];
        jouerEtat();
        return true;
      }
    }
    for (let i = 0; i < groupes.length; i++) {
      if (dans(x, y, zGroupe(i))) {
        groupeActif = i;
        jouerEtat();
        return true;
      }
    }
    for (let i = 0; i < renversements.length; i++) {
      if (dans(x, y, zRenv(i))) {
        idxRenv = i;
        jouerEtat();
        return true;
      }
    }
    if (dans(x, y, btnEcouter)) {
      jouerEtat();
      return true;
    }
    return false;
  }

  function isHover(x, y) {
    if (degres.some((_, i) => dans(x, y, zDegre(i)))) return true;
    if ([0, 1].some(i => dans(x, y, zDir(i)) || dans(x, y, zMode(i)))) return true;
    if (groupes.some((_, i) => dans(x, y, zGroupe(i)))) return true;
    if (renversements.some((_, i) => dans(x, y, zRenv(i)))) return true;
    return dans(x, y, btnEcouter);
  }

  return { reset, draw, click, isHover };
})();
