const Fiche04 = (() => {
  const { bleu, rouge, violet, jouerNote } = GuitareApp;
  const orange = '#d97706';

  const naturelles = [
    { nom: 'Do', lettre: 'C', st: 0 },
    { nom: 'Ré', lettre: 'D', st: 2 },
    { nom: 'Mi', lettre: 'E', st: 4 },
    { nom: 'Fa', lettre: 'F', st: 5 },
    { nom: 'Sol', lettre: 'G', st: 7 },
    { nom: 'La', lettre: 'A', st: 9 },
    { nom: 'Si', lettre: 'B', st: 11 }
  ];

  // Ordre : Majeur, mineur, diminué, augmenté
  const demo = [
    { t1: 'M', t2: 'm' },
    { t1: 'm', t2: 'M' },
    { t1: 'm', t2: 'm' },
    { t1: 'M', t2: 'M' }
  ];

  const dureeEtape = 850;
  let depart = 0;
  let modeLibre = false;
  let dernierSon = -1;

  let idxFond = 0;
  let tierce1 = 'M';
  let tierce2 = 'm';

  function nommerDegre(iFond, saut, stAjoutes) {
    const base = naturelles[iFond];
    const cible = naturelles[(iFond + saut) % 7];
    const st = base.st + stAjoutes;
    let diff = (st - cible.st) % 12;
    if (diff > 6) diff -= 12;
    if (diff < -6) diff += 12;
    const alt = diff === 1 ? '♯' : diff === 2 ? '𝄪' : diff === -1 ? '♭' : diff === -2 ? '𝄫' : '';
    return { nom: cible.nom + alt, lettre: cible.lettre + alt };
  }

  function analyser(t1, t2) {
    if (t1 === 'M' && t2 === 'm') {
      return { nom: 'Majeur', suffixe: '', deg3: '3', deg5: '5', couleur: rouge, fond: '#fee2e2', rare: false };
    }
    if (t1 === 'm' && t2 === 'M') {
      return { nom: 'mineur', suffixe: 'm', deg3: 'b3', deg5: '5', couleur: bleu, fond: '#dbeafe', rare: false };
    }
    if (t1 === 'm' && t2 === 'm') {
      return { nom: 'diminué', suffixe: 'dim', deg3: 'b3', deg5: 'd5', couleur: violet, fond: '#ede9fe', rare: false };
    }
    return { nom: 'augmenté', suffixe: 'aug', deg3: '3', deg5: '#5', couleur: orange, fond: '#fef3c7', rare: true };
  }

  function freq(st) {
    return 261.63 * Math.pow(2, st / 12);
  }

  function jouer(iFond, t1, t2, etape = 3) {
    const d1 = t1 === 'M' ? 4 : 3;
    const d2 = t2 === 'M' ? 4 : 3;
    const b = naturelles[iFond].st;
    const sts = [b, b + d1, b + d1 + d2];
    if (etape < 3) {
      jouerNote(freq(sts[etape - 1]));
      return;
    }
    sts.forEach((s, k) => setTimeout(() => jouerNote(freq(s)), k * 140));
    setTimeout(() => sts.forEach(s => jouerNote(freq(s))), 500);
  }

  function reset() {
    depart = millis();
    modeLibre = false;
    dernierSon = -1;
    idxFond = 0;
    tierce1 = 'M';
    tierce2 = 'm';
  }

  // Géométrie proportionnelle aux demi-tons (1 reste ancré en bas ; 3 et 5 montent selon d1 et d2)
  const pileX = 245;
  const pileW = 290;
  const hPalier = 42;
  const pxParDemiTon = 17; // 3 ½t = 51 px, 4 ½t = 68 px
  const yBas1 = 480;       // bord inférieur fixe du palier 1

  function calculerPile(d1, d2) {
    const z1 = { x: pileX, y: yBas1 - hPalier, w: pileW, h: hPalier };
    const hT1 = d1 * pxParDemiTon;
    const zT1 = { x: pileX + 26, y: z1.y - hT1, w: pileW - 52, h: hT1 };
    const z3 = { x: pileX, y: zT1.y - hPalier, w: pileW, h: hPalier };
    const hT2 = d2 * pxParDemiTon;
    const zT2 = { x: pileX + 26, y: z3.y - hT2, w: pileW - 52, h: hT2 };
    const z5 = { x: pileX, y: zT2.y - hPalier, w: pileW, h: hPalier };
    return { z1, zT1, z3, zT2, z5 };
  }

  const zEcouter = { x: 590, y: 392, w: 250, h: 40 };
  const zRevoir = { x: 590, y: 440, w: 250, h: 38 };

  function zNote(i) {
    return { x: 244 + i * 82, y: 496, w: 74, h: 34 };
  }

  function zCaseSuite(k) {
    return { x: 205 + k * 136, y: 678, w: 96, h: 40 };
  }

  function dans(x, y, z) {
    return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
  }

  function palier(z, deg, note, couleur, fond, visible) {
    if (!visible) {
      noFill();
      stroke('#cbd5e1');
      strokeWeight(1.5);
      rect(z.x, z.y, z.w, z.h, 10);
      return;
    }
    fill(fond);
    stroke(couleur);
    strokeWeight(2.4);
    rect(z.x, z.y, z.w, z.h, 10);

    noStroke();
    fill(couleur);
    circle(z.x + 32, z.y + z.h / 2, 30);
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(14.5);
    text(deg, z.x + 32, z.y + z.h / 2 + 0.5);

    fill(20);
    textAlign(LEFT, CENTER);
    textSize(20);
    text(note, z.x + 64, z.y + z.h / 2 + 0.5);
  }

  function boutonTierce(z, val, nbDemiTons, visible) {
    if (!visible) return;
    const col = val === 'M' ? rouge : bleu;
    fill(val === 'M' ? '#fff1f2' : '#eff6ff');
    stroke(col);
    strokeWeight(2);
    rect(z.x, z.y, z.w, z.h, 12);

    noStroke();
    fill(col);
    textAlign(CENTER, CENTER);
    textSize(13.5);
    const nom = val === 'M' ? 'tierce Majeure' : 'tierce mineure';
    text(`${nom} (${nbDemiTons} ½t) ⇄`, z.x + z.w / 2, z.y + z.h / 2 + 0.5);
  }

  function draw() {
    background(248);
    let etape = 3;
    let t1 = tierce1;
    let t2 = tierce2;
    let fond = idxFond;

    if (!modeLibre) {
      const pas = Math.floor((millis() - depart) / dureeEtape);
      if (pas < demo.length * 3) {
        const iDemo = Math.floor(pas / 3);
        etape = (pas % 3) + 1;
        fond = 0;
        t1 = demo[iDemo].t1;
        t2 = demo[iDemo].t2;
        if (pas !== dernierSon) {
          dernierSon = pas;
          jouer(fond, t1, t2, etape);
        }
      } else {
        modeLibre = true;
      }
    }

    const d1 = t1 === 'M' ? 4 : 3;
    const d2 = t2 === 'M' ? 4 : 3;
    const { z1, zT1, z3, zT2, z5 } = calculerPile(d1, d2);
    const n1 = nommerDegre(fond, 0, 0);
    const n3 = nommerDegre(fond, 2, d1);
    const n5 = nommerDegre(fond, 4, d1 + d2);
    const info = analyser(t1, t2);

    // Titre sans mention "FICHE 4"
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(26);
    text('LES TRIADES', 525, 34);

    // Définition lisible sur 4 points
    fill(40);
    textAlign(LEFT, BASELINE);
    textSize(14.5);
    text('• Une triade est un accord (= plusieurs notes).', 120, 62);
    text('• C’est un empilement de 2 tierces à partir d’une note qui donne son nom à l’accord.', 120, 84);
    text('• Cette note de départ s’appelle fondamentale et son degré est 1.', 120, 106);
    text('• On nomme souvent les 2 autres notes/degrés par leur intervalle à la fondamentale (fondamentale, tierce, quinte).', 120, 128);

    // 4 natures dans l'ordre
    demo.forEach((s, i) => {
      const inf = analyser(s.t1, s.t2);
      const actif = t1 === s.t1 && t2 === s.t2;
      const bx = 246 + i * 142;
      fill(actif ? inf.fond : '#ffffff');
      stroke(actif ? inf.couleur : '#cbd5e1');
      strokeWeight(actif ? 2.4 : 1.2);
      rect(bx, 146, 132, 32, 16);

      noStroke();
      fill(actif ? inf.couleur : 50);
      textAlign(CENTER, CENTER);
      textSize(13.5);
      text(inf.nom, bx + 66, 162);
    });

    // Repère discret de hauteur totale (6, 7 ou 8 demi-tons) à gauche de la pile
    const yTopMax = yBas1 - 3 * hPalier - 8 * pxParDemiTon;
    stroke('#cbd5e1');
    strokeWeight(1.5);
    line(pileX - 24, yBas1, pileX - 24, yTopMax);
    for (let st = 0; st <= 8; st++) {
      const gy = yBas1 - st * pxParDemiTon - (st >= 3 ? hPalier : 0) - (st >= 6 ? hPalier : 0);
      if (st === 0 || st === d1 || st === d1 + d2) {
        stroke(info.couleur);
        strokeWeight(2);
        line(pileX - 30, gy - hPalier / 2, pileX - 18, gy - hPalier / 2);
        noStroke();
        fill(info.couleur);
        textAlign(RIGHT, CENTER);
        textSize(11);
        text(`+${st} ½t`, pileX - 34, gy - hPalier / 2);
      }
    }

    // Pile verticale proportionnelle : 1 fixe en bas, 3 et 5 montent selon la taille des tierces
    palier(z5, info.deg5, n5.nom, info.couleur, info.fond, etape >= 3);
    boutonTierce(zT2, t2, d2, etape >= 3);
    palier(z3, info.deg3, n3.nom, info.couleur, info.fond, etape >= 2);
    boutonTierce(zT1, t1, d1, etape >= 2);
    palier(z1, '1', n1.nom, info.couleur, info.fond, true);

    // Panneau résultat à droite
    fill('#ffffff');
    stroke(info.couleur);
    strokeWeight(2.2);
    rect(590, 200, 250, 180, 14);

    noStroke();
    textAlign(CENTER, CENTER);
    fill(info.couleur);
    textSize(28);
    text(`${n1.nom} ${info.nom}`, 715, 246);

    fill(30);
    textSize(19);
    text(`${n1.lettre}${info.suffixe}`, 715, 284);

    fill(71, 85, 105);
    textSize(17);
    text(`1  –  ${info.deg3}  –  ${info.deg5}`, 715, 320);

    if (info.rare) {
      fill('#92400e');
      textSize(11.5);
      text('rare : absent de la gamme majeure', 715, 354);
    }

    fill(info.couleur);
    noStroke();
    rect(zEcouter.x, zEcouter.y, zEcouter.w, zEcouter.h, 20);
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(13.5);
    text('▶ Écouter', zEcouter.x + zEcouter.w / 2, zEcouter.y + zEcouter.h / 2 + 0.5);

    fill('#e2e8f0');
    rect(zRevoir.x, zRevoir.y, zRevoir.w, zRevoir.h, 19);
    fill(30);
    textSize(12.5);
    text('↻ Revoir l’animation', zRevoir.x + zRevoir.w / 2, zRevoir.y + zRevoir.h / 2 + 0.5);

    // 7 notes naturelles pour 1
    naturelles.forEach((nat, i) => {
      const z = zNote(i);
      const actif = i === fond;
      fill(actif ? info.couleur : '#ffffff');
      stroke(actif ? info.couleur : '#cbd5e1');
      strokeWeight(actif ? 2 : 1.2);
      rect(z.x, z.y, z.w, z.h, 9);

      noStroke();
      fill(actif ? '#ffffff' : 30);
      textAlign(CENTER, CENTER);
      textSize(14);
      text(nat.nom, z.x + z.w / 2, z.y + z.h / 2 + 0.5);
    });

    // Encadré résumé : tes 3 phrases + suite interactive des notes
    fill('#f1f5f9');
    stroke('#94a3b8');
    strokeWeight(1.5);
    rect(90, 544, 870, 188, 14);

    noStroke();
    textAlign(CENTER, BASELINE);
    fill(20);
    textSize(16);
    text('Une triade est comme une petite gamme avec 3 notes différentes.', 525, 576);
    fill(51, 65, 85);
    textSize(14.5);
    text('La méthode rapide, pour trouver une triade dans ta gamme, est de partir de la note et sauter une note pour la suivante.', 525, 606);
    fill(rouge);
    textSize(18);
    text('Recette de la triade : des 1, des 3, des 5, au moins un de chaque.', 525, 642);

    const note2 = naturelles[(fond + 1) % 7].nom;
    const note4 = naturelles[(fond + 3) % 7].nom;
    const suite = [
      { txt: n1.nom, retenue: true },
      { txt: `(${note2})`, retenue: false },
      { txt: n3.nom, retenue: true },
      { txt: `(${note4})`, retenue: false },
      { txt: n5.nom, retenue: true }
    ];

    suite.forEach((item, k) => {
      const z = zCaseSuite(k);
      if (item.retenue) {
        fill(info.fond);
        stroke(info.couleur);
        strokeWeight(2.2);
        rect(z.x, z.y, z.w, z.h, 10);
        noStroke();
        fill(info.couleur);
        textAlign(CENTER, CENTER);
        textSize(17.5);
        text(item.txt, z.x + z.w / 2, z.y + z.h / 2 + 0.5);
      } else {
        fill('#e2e8f0');
        noStroke();
        rect(z.x, z.y, z.w, z.h, 10);
        fill('#64748b');
        textAlign(CENTER, CENTER);
        textSize(14.5);
        text(item.txt, z.x + z.w / 2, z.y + z.h / 2 + 0.5);
      }

      if (k < suite.length - 1) {
        noStroke();
        fill('#94a3b8');
        textAlign(CENTER, CENTER);
        textSize(15);
        text('·', z.x + z.w + 20, z.y + z.h / 2 + 0.5);
      }
    });
  }

  function click(x, y) {
    for (let i = 0; i < demo.length; i++) {
      const bx = 246 + i * 142;
      if (x >= bx && x <= bx + 132 && y >= 146 && y <= 178) {
        modeLibre = true;
        tierce1 = demo[i].t1;
        tierce2 = demo[i].t2;
        jouer(idxFond, tierce1, tierce2, 3);
        return true;
      }
    }
    const d1 = tierce1 === 'M' ? 4 : 3;
    const d2 = tierce2 === 'M' ? 4 : 3;
    const { zT1, zT2 } = calculerPile(d1, d2);

    if (dans(x, y, zT1)) {
      modeLibre = true;
      tierce1 = tierce1 === 'M' ? 'm' : 'M';
      jouer(idxFond, tierce1, tierce2, 3);
      return true;
    }
    if (dans(x, y, zT2)) {
      modeLibre = true;
      tierce2 = tierce2 === 'M' ? 'm' : 'M';
      jouer(idxFond, tierce1, tierce2, 3);
      return true;
    }
    for (let i = 0; i < naturelles.length; i++) {
      if (dans(x, y, zNote(i))) {
        modeLibre = true;
        idxFond = i;
        jouer(idxFond, tierce1, tierce2, 3);
        return true;
      }
    }
    const offsetsSuite = [0, null, d1, null, d1 + d2];
    for (let k = 0; k < offsetsSuite.length; k++) {
      if (offsetsSuite[k] !== null && dans(x, y, zCaseSuite(k))) {
        modeLibre = true;
        jouerNote(freq(naturelles[idxFond].st + offsetsSuite[k]));
        return true;
      }
    }
    if (dans(x, y, zEcouter)) {
      modeLibre = true;
      jouer(idxFond, tierce1, tierce2, 3);
      return true;
    }
    if (dans(x, y, zRevoir)) {
      reset();
      return true;
    }
    return false;
  }

  function isHover(x, y) {
    for (let i = 0; i < demo.length; i++) {
      const bx = 246 + i * 142;
      if (x >= bx && x <= bx + 132 && y >= 146 && y <= 178) return true;
    }
    const d1 = tierce1 === 'M' ? 4 : 3;
    const d2 = tierce2 === 'M' ? 4 : 3;
    const { zT1, zT2 } = calculerPile(d1, d2);

    if (dans(x, y, zT1) || dans(x, y, zT2) || dans(x, y, zEcouter) || dans(x, y, zRevoir)) return true;
    if (naturelles.some((_, i) => dans(x, y, zNote(i)))) return true;
    return [0, 2, 4].some(k => dans(x, y, zCaseSuite(k)));
  }

  return { reset, draw, click, isHover };
})();
