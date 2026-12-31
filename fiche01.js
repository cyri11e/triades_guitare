const Fiche01 = (() => {
  const { noms, lettres, cases, freqs, freqSiVide, bleu, rouge, xCase, jouerNote, dessinerManche, dessinerPastille } = GuitareApp;
  const xNote = i => 245 + i * 98;
  const yManche = 472;
  const hManche = 114;

  let start = 0;
  let finAnimation = 0;
  let noteActive = -99;
  let activeJusqua = 0;
  let dernierCount = 0;
  let hoverPrecedent = null;
  let timersDemiTons = [];

  function freqParIndex(idx) {
    return idx === -1 ? freqSiVide : freqs[idx];
  }

  function activerNote(idx, duree = 450) {
    noteActive = idx;
    activeJusqua = millis() + duree;
    jouerNote(freqParIndex(idx));
  }

  function viderTimers() {
    timersDemiTons.forEach(id => clearTimeout(id));
    timersDemiTons = [];
  }

  function lancerSequenceDemiTons() {
    viderTimers();
    // Les 3 demi-tons mis en valeur : 7–1 grave (Si–Do), 3–4 (Mi–Fa), 7–1 aigu (Si–Do)
    const paires = [
      [-1, 0],
      [2, 3] ,
      [6, 7]
    ];
    const pasNote = 160;
    const pauseEntrePaires = 520;

    paires.forEach(([a, b], p) => {
      const base = 350 + p * (pasNote + pauseEntrePaires);
      timersDemiTons.push(setTimeout(() => activerNote(a, 320), base));
      timersDemiTons.push(setTimeout(() => activerNote(b, 420), base + pasNote));
    });
  }

  function reset() {
    viderTimers();
    start = millis();
    finAnimation = 0;
    noteActive = -99;
    activeJusqua = 0;
    dernierCount = 0;
    hoverPrecedent = null;
  }

  function segment(x1, x2, y, c, txt, above) {
    stroke(c);
    strokeWeight(3);
    line(x1, y, x2, y);
    line(x1, y - 5, x1, y + 5);
    line(x2, y - 5, x2, y + 5);
    noStroke();
    fill(c);
    textAlign(CENTER, BASELINE);
    textSize(13);
    text(txt, (x1 + x2) / 2, above ? y - 10 : y + 19);
  }

  function draw() {
    background(248);
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(28);
    text('LA GAMME MAJEURE', 525, 42);
    fill(71, 85, 105);
    textSize(16);
    text('Exemple Do majeur • corde de Si (survole ou clique sur la portée ou le manche)', 525, 72);

    fill(30);
    textAlign(LEFT, BASELINE);
    textSize(19);
    text('1. Sur la portée', 50, 122);
    stroke(60);
    strokeWeight(1.5);
    for (let k = 0; k < 5; k++) line(80, 170 + k * 20, 970, 170 + k * 20);
    noStroke();
    fill(30);
    textSize(78);
    text('𝄞', 91, 229);

    textAlign(LEFT, BASELINE);
    textSize(19);
    text('2. Sur la corde de Si', 50, 418);
    const yMid = dessinerManche(yManche, hManche);

    const maintenant = millis();
    const count = Math.min(8, 1 + Math.floor((maintenant - start) / 750));

    // Joue chaque note dès son apparition
    if (count > dernierCount) {
      dernierCount = count;
      activerNote(count - 1, 520);
    }

    // Déclenche la mise en valeur sonore des 3 demi-tons une fois l'animation terminée
    if (count === 8 && finAnimation === 0) {
      finAnimation = maintenant;
      lancerSequenceDemiTons();
    }

    for (let i = 0; i < count; i++) {
      const x = xNote(i);
      const y = 270 - i * 10;
      const estActive = noteActive === i && maintenant < activeJusqua;
      const c = i === 0 || i === 7 ? rouge : bleu;

      if (i === 0) {
        stroke(60);
        strokeWeight(1.5);
        line(x - 17, y, x + 17, y);
      }
      if (estActive) {
        noStroke();
        fill(255, 255, 255, 210);
        ellipse(x, y, 29, 22);
        noFill();
        stroke(c);
        strokeWeight(2);
        ellipse(x, y, 27, 20);
      }

      noStroke();
      fill(c);
      ellipse(x, y, 19, 14);
      stroke(c);
      strokeWeight(2);
      line(x + 9, y, x + 9, y - 36);

      noStroke();
      fill(35);
      textAlign(CENTER, BASELINE);
      textSize(18);
      text(lettres[i], x, 110);
      textSize(16);
      text(noms[i], x, 303);
      fill(c);
      textSize(21);
      text(i === 7 ? '1' : i + 1, x, 332);

      dessinerPastille(
        xCase(cases[i]), yMid, c, i === 7 ? '1' : i + 1,
        lettres[i], noms[i], yManche, hManche,
        estActive
      );
    }

    if (count === 8) {
      const pulse = 0.5 + 0.5 * Math.abs(Math.sin((maintenant - finAnimation) * 0.006));
      const px = 173;
      const py = 280;
      const siActive = noteActive === -1 && maintenant < activeJusqua;

      if (siActive) {
        noFill();
        stroke(bleu);
        strokeWeight(2);
        ellipse(px, py, 27, 20);
      }

      noStroke();
      fill(bleu);
      ellipse(px, py, 19, 14);
      stroke(bleu);
      strokeWeight(2);
      line(px + 9, py, px + 9, py - 36);
      noStroke();
      fill(35);
      textAlign(CENTER, BASELINE);
      textSize(18);
      text('B', px, 110);
      textSize(16);
      text('Si', px, 303);
      fill(bleu);
      textSize(21);
      text('7', px, 332);

      dessinerPastille(
        xCase(0), yMid, bleu, '7', 'B', 'Si', yManche, hManche,
        siActive
      );

      noFill();
      stroke(rouge);
      strokeWeight(2 + 2 * pulse);
      ellipse((px + xNote(0)) / 2, 275, xNote(0) - px + 37 + 6 * pulse, 43 + 6 * pulse);
      ellipse((xCase(0) + xCase(1)) / 2, yMid, xCase(1) - xCase(0) + 42 + 6 * pulse, 48 + 6 * pulse);
      segment(px, xNote(0), 145, rouge, '½ ton', true);
      segment(xCase(0), xCase(1), 445, rouge, '½ ton', true);
    }

    noStroke();
    fill(rouge);
    textAlign(CENTER, BASELINE);
    textSize(16);
    text('Tonique : premier degré de la gamme (Do). Le dernier Do est à l’octave.', 525, 396);

    if (count >= 2) {
      noStroke();
      fill(40);
      textAlign(CENTER, BASELINE);
      textSize(16);
      text('Les notes sont séparées par des intervalles, essentiellement des tons… (2 cases)', 525, 692);
      if (count === 8) text('… et deux demi-tons (1 case) : 3–4 et 7–1 (Si–Do).', 525, 721);

      for (let i = 0; i < count - 1; i++) {
        const demi = cases[i + 1] - cases[i] === 1;
        const c = demi ? rouge : bleu;
        const label = demi ? '½ ton' : '1 ton';
        if (demi && count === 8) {
          const pulsation = 0.5 + 0.5 * Math.abs(Math.sin((maintenant - finAnimation) * 0.006));
          const xa = xNote(i);
          const xb = xNote(i + 1);
          const ya = 270 - i * 10;
          const yb = 270 - (i + 1) * 10;
          const ma = xCase(cases[i]);
          const mb = xCase(cases[i + 1]);
          noFill();
          stroke(rouge);
          strokeWeight(2 + 2 * pulsation);
          ellipse((xa + xb) / 2, (ya + yb) / 2, xb - xa + 36 + 7 * pulsation, 43 + 7 * pulsation);
          ellipse((ma + mb) / 2, yMid, mb - ma + 43 + 7 * pulsation, 48 + 7 * pulsation);
        }
        segment(xNote(i), xNote(i + 1), demi ? 145 : 348, c, label, demi);
        segment(xCase(cases[i]), xCase(cases[i + 1]), demi ? 445 : 636, c, label, demi);
      }
    }
  }

  function cibleNote(x, y) {
    const yMid = yManche + hManche / 2;
    const count = Math.min(8, 1 + Math.floor((millis() - start) / 750));

    // Pastilles sur le manche
    if (count === 8 && dist(x, y, xCase(0), yMid) <= 22) return -1;
    for (let i = 0; i < count; i++) {
      if (dist(x, y, xCase(cases[i]), yMid) <= 22) return i;
    }

    // Notes sur la portée (tête de note + hampe)
    if (count === 8 && Math.abs(x - 173) <= 18 && y >= 240 && y <= 296) return -1;
    for (let i = 0; i < count; i++) {
      const xn = xNote(i);
      const yn = 270 - i * 10;
      if (Math.abs(x - xn) <= 18 && y >= yn - 40 && y <= yn + 16) return i;
    }

    return null;
  }

  function click(x, y) {
    const idx = cibleNote(x, y);
    if (idx === null) return false;
    viderTimers();
    activerNote(idx, 450);
    return true;
  }

  function isHover(x, y) {
    const idx = cibleNote(x, y);
    if (idx !== hoverPrecedent) {
      hoverPrecedent = idx;
      if (idx !== null) {
        viderTimers();
        activerNote(idx, 450);
      }
    }
    return idx !== null;
  }

  return { reset, draw, click, isHover };
})();
