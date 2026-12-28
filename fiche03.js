const Fiche03 = (() => {
  const { bleu, rouge, vert, violet, xCase, jouerNote, dessinerManche, dessinerPastille } = GuitareApp;

  // Les 13 positions chromatiques (0 à 12 demi-tons) avec leur complémentaire à l'octave (12 - st)
  const chromatique = [
    { st: 0,  nom: 'Do',       lettre: 'C',  code: '1P',    label: '1P · Unisson juste',    compLabel: '8P · Octave juste',     degre: '1',  diat: true,  famille: 'identite' },
    { st: 1,  nom: 'Ré♭/Do♯',  lettre: 'D♭', code: '2m',    label: '2m · Seconde mineure',  compLabel: '7M · Septième majeure', degre: '♭2', diat: false, famille: 'seconde' },
    { st: 2,  nom: 'Ré',       lettre: 'D',  code: '2M',    label: '2M · Seconde majeure',  compLabel: '7m · Septième mineure', degre: '2',  diat: true,  famille: 'seconde' },
    { st: 3,  nom: 'Mi♭/Ré♯',  lettre: 'E♭', code: '3m',    label: '3m · Tierce mineure',   compLabel: '6M · Sixte majeure',    degre: '♭3', diat: false, famille: 'tierce' },
    { st: 4,  nom: 'Mi',       lettre: 'E',  code: '3M',    label: '3M · Tierce majeure',   compLabel: '6m · Sixte mineure',    degre: '3',  diat: true,  famille: 'tierce' },
    { st: 5,  nom: 'Fa',       lettre: 'F',  code: '4P',    label: '4P · Quarte juste',     compLabel: '5P · Quinte juste',     degre: '4',  diat: true,  famille: 'quinte' },
    { st: 6,  nom: 'Fa♯/Sol♭', lettre: 'F♯', code: '4+/5°', label: '4+ / 5° · Triton',      compLabel: '5° / 4+ · Triton',      degre: '♯4', diat: false, famille: 'triton' },
    { st: 7,  nom: 'Sol',      lettre: 'G',  code: '5P',    label: '5P · Quinte juste',     compLabel: '4P · Quarte juste',     degre: '5',  diat: true,  famille: 'quinte' },
    { st: 8,  nom: 'La♭/Sol♯', lettre: 'A♭', code: '6m',    label: '6m · Sixte mineure',    compLabel: '3M · Tierce majeure',   degre: '♭6', diat: false, famille: 'tierce' },
    { st: 9,  nom: 'La',       lettre: 'A',  code: '6M',    label: '6M · Sixte majeure',    compLabel: '3m · Tierce mineure',   degre: '6',  diat: true,  famille: 'tierce' },
    { st: 10, nom: 'Si♭/La♯',  lettre: 'B♭', code: '7m',    label: '7m · Septième mineure', compLabel: '2M · Seconde majeure',  degre: '♭7', diat: false, famille: 'seconde' },
    { st: 11, nom: 'Si',       lettre: 'B',  code: '7M',    label: '7M · Septième majeure', compLabel: '2m · Seconde mineure',  degre: '7',  diat: true,  famille: 'seconde' },
    { st: 12, nom: 'Do',       lettre: 'C',  code: '8P',    label: '8P · Octave juste',     compLabel: '1P · Unisson juste',    degre: '1',  diat: true,  famille: 'identite' }
  ];

  // Les 8 intervalles présentés automatiquement au départ
  const etapesDiatoniques = [0, 2, 4, 5, 7, 9, 11, 12];
  const dureeEtape = 850;
  const freqDoGrave = 261.63; // Case 1 (Do4)
  const freqDoAigu = 523.25;  // Case 13 (Do5)
  const freqCase = c => freqDoGrave * Math.pow(2, (c - 1) / 12);

  // Les 3 seuls mouvements réduits (à l'octave près)
  const troisMouvements = [
    {
      cle: 'seconde',
      titre: '1. Seconde (↔ Septième)',
      detail: '± 2nde  ⇔  ∓ 7e  (1 ou 2 demi-tons)',
      ex: 'Ex. Do → Ré (↑2M) = ↓7m',
      stAsc: 2
    },
    {
      cle: 'tierce',
      titre: '2. Tierce (↔ Sixte)',
      detail: '± 3ce  ⇔  ∓ 6te  (3 ou 4 demi-tons)',
      ex: 'Ex. Do → Mi (↑3M) = ↓6m',
      stAsc: 4
    },
    {
      cle: 'quinte',
      titre: '3. Quinte (↔ Quarte)',
      detail: '± 5te  ⇔  ∓ 4te  (5 ou 7 demi-tons)',
      ex: 'Ex. Do → Sol (↑5P) = ↓4P',
      stAsc: 7
    }
  ];

  const yManche = 212;
  const hManche = 108;
  const yRailAsc = 368;
  const yRailDesc = 412;

  let depart = 0;
  let modeLibre = false;
  // stAsc = distance montante depuis Do case 1 (0..12) ; la distance descendante depuis Do case 13 vaut (12 - stAsc)
  let stAsc = 7; // Quinte montante (↑5P) = Quarte descendante (↓4P) vers Sol (case 8)
  let posCaseVisuelle = 8;
  let glisse = null; // 'asc' | 'desc' | null
  let activeJusqua = 0;

  function reset() {
    depart = millis();
    modeLibre = false;
    stAsc = 0;
    posCaseVisuelle = 1;
    glisse = null;
    activeJusqua = 0;
  }

  function jouerDepuis(sens, valStAsc) {
    activeJusqua = millis() + 650;
    const caseCible = 1 + valStAsc;
    const fCible = freqCase(caseCible);
    if (sens === 'desc') {
      jouerNote(freqDoAigu);
      if (12 - valStAsc > 0) setTimeout(() => jouerNote(fCible), 210);
    } else {
      jouerNote(freqDoGrave);
      if (valStAsc > 0) setTimeout(() => jouerNote(fCible), 210);
    }
  }

  function caseDepuisX(x) {
    const f = Math.round((x - 105) / 65 + 0.5);
    return Math.max(1, Math.min(13, f));
  }

  function draw() {
    background(248);
    const maintenant = millis();

    let nbVisibles = 8;
    if (!modeLibre) {
      const idx = Math.floor((maintenant - depart) / dureeEtape);
      if (idx < etapesDiatoniques.length) {
        nbVisibles = idx + 1;
        stAsc = etapesDiatoniques[idx];
      } else {
        modeLibre = true;
        nbVisibles = 8;
        stAsc = 7; // S'arrête sur le couple emblématique ↑5P = ↓4P (Sol)
      }
    }

    const caseCible = 1 + stAsc;
    posCaseVisuelle += (caseCible - posCaseVisuelle) * (glisse ? 0.5 : 0.22);
    if (Math.abs(caseCible - posCaseVisuelle) < 0.005) posCaseVisuelle = caseCible;

    const stDesc = 12 - stAsc;
    const infoAsc = chromatique[stAsc];
    const infoDesc = chromatique[stDesc];
    const estDiat = infoAsc.diat;

    // En-tête
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(26);
    text('INTERVALLES DESCENDANTS & COMPLÉMENTAIRES', 525, 38);
    fill(71, 85, 105);
    textSize(14.5);
    text(
      `Monter de ${infoAsc.code} depuis Do grave = descendre de ${infoDesc.code} depuis Do aigu → même note : ${infoAsc.nom} (${stAsc} + ${stDesc} = 12 ½ tons)`,
      525,
      66
    );
    fill(30);
    textSize(13.5);
    text(
      'À l’octave près, tout intervalle est renversable : il n’existe que 3 sortes de mouvements (2nde, 3ce, 5te).',
      525,
      92
    );

    // Sous-titre manche + badge d'état
    textAlign(LEFT, BASELINE);
    fill(30);
    textSize(16);
    text('Corde de Si : Do grave (case 1)  ↔  Do aigu (case 13)', 55, 152);

    noStroke();
    fill(modeLibre ? '#dcfce7' : '#dbeafe');
    rect(705, 130, 290, 30, 15);
    fill(modeLibre ? '#15803d' : '#1d4ed8');
    textAlign(CENTER, CENTER);
    textSize(12.5);
    text(
      modeLibre ? '● Curseurs libres (12 crans chromatiques)' : '▶ Présentation des 8 intervalles…',
      850,
      145
    );

    const yMid = dessinerManche(yManche, hManche);

    // Repères chromatiques sous les numéros de cases
    for (let st = 0; st <= 12; st++) {
      const cx = xCase(st + 1);
      const item = chromatique[st];
      if (!item.diat) {
        noStroke();
        fill('#64748b');
        textAlign(CENTER, BASELINE);
        textSize(10);
        text(item.code, cx, yManche + hManche + 33);
      }
    }

    // Pastilles diatoniques déjà révélées
    for (let i = 0; i < nbVisibles; i++) {
      const st = etapesDiatoniques[i];
      const info = chromatique[st];
      dessinerPastille(
        xCase(st + 1),
        yMid,
        st === 0 || st === 12 ? rouge : bleu,
        info.degre,
        info.lettre,
        info.nom,
        yManche,
        hManche,
        stAsc === st && maintenant < activeJusqua
      );
    }

    // Pastille violette si la note d'arrivée est chromatique (hors gamme majeure)
    if (!estDiat) {
      dessinerPastille(
        xCase(caseCible),
        yMid,
        violet,
        infoAsc.degre,
        infoAsc.lettre,
        infoAsc.nom,
        yManche,
        hManche,
        maintenant < activeJusqua
      );
    }

    // Deux rails complémentaires alignés sur les 12 crans (case 1 à case 13)
    const xG = xCase(1);
    const xD = xCase(13);
    const xCur = xCase(posCaseVisuelle);

    // Rail 1 : Montant depuis Do grave (case 1 → droite)
    stroke('#cbd5e1');
    strokeWeight(5);
    line(xG, yRailAsc, xD, yRailAsc);
    for (let st = 0; st <= 12; st++) {
      const gx = xCase(1 + st);
      stroke(st <= stAsc ? rouge : '#94a3b8');
      strokeWeight(chromatique[st].diat ? 2.2 : 1.2);
      line(gx, yRailAsc - 6, gx, yRailAsc + 6);
    }
    stroke(rouge);
    strokeWeight(6);
    line(xG, yRailAsc, xCur, yRailAsc);
    noStroke();
    fill(rouge);
    circle(xG, yRailAsc, 12);
    fill('white');
    circle(xG, yRailAsc, 5);

    // Rail 2 : Descendant depuis Do aigu (case 13 → gauche)
    stroke('#cbd5e1');
    strokeWeight(5);
    line(xG, yRailDesc, xD, yRailDesc);
    for (let st = 0; st <= 12; st++) {
      const gx = xCase(1 + st);
      stroke(st >= stAsc ? bleu : '#94a3b8');
      strokeWeight(chromatique[st].diat ? 2.2 : 1.2);
      line(gx, yRailDesc - 6, gx, yRailDesc + 6);
    }
    stroke(bleu);
    strokeWeight(6);
    line(xD, yRailDesc, xCur, yRailDesc);
    noStroke();
    fill(bleu);
    circle(xD, yRailDesc, 12);
    fill('white');
    circle(xD, yRailDesc, 5);

    // Ligne verticale de rencontre montrant qu'on arrive sur LA MÊME NOTE
    stroke(estDiat ? vert : violet);
    strokeWeight(2);
    line(xCur, yMid + 18, xCur, yRailDesc + 10);

    // Poignées mobiles sur les deux rails
    fill(rouge);
    stroke('#ffffff');
    strokeWeight(2.5);
    circle(xCur, yRailAsc, 22);
    noStroke();
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(10);
    text('↗', xCur, yRailAsc + 0.5);

    fill(bleu);
    stroke('#ffffff');
    strokeWeight(2.5);
    circle(xCur, yRailDesc, 22);
    noStroke();
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(10);
    text('↙', xCur, yRailDesc + 0.5);

    // Légendes latérales des deux rails
    noStroke();
    textAlign(LEFT, CENTER);
    textSize(12);
    fill(rouge);
    text(`↑ +${stAsc} ½t`, 12, yRailAsc);
    fill(bleu);
    text(`↓ −${stDesc} ½t`, 12, yRailDesc);

    // Encadré synthèse de l'intervalle complémentaire courant
    noStroke();
    fill('#ffffff');
    stroke('#cbd5e1');
    strokeWeight(1);
    rect(70, 442, 910, 48, 8);

    noStroke();
    textAlign(CENTER, CENTER);
    textSize(15);
    fill(rouge);
    text(`Monter : ${infoAsc.label}`, 275, 466);
    fill(71, 85, 105);
    text('⇔', 525, 466);
    fill(bleu);
    text(`Descendre : ${infoDesc.label}`, 775, 466);

    // Section des 3 seuls mouvements (à l'octave près)
    noStroke();
    fill(30);
    textAlign(LEFT, BASELINE);
    textSize(17);
    text('Les 3 seules familles de mouvements (clique pour tester sur le manche)', 70, 520);

    troisMouvements.forEach((m, i) => {
      const x = 70 + i * 310;
      const y = 532;
      const w = 290;
      const h = 86;
      const actif = infoAsc.famille === m.cle;
      fill(actif ? '#eff6ff' : '#ffffff');
      stroke(actif ? '#2563eb' : '#cbd5e1');
      strokeWeight(actif ? 2.5 : 1.2);
      rect(x, y, w, h, 10);

      noStroke();
      textAlign(LEFT, BASELINE);
      fill(actif ? '#1d4ed8' : '#1e293b');
      textSize(15);
      text(m.titre, x + 14, y + 27);
      fill(51, 65, 85);
      textSize(12.5);
      text(m.detail, x + 14, y + 51);
      fill(rouge);
      textSize(12);
      text(m.ex, x + 14, y + 72);
    });

    // Bandeau des 8 intervalles diatoniques cliquables (rejoue l'animation ou saute à un cran)
    for (let i = 0; i < nbVisibles; i++) {
      const st = etapesDiatoniques[i];
      const infoA = chromatique[st];
      const infoD = chromatique[12 - st];
      const bx = 70 + i * 115;
      const by = 640;
      const bw = 107;
      const bh = 66;
      const sel = stAsc === st;
      fill(sel ? (i === 0 || i === 7 ? rouge : bleu) : '#e2e8f0');
      noStroke();
      rect(bx, by, bw, bh, 8);
      textAlign(CENTER, CENTER);
      fill(sel ? '#ffffff' : '#1e293b');
      textSize(13);
      text(`↑${infoA.code} = ↓${infoD.code}`, bx + bw / 2, by + 23);
      fill(sel ? '#f8fafc' : '#475569');
      textSize(11.5);
      text(infoA.nom, bx + bw / 2, by + 46);
    }

    noStroke();
    fill(71, 85, 105);
    textAlign(CENTER, BASELINE);
    textSize(12.5);
    text('Astuce : une 4te est une 5te renversée, une 6te est une 3ce renversée, une 7e est une 2nde renversée (somme = 9 en degrés, 12 en demi-tons).', 525, 730);
  }

  function click(x, y) {
    // 1. Rail montant
    if (x >= xCase(1) - 24 && x <= xCase(13) + 24 && Math.abs(y - yRailAsc) <= 20) {
      modeLibre = true;
      glisse = 'asc';
      stAsc = caseDepuisX(x) - 1;
      jouerDepuis('asc', stAsc);
      return true;
    }
    // 2. Rail descendant
    if (x >= xCase(1) - 24 && x <= xCase(13) + 24 && Math.abs(y - yRailDesc) <= 20) {
      modeLibre = true;
      glisse = 'desc';
      stAsc = caseDepuisX(x) - 1;
      jouerDepuis('desc', stAsc);
      return true;
    }
    // 3. Manche direct
    const yMid = yManche + hManche / 2;
    if (x >= xCase(1) - 24 && x <= xCase(13) + 24 && Math.abs(y - yMid) <= 30) {
      modeLibre = true;
      stAsc = caseDepuisX(x) - 1;
      jouerDepuis('desc', stAsc);
      return true;
    }
    // 4. Les 3 cartes de mouvements (seconde / tierce / quinte)
    for (let i = 0; i < troisMouvements.length; i++) {
      const cx = 70 + i * 310;
      if (x >= cx && x <= cx + 290 && y >= 532 && y <= 618) {
        modeLibre = true;
        stAsc = troisMouvements[i].stAsc;
        jouerDepuis('asc', stAsc);
        setTimeout(() => jouerDepuis('desc', stAsc), 520);
        return true;
      }
    }
    // 5. Les 8 pastilles du bas
    const nbVisibles = modeLibre
      ? 8
      : Math.min(8, 1 + Math.floor((millis() - depart) / dureeEtape));
    for (let i = 0; i < nbVisibles; i++) {
      const bx = 70 + i * 115;
      if (x >= bx && x <= bx + 107 && y >= 640 && y <= 706) {
        modeLibre = true;
        stAsc = etapesDiatoniques[i];
        jouerDepuis('desc', stAsc);
        return true;
      }
    }
    return false;
  }

  function drag(x) {
    if (!glisse) return false;
    modeLibre = true;
    const nouveau = caseDepuisX(x) - 1;
    if (nouveau !== stAsc) {
      stAsc = nouveau;
      jouerDepuis(glisse, stAsc);
    }
    return true;
  }

  function release() {
    glisse = null;
  }

  function isHover(x, y) {
    if (glisse) return true;
    if (x >= xCase(1) - 24 && x <= xCase(13) + 24) {
      if (Math.abs(y - yRailAsc) <= 20 || Math.abs(y - yRailDesc) <= 20) return true;
      if (Math.abs(y - (yManche + hManche / 2)) <= 26) return true;
    }
    if (y >= 532 && y <= 618 && x >= 70 && x <= 980) return true;
    if (y >= 640 && y <= 706 && x >= 70 && x <= 982) return true;
    return false;
  }

  return { reset, draw, click, drag, release, isHover };
})();
