const Fiche02 = (() => {
  const { bleu, rouge, xCase, jouerNote, dessinerManche, dessinerPastille } = GuitareApp;

  const chromatique = [
    { st: 0,  nom: 'Do',       lettre: 'C',  code: '1P',    label: '1P · Unisson parfait (juste)',    degre: '1',  diat: true,  idxDiat: 0 },
    { st: 1,  nom: 'Ré♭',      lettre: 'D♭', code: '2m',    label: '2m · Seconde mineure',            degre: '♭2', diat: false },
    { st: 2,  nom: 'Ré',       lettre: 'D',  code: '2M',    label: '2M · Seconde majeure',            degre: '2',  diat: true,  idxDiat: 1 },
    { st: 3,  nom: 'Mi♭',      lettre: 'E♭', code: '3m',    label: '3m · Tierce mineure',             degre: '♭3', diat: false },
    { st: 4,  nom: 'Mi',       lettre: 'E',  code: '3M',    label: '3M · Tierce majeure',             degre: '3',  diat: true,  idxDiat: 2 },
    { st: 5,  nom: 'Fa',       lettre: 'F',  code: '4P',    label: '4P · Quarte juste (juste)',    degre: '4',  diat: true,  idxDiat: 3 },
    { st: 6,  nom: 'Fa♯/Sol♭', lettre: 'F♯', code: '4A/5d', label: '4A / 5d · Triton',                degre: '♯4', diat: false },
    { st: 7,  nom: 'Sol',      lettre: 'G',  code: '5P',    label: '5P · Quinte juste (juste)',    degre: '5',  diat: true,  idxDiat: 4 },
    { st: 8,  nom: 'La♭',      lettre: 'A♭', code: '6m',    label: '6m · Sixte mineure',              degre: '♭6', diat: false },
    { st: 9,  nom: 'La',       lettre: 'A',  code: '6M',    label: '6M · Sixte majeure',              degre: '6',  diat: true,  idxDiat: 5 },
    { st: 10, nom: 'Si♭',      lettre: 'B♭', code: '7m',    label: '7m · Septième mineure',           degre: '♭7', diat: false },
    { st: 11, nom: 'Si',       lettre: 'B',  code: '7M',    label: '7M · Septième majeure',           degre: '7',  diat: true,  idxDiat: 6 },
    { st: 12, nom: 'Do',       lettre: 'C',  code: '8P',    label: '8P · Octave juste (juste)',    degre: '1',  diat: true,  idxDiat: 7 }
  ];

  const etapesDiatoniques = [0, 2, 4, 5, 7, 9, 11, 12];
  const dureeEtape = 900;
  const freqDo = 261.63;
  const freqDemiTon = st => freqDo * Math.pow(2, st / 12);

  const yManche = 215;
  const hManche = 112;
  const ySeg = 392;

  let depart = 0;
  let modeLibre = false;
  let demiTons = 0;
  let posVisuelle = 0;
  let enGlissement = false;
  let activeJusqua = 0;

  function reset() {
    depart = millis();
    modeLibre = false;
    demiTons = 0;
    posVisuelle = 0;
    enGlissement = false;
    activeJusqua = 0;
  }

  function jouerIntervalle(st) {
    activeJusqua = millis() + 650;
    jouerNote(freqDo);
    if (st > 0) setTimeout(() => jouerNote(freqDemiTon(st)), 210);
  }

  function cranDepuisX(x) {
    const f = Math.round((x - 105) / 65 + 0.5);
    return Math.max(0, Math.min(12, f - 1));
  }

  function formaterTons(st) {
    if (st === 0) return '0 ton (unisson)';
    const tons = st / 2;
    const texte = Number.isInteger(tons) ? `${tons}` : `${Math.floor(tons)} ton${Math.floor(tons) > 1 ? 's' : ''} ½`;
    const unite = Number.isInteger(tons) ? (tons > 1 ? ' tons' : ' ton') : '';
    return `${texte}${unite}  •  ${st} demi-ton${st > 1 ? 's' : ''}`;
  }

  function draw() {
    background(248);
    const maintenant = millis();

    let nbVisibles = 8;
    if (!modeLibre) {
      const idx = Math.floor((maintenant - depart) / dureeEtape);
      if (idx < etapesDiatoniques.length) {
        nbVisibles = idx + 1;
        demiTons = etapesDiatoniques[idx];
      } else {
        modeLibre = true;
        nbVisibles = 8;
        demiTons = 12;
      }
    }

    posVisuelle += (demiTons - posVisuelle) * (enGlissement ? 0.5 : 0.22);
    if (Math.abs(demiTons - posVisuelle) < 0.005) posVisuelle = demiTons;

    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(26);
    text('INTERVALLES — PARTIE 1 : ASCENDANTS', 525, 40);
    fill(71, 85, 105);
    textSize(15);
    text('Notation internationale : un intervalle dit « juste » en français se note P (Parfait / Perfect) : 1P, 4P, 5P, 8P.', 525, 70);
    fill(40);
    textSize(13.5);
    text('Origine fixe sur Do (case 1). Déplace l’extrémité droite pour explorer les 12 crans chromatiques.', 525, 98);

    textAlign(LEFT, BASELINE);
    fill(30);
    textSize(18);
    text('Corde de Si : tonique Do en case 1', 55, 158);

    noStroke();
    fill(modeLibre ? '#dcfce7' : '#dbeafe');
    rect(725, 134, 270, 32, 16);
    fill(modeLibre ? '#15803d' : '#1d4ed8');
    textAlign(CENTER, CENTER);
    textSize(13);
    text(modeLibre ? '● Curseur libre actif (12 crans)' : '▶ Animation des 8 intervalles…', 860, 150);

    const yMid = dessinerManche(yManche, hManche);

    for (let st = 0; st <= 12; st++) {
      const cx = xCase(st + 1);
      const item = chromatique[st];
      if (!item.diat) {
        stroke('#94a3b8');
        strokeWeight(1.5);
        line(cx, yManche + hManche - 6, cx, yManche + hManche + 4);
        noStroke();
        fill('#64748b');
        textAlign(CENTER, BASELINE);
        textSize(10);
        text(item.code, cx, yManche + hManche + 35);
      }
    }

    for (let i = 0; i < nbVisibles; i++) {
      const st = etapesDiatoniques[i];
      const info = chromatique[st];
      const estSelection = demiTons === st;
      dessinerPastille(
        xCase(st + 1),
        yMid,
        st === 0 ? rouge : bleu,
        info.degre,
        info.lettre,
        info.nom,
        yManche,
        hManche,
        estSelection && maintenant < activeJusqua
      );
    }

    const infoActuel = chromatique[demiTons];
    if (!infoActuel.diat) {
      dessinerPastille(
        xCase(demiTons + 1),
        yMid,
        '#7c3aed',
        infoActuel.degre,
        infoActuel.lettre,
        infoActuel.nom,
        yManche,
        hManche,
        maintenant < activeJusqua
      );
    }

    const xOrig = xCase(1);
    const xFinRail = xCase(13);
    const xCurseur = xCase(1 + posVisuelle);

    stroke('#cbd5e1');
    strokeWeight(6);
    line(xOrig, ySeg, xFinRail, ySeg);

    for (let st = 0; st <= 12; st++) {
      const gx = xCase(1 + st);
      const estDiat = chromatique[st].diat;
      stroke(st <= demiTons ? rouge : '#94a3b8');
      strokeWeight(estDiat ? 2.5 : 1.5);
      line(gx, ySeg - (estDiat ? 9 : 6), gx, ySeg + (estDiat ? 9 : 6));
    }

    const couleurSeg = infoActuel.diat ? rouge : '#7c3aed';
    stroke(couleurSeg);
    strokeWeight(6);
    line(xOrig, ySeg, xCurseur, ySeg);

    noStroke();
    fill(rouge);
    circle(xOrig, ySeg, 14);
    fill('white');
    circle(xOrig, ySeg, 6);

    const survolPoignee = dist(mouseX, mouseY, xCurseur, ySeg) <= 22;
    if (enGlissement || survolPoignee) {
      noStroke();
      fill(infoActuel.diat ? 'rgba(220, 50, 50, 0.22)' : 'rgba(124, 58, 237, 0.22)');
      circle(xCurseur, ySeg, 38);
    }
    fill(couleurSeg);
    stroke('#ffffff');
    strokeWeight(3);
    circle(xCurseur, ySeg, 24);
    noStroke();
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(11);
    text('↔', xCurseur, ySeg + 0.5);

    noStroke();
    fill(couleurSeg);
    textAlign(CENTER, BASELINE);
    textSize(17);
    text(`${infoActuel.label}  (Do → ${infoActuel.nom})`, 525, 424);
    fill(71, 85, 105);
    textSize(13);
    text(formaterTons(demiTons), 525, 444);

    noStroke();
    fill(30);
    textAlign(LEFT, BASELINE);
    textSize(19);
    text('Les 8 intervalles de Do majeur (clique pour y placer le curseur)', 70, 480);

    for (let i = 0; i < nbVisibles; i++) {
      const st = etapesDiatoniques[i];
      const info = chromatique[st];
      const col = i < 4 ? 0 : 1;
      const row = i % 4;
      const px = 70 + col * 495;
      const py = 516 + row * 52;
      const estActif = demiTons === st;
      fill(i === 0 ? rouge : bleu);
      if (estActif) {
        stroke('#0f172a');
        strokeWeight(2.5);
      } else {
        noStroke();
      }
      rect(px, py - 24, 445, 41, 8);
      noStroke();
      fill('white');
      textSize(15.5);
      textAlign(LEFT, CENTER);
      text(`${info.label}  (Do → ${info.nom})`, px + 14, py - 3.5);
    }
  }

  function surRail(x, y) {
    return x >= xCase(1) - 24 && x <= xCase(13) + 24 && Math.abs(y - ySeg) <= 24;
  }

  function click(x, y) {
    if (surRail(x, y)) {
      modeLibre = true;
      enGlissement = true;
      demiTons = cranDepuisX(x);
      jouerIntervalle(demiTons);
      return true;
    }
    const yMid = yManche + hManche / 2;
    if (x >= xCase(1) - 24 && x <= xCase(13) + 24 && Math.abs(y - yMid) <= 32) {
      modeLibre = true;
      demiTons = cranDepuisX(x);
      jouerIntervalle(demiTons);
      return true;
    }
    const nbVisibles = modeLibre
      ? 8
      : Math.min(8, 1 + Math.floor((millis() - depart) / dureeEtape));
    for (let i = 0; i < nbVisibles; i++) {
      const col = i < 4 ? 0 : 1;
      const row = i % 4;
      const px = 70 + col * 495;
      const py = 516 + row * 52;
      if (x >= px && x <= px + 445 && y >= py - 24 && y <= py + 17) {
        modeLibre = true;
        demiTons = etapesDiatoniques[i];
        jouerIntervalle(demiTons);
        return true;
      }
    }
    return false;
  }

  function drag(x) {
    if (!enGlissement) return false;
    modeLibre = true;
    const nouveau = cranDepuisX(x);
    if (nouveau !== demiTons) {
      demiTons = nouveau;
      jouerIntervalle(nouveau);
    }
    return true;
  }

  function release() {
    enGlissement = false;
  }

  function isHover(x, y) {
    if (enGlissement || surRail(x, y)) return true;
    const yMid = yManche + hManche / 2;
    if (x >= xCase(1) - 24 && x <= xCase(13) + 24 && Math.abs(y - yMid) <= 26) return true;
    const nbVisibles = modeLibre
      ? 8
      : Math.min(8, 1 + Math.floor((millis() - depart) / dureeEtape));
    for (let i = 0; i < nbVisibles; i++) {
      const col = i < 4 ? 0 : 1;
      const row = i % 4;
      const px = 70 + col * 495;
      const py = 516 + row * 52;
if (x >= px && x <= px + 445 && y >= py - 24 && y <= py + 17) return true;
}
return false;
}
return { reset, draw, click, drag, release, isHover };
})();