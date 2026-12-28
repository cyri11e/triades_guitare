const Fiche06 = (() => {
  const { bleu, rouge, violet, jouerNote } = GuitareApp;
  const orange = '#d97706';
  const vert = '#16a34a';

  // Du haut (corde 1, Mi aigu) au bas (corde 6, Mi grave) — comme sur une tablature
  const cordes = [
    { label: 'e', nom: 'Mi', st: 28, freq: 329.63 },
    { label: 'B', nom: 'Si', st: 23, freq: 246.94 },
    { label: 'G', nom: 'Sol', st: 19, freq: 196.00 },
    { label: 'D', nom: 'Ré', st: 14, freq: 146.83 },
    { label: 'A', nom: 'La', st: 9, freq: 110.00 },
    { label: 'E', nom: 'Mi', st: 4, freq: 82.41 }
  ];

  // Noms chromatiques (en bémols pour le cycle des quartes : E -> A -> D -> G -> C -> F -> Bb -> Eb -> Ab -> Db -> Gb -> B)
  const nomsChrom = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const nomNote = (idxCorde, fret) => nomsChrom[(cordes[idxCorde].st + fret) % 12];

  // Notes naturelles sur la corde de Mi grave (index 5, st = 4) entre les cases 0 et 8 (pour rester dans le manche même avec +1 case)
  const naturellesSurE = [
    { fret: 0, lettre: 'E' },
    { fret: 1, lettre: 'F' },
    { fret: 3, lettre: 'G' },
    { fret: 5, lettre: 'A' },
    { fret: 7, lettre: 'B' },
    { fret: 8, lettre: 'C' }
  ];

  // Ordre d'apparition des cordes à vide : du grave (index 5 = E) à l'aigu (index 0 = e)
  const ordreGraveAigu = [5, 4, 3, 2, 1, 0];

  // Intervalles entre une corde et la corde plus aiguë suivante (dans le sens grave -> aigu)
  const intervalles = [
    { de: 5, vers: 4, txt: '4P', except: false },
    { de: 4, vers: 3, txt: '4P', except: false },
    { de: 3, vers: 2, txt: '4P', except: false },
    { de: 2, vers: 1, txt: '3M (SAUF !)', except: true },
    { de: 1, vers: 0, txt: '4P', except: false }
  ];

  const decalageQuarte = (cordeGrave, cordeAigue) => (cordeGrave === 2 && cordeAigue === 1 ? 1 : 0);

  let phase = 'anim1'; // 'anim1' | 'anim2' | 'anim3' | 'libre'
  let etape = 0;
  let dernierChangement = 0;
  let modeMental = 1; // 1 = tout droit sur la même case (4 4 4 3 4), 2 = cycle de quartes pur (+1 case à partir de B)

  let pointsAnim2 = [];
  let pointsAnim3 = [];
  let fretDepartMental = 0;

  function genererPointsAnim2() {
    const autres = [5, 4, 3, 1].sort(() => Math.random() - 0.5).slice(0, 2);
    const choixCordes = [2, ...autres].sort(() => Math.random() - 0.5);
    return choixCordes.map(c => ({
      corde: c,
      fret: 2 + Math.floor(Math.random() * 7)
    }));
  }

  function genererPointsAnim3() {
    const autres = [4, 3, 2, 0].sort(() => Math.random() - 0.5).slice(0, 2);
    const choixCordes = [1, ...autres].sort(() => Math.random() - 0.5);
    return choixCordes.map(c => ({
      corde: c,
      fret: 2 + Math.floor(Math.random() * 7)
    }));
  }

  function tirerDepartMental() {
    const choix = naturellesSurE[Math.floor(Math.random() * naturellesSurE.length)];
    fretDepartMental = choix.fret;
  }

  function freqCase(idxCorde, fret) {
    return cordes[idxCorde].freq * Math.pow(2, fret / 12);
  }

  // Case jouée sur la corde idx (5 = E grave ... 0 = e aigu) selon le mode mental choisi
  function fretMontee(idx) {
    if (modeMental === 1) return fretDepartMental; // tout droit verticalement
    return fretDepartMental + (idx <= 1 ? 1 : 0); // cycle de quartes pur : +1 case sur B et e
  }

  function jouerEtapeCourante() {
    if (phase === 'anim1') {
      const idx = ordreGraveAigu[etape];
      jouerNote(cordes[idx].freq);
    } else if (phase === 'anim2') {
      const p = pointsAnim2[etape];
      if (!p) return;
      const cSuiv = p.corde - 1;
      const f4 = p.fret + decalageQuarte(p.corde, cSuiv);
      jouerNote(freqCase(p.corde, p.fret));
      setTimeout(() => jouerNote(freqCase(cSuiv, f4)), 220);
    } else if (phase === 'anim3') {
      const p = pointsAnim3[etape];
      if (!p) return;
      const cPrec = p.corde + 1;
      const f5 = p.fret - decalageQuarte(cPrec, p.corde);
      jouerNote(freqCase(p.corde, p.fret));
      setTimeout(() => jouerNote(freqCase(cPrec, f5)), 220);
    } else if (phase === 'libre') {
      const idx = ordreGraveAigu[etape];
      jouerNote(freqCase(idx, fretMontee(idx)));
    }
  }

  function lancerPhase(nouvellePhase) {
    phase = nouvellePhase;
    etape = 0;
    dernierChangement = millis();
    if (nouvellePhase === 'anim2') pointsAnim2 = genererPointsAnim2();
    if (nouvellePhase === 'anim3') pointsAnim3 = genererPointsAnim3();
    if (nouvellePhase === 'libre') tirerDepartMental();
    jouerEtapeCourante();
  }

  function reset() {
    modeMental = 1;
    lancerPhase('anim1');
  }

  function avancerAutomate(maintenant) {
    const duree = phase === 'anim1' ? 680 : phase === 'libre' ? 560 : 1050;
    const pauseFin = phase === 'libre' ? 9999999 : 850;
    const maxEtapes = phase === 'anim1' || phase === 'libre' ? 6 : 3;

    if (etape < maxEtapes - 1) {
      if (maintenant - dernierChangement >= duree) {
        etape++;
        dernierChangement = maintenant;
        jouerEtapeCourante();
      }
    } else if (maintenant - dernierChangement >= duree + pauseFin) {
      if (phase === 'anim1') lancerPhase('anim2');
      else if (phase === 'anim2') lancerPhase('anim3');
      else if (phase === 'anim3') lancerPhase('libre');
    }
  }

  // Géométrie du manche 6 cordes (cases 0 à 12)
  const xSillet = 166;
  const largCase = 61;
  const nbFrets = 12;
  const xFin = xSillet + nbFrets * largCase;
  const yTop = 148;
  const espCorde = 42;
  const yCorde = i => yTop + i * espCorde;
  const xFret = f => (f === 0 ? xSillet - 24 : xSillet + (f - 0.5) * largCase);

  const boutonsPhase = [
    { id: 'anim1', label: '1. Accordage', x: 96, y: 80, w: 156, h: 32 },
    { id: 'anim2', label: '2. Le 4 dessous', x: 262, y: 80, w: 168, h: 32 },
    { id: 'anim3', label: '3. Le 5 dessus', x: 440, y: 80, w: 168, h: 32 },
    { id: 'libre', label: '4. Vue mentale', x: 618, y: 80, w: 168, h: 32 }
  ];
  const btnRevoir = { x: 798, y: 80, w: 156, h: 32 };

  function dans(x, y, z) {
    return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
  }

  function dessinerPastilleSimple(x, y, col, txt, sub) {
    noStroke();
    fill(col);
    circle(x, y, 28);
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(12.5);
    text(txt, x, y + 0.5);
    if (sub) {
      fill(col);
      textSize(10.5);
      text(sub, x, y - 20);
    }
  }

  function dessinerManche6() {
    const h = 5 * espCorde;
    noStroke();
    fill('#d7b17a');
    rect(xSillet, yTop - 16, nbFrets * largCase, h + 32, 8);
    fill('#c69d64');
    rect(xSillet - 44, yTop - 16, 44, h + 32, 8, 0, 0, 8);

    fill('#b68c52');
    [3, 5, 7, 9].forEach(f => circle(xFret(f), yTop + h / 2, 13));
    circle(xFret(12), yTop + h / 2 - 36, 12);
    circle(xFret(12), yTop + h / 2 + 36, 12);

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
      line(xSillet - 44, yCorde(i), xFin, yCorde(i));
    }

    noStroke();
    fill(71, 85, 105);
    textAlign(CENTER, BASELINE);
    textSize(12);
    for (let f = 0; f <= nbFrets; f++) {
      text(f, xFret(f), yTop + h + 34);
    }

    textAlign(RIGHT, CENTER);
    textSize(12.5);
    for (let i = 0; i < 6; i++) {
      fill(71, 85, 105);
      text(`Corde ${i + 1}`, xSillet - 54, yCorde(i));
    }
  }

  function draw() {
    background(248);
    avancerAutomate(millis());

    // Titre
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(25);
    text('ACCORDAGE STANDARD & REPÈRES SUR LE MANCHE', 525, 34);
    fill(71, 85, 105);
    textSize(13.5);
    text('Accordage standard (E – A – D – G – B – e) et deux façons de visualiser la montée verticale.', 525, 60);

    // Boutons d'étapes
    boutonsPhase.forEach(b => {
      const actif = phase === b.id;
      fill(actif ? bleu : '#ffffff');
      stroke(actif ? bleu : '#cbd5e1');
      strokeWeight(actif ? 2 : 1.2);
      rect(b.x, b.y, b.w, b.h, 16);
      noStroke();
      fill(actif ? '#ffffff' : 30);
      textAlign(CENTER, CENTER);
      textSize(12.5);
      text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 0.5);
    });

    fill('#e2e8f0');
    noStroke();
    rect(btnRevoir.x, btnRevoir.y, btnRevoir.w, btnRevoir.h, 16);
    fill(30);
    textAlign(CENTER, CENTER);
    textSize(12.5);
    text('↻ Rejouer tout', btnRevoir.x + btnRevoir.w / 2, btnRevoir.y + btnRevoir.h / 2 + 0.5);

    dessinerManche6();

    // PHASE 1 : Apparition des notes à vide + intervalle avec la corde précédente
    if (phase === 'anim1') {
      const nb = etape + 1;
      for (let k = 0; k < nb; k++) {
        const idx = ordreGraveAigu[k];
        const c = cordes[idx];
        dessinerPastilleSimple(xFret(0), yCorde(idx), idx === 1 || idx === 2 ? orange : bleu, c.label);

        if (k >= 1) {
          const iv = intervalles[k - 1];
          const ym = (yCorde(iv.de) + yCorde(iv.vers)) / 2;
          stroke(iv.except ? rouge : vert);
          strokeWeight(2.4);
          line(xSillet + 18, yCorde(iv.de), xSillet + 18, yCorde(iv.vers));

          noStroke();
          fill(iv.except ? '#fee2e2' : '#dcfce7');
          rect(xSillet + 28, ym - 12, iv.except ? 104 : 44, 24, 6);
          fill(iv.except ? rouge : '#15803d');
          textAlign(CENTER, CENTER);
          textSize(12);
          text(iv.txt, xSillet + 28 + (iv.except ? 52 : 22), ym + 0.5);
        }
      }
    } else {
      // Cordes à vide toujours visibles (accordage standard inchangé)
      for (let i = 0; i < 6; i++) {
        dessinerPastilleSimple(xFret(0), yCorde(i), '#475569', cordes[i].label);
      }
    }

    // PHASE 2 : 3 points random + leur 4 sur la corde suivante (SAUF G-B)
    if (phase === 'anim2') {
      const nb = etape + 1;
      for (let k = 0; k < nb; k++) {
        const p = pointsAnim2[k];
        if (!p) continue;
        const cSuiv = p.corde - 1;
        const estGB = p.corde === 2 && cSuiv === 1;
        const f4 = p.fret + (estGB ? 1 : 0);

        stroke(estGB ? orange : vert);
        strokeWeight(2.6);
        line(xFret(p.fret), yCorde(p.corde), xFret(f4), yCorde(cSuiv));

        dessinerPastilleSimple(xFret(p.fret), yCorde(p.corde), rouge, '1');
        dessinerPastilleSimple(
          xFret(f4),
          yCorde(cSuiv),
          estGB ? orange : vert,
          '4',
          estGB ? 'SAUF G–B (+1)' : null
        );
      }
    }

    // PHASE 3 : 3 points random + leur 5 sur la corde précédente (SAUF G-B)
    if (phase === 'anim3') {
      const nb = etape + 1;
      for (let k = 0; k < nb; k++) {
        const p = pointsAnim3[k];
        if (!p) continue;
        const cPrec = p.corde + 1;
        const estGB = cPrec === 2 && p.corde === 1;
        const f5 = p.fret - (estGB ? 1 : 0);

        stroke(estGB ? orange : bleu);
        strokeWeight(2.6);
        line(xFret(p.fret), yCorde(p.corde), xFret(f5), yCorde(cPrec));

        dessinerPastilleSimple(xFret(p.fret), yCorde(p.corde), rouge, '1');
        dessinerPastilleSimple(
          xFret(f5),
          yCorde(cPrec),
          estGB ? orange : bleu,
          '5',
          estGB ? 'SAUF G–B (-1)' : null
        );
      }
    }

    // PHASE 4 : Vue mentale — montée depuis une note naturelle tirée au hasard sur la corde de Mi grave
    if (phase === 'libre') {
      const nb = etape + 1;

      // Traits reliant chaque corde à la suivante dans la montée
      for (let k = 0; k < nb - 1; k++) {
        const c1 = ordreGraveAigu[k];
        const c2 = ordreGraveAigu[k + 1];
        const f1 = fretMontee(c1);
        const f2 = fretMontee(c2);
        const estAccident = modeMental === 1 && c1 === 2 && c2 === 1;
        const estDecalage = modeMental === 2 && c1 === 2 && c2 === 1;
        stroke(estAccident ? rouge : estDecalage ? orange : bleu);
        strokeWeight(3);
        line(xFret(f1), yCorde(c1), xFret(f2), yCorde(c2));
      }

      // Pastilles des notes traversées en montant
      for (let k = 0; k < nb; k++) {
        const idx = ordreGraveAigu[k];
        const f = fretMontee(idx);
        const note = nomNote(idx, f);
        const estSautGB = idx === 1;
        const col = k === 0 ? rouge : estSautGB ? orange : modeMental === 1 ? bleu : vert;
        const sub =
          k === nb - 1 && estSautGB
            ? modeMental === 1
              ? '3M (accident)'
              : '4P (+1 case)'
            : null;
        dessinerPastilleSimple(xFret(f), yCorde(idx), col, note, sub);
      }
    }

    // Deux façons de visualiser mentalement (même accordage standard)
    const suiteActive = ordreGraveAigu.map(idx => nomNote(idx, fretMontee(idx))).join(' – ');
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(14);
    text(
      `Départ sur Mi grave : ${nomNote(5, fretDepartMental)} (case ${fretDepartMental})  →  montée : ${suiteActive}   (clique une carte pour comparer ou retirer au hasard)`,
      525,
      444
    );

    // Carte 1 : Tout droit sur la même case (4 4 4 3 4)
    fill(modeMental === 1 ? '#eff6ff' : '#ffffff');
    stroke(modeMental === 1 ? bleu : '#cbd5e1');
    strokeWeight(modeMental === 1 ? 2.4 : 1.2);
    rect(110, 458, 400, 74, 12);
    noStroke();
    textAlign(CENTER, CENTER);
    fill(bleu);
    textSize(15);
    text('1. Tout droit (même case) :  4  4  4  3  4', 310, 482);
    fill(40);
    textSize(13.5);
    text('On garde la colonne verticale avec l’accident 3M sur G–B', 310, 510);

    // Carte 2 : Cycle de quartes pur (+1 case à partir de B)
    fill(modeMental === 2 ? '#fef3c7' : '#ffffff');
    stroke(modeMental === 2 ? orange : '#cbd5e1');
    strokeWeight(modeMental === 2 ? 2.4 : 1.2);
    rect(540, 458, 400, 74, 12);
    noStroke();
    textAlign(CENTER, CENTER);
    fill(orange);
    textSize(15);
    text('2. Cycle de quartes pur :  4  4  4  4  4', 740, 482);
    fill(40);
    textSize(13.5);
    text('Décalage géométrique de +1 case dès B (ex. E A D G C F)', 740, 510);

    // Encadré À retenir
    fill('#f1f5f9');
    stroke('#94a3b8');
    strokeWeight(1.5);
    rect(110, 554, 830, 152, 12);

    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(16);
    text('À retenir', 525, 586);

    fill(rouge);
    textSize(17.5);
    text('La guitare est accordée en quartes, SAUF G–B (tierce majeure).', 525, 624);

    fill(20);
    textSize(16);
    text('Là où il y a un 1, il y a un 4 en dessous (corde suivante) et un 5 au-dessus (corde précédente), SAUF G–B.', 525, 660);

    fill(71, 85, 105);
    textSize(13.5);
    text('Entre G et B, le repère se décale d’une case vers les aigus en montant (et vers les graves en descendant).', 525, 688);
  }

  function click(x, y) {
    for (const b of boutonsPhase) {
      if (dans(x, y, b)) {
        lancerPhase(b.id);
        return true;
      }
    }
    if (dans(x, y, btnRevoir)) {
      reset();
      return true;
    }
    if (x >= 110 && x <= 510 && y >= 458 && y <= 532) {
      modeMental = 1;
      lancerPhase('libre');
      return true;
    }
    if (x >= 540 && x <= 940 && y >= 458 && y <= 532) {
      modeMental = 2;
      lancerPhase('libre');
      return true;
    }

    // Clic sur le manche : choisit la case de départ sur la corde de Mi grave et lance la montée
    if (x >= xSillet - 44 && x <= xFin && y >= yTop - 16 && y <= yTop + 5 * espCorde + 16) {
      const f = x < xSillet ? 0 : Math.max(1, Math.min(nbFrets - 1, Math.ceil((x - xSillet) / largCase)));
      fretDepartMental = f;
      phase = 'libre';
      etape = 0;
      dernierChangement = millis();
      jouerEtapeCourante();
      return true;
    }

    return false;
  }

  function isHover(x, y) {
    if (boutonsPhase.some(b => dans(x, y, b)) || dans(x, y, btnRevoir)) return true;
    if (y >= 458 && y <= 532 && ((x >= 110 && x <= 510) || (x >= 540 && x <= 940))) return true;
    return x >= xSillet - 44 && x <= xFin && y >= yTop - 16 && y <= yTop + 5 * espCorde + 16;
  }

  return { reset, draw, click, isHover };
})();
