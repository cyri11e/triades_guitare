const GuitareApp = (() => {
  const noms = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'];
  const lettres = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'];
  const cases = [1, 3, 5, 6, 8, 10, 12, 13];;
  const freqs = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
  const freqSiVide = 246.94;
  const bleu = '#2878c8';
  const rouge = '#dc3232';
  const vert = '#16a34a';
  const violet = '#7c3aed';
  const xCase = f => (f === 0 ? 84 : 105 + (f - 0.5) * 65);

  let audioCtx = null;
  function jouerNote(freq) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + 0.75);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.9);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.92);
      osc2.stop(now + 0.92);
    } catch (_) {}
  }

  function dessinerManche(yTop, hauteur) {
    const yMid = yTop + hauteur / 2;
    noStroke();
    fill('#d7b17a');
    rect(70, yTop, 925, hauteur, 8);
    fill('#c69d64');
    rect(70, yTop, 35, hauteur, 8, 0, 0, 8);
    stroke(85);
    strokeWeight(2);
    line(70, yMid, 995, yMid);
    stroke(35);
    strokeWeight(7);
    line(105, yTop, 105, yTop + hauteur);
    stroke(120);
    strokeWeight(2);
    for (let f = 1; f <= 13; f++) {
      line(105 + f * 65, yTop, 105 + f * 65, yTop + hauteur);
    }
    noStroke();
    fill(55);
    textAlign(CENTER, BASELINE);
    textSize(13);
    text('0', xCase(0), yTop + hauteur + 20);
    for (let f = 1; f <= 13; f++) {
      text(f, xCase(f), yTop + hauteur + 20);
    }
    return yMid;
  }

  function dessinerPastille(x, yMid, couleur, degre, lettre, nom, yTop, hauteur, active) {
    noStroke();
    if (active) {
      fill(255, 255, 255, 190);
      circle(x, yMid, 42);
    }
    fill(couleur);
    circle(x, yMid, 34);
    fill('white');
    textAlign(CENTER, CENTER);
    textSize(16);
    text(degre, x, yMid + 0.5);
    textAlign(CENTER, BASELINE);
    fill(30);
    textSize(16);
    text(lettre, x, yTop - 8);
    textSize(13);
    text(nom, x, yTop + hauteur - 8);
  }

  function creerQuiz(titre, questions, onScore) {
    let choix = Array(questions.length).fill(-1);
    let corrige = false;
    let message = 'Quiz facultatif : réponds à ton rythme puis vérifie.';

    function geometrie() {
      const nb = Math.max(1, questions.length);
      const yZoneHaut = 104;
      const yZoneBas = 648;
      const pas = Math.min(132, (yZoneBas - yZoneHaut) / nb);
      const decQ = Math.round(Math.min(16, pas * 0.16));
      const hBtn = Math.round(Math.max(36, Math.min(50, pas - decQ - 16)));
      const tailleQ = pas >= 100 ? 16.5 : pas >= 82 ? 15 : 13.5;
      const tailleOpt = hBtn >= 44 ? 13.5 : 12.5;
      return { yZoneHaut, pas, decQ, hBtn, tailleQ, tailleOpt, yBarre: 668 };
    }

    function reset() {
      choix = Array(questions.length).fill(-1);
      corrige = false;
      message = 'Quiz facultatif : réponds à ton rythme puis vérifie.';
    }

    function draw() {
      const g = geometrie();
      background(248);
      noStroke();
      fill(30);
      textAlign(CENTER, BASELINE);
      textSize(26);
      text(titre, 525, 44);
      fill(71, 85, 105);
      textSize(14.5);
      text('Facultatif — aucune note minimale requise pour naviguer entre les fiches.', 525, 72);

      questions.forEach((q, i) => {
        const y = g.yZoneHaut + i * g.pas + g.decQ;
        const yy = y + 12;
        const nbOpts = q.o.length;
        const gap = 16;
        const largeurTotale = 910;
        const wBtn = (largeurTotale - gap * (nbOpts - 1)) / nbOpts;

        noStroke();
        textAlign(LEFT, BASELINE);
        fill(30);
        textSize(g.tailleQ);
        text(`${i + 1}. ${q.q}`, 70, y);

        q.o.forEach((opt, j) => {
          const x = 70 + j * (wBtn + gap);
          const sel = choix[i] === j;
          let bg = sel ? '#bfdbfe' : '#e5e7eb';
          let bd = sel ? '#2563eb' : '#cbd5e1';

          if (corrige) {
            if (j === q.a) {
              bg = '#dcfce7';
              bd = '#16a34a';
            } else if (sel && j !== q.a) {
              bg = '#fee2e2';
              bd = '#dc2626';
            }
          }

          fill(bg);
          stroke(bd);
          strokeWeight(sel || (corrige && j === q.a) ? 2 : 1);
          rect(x, yy, wBtn, g.hBtn, 8);

          noStroke();
          fill(30);
          rectMode(CENTER);
          textAlign(CENTER, CENTER);
          textSize(g.tailleOpt);
          text(opt, x + wBtn / 2, yy + g.hBtn / 2, wBtn - 20, g.hBtn - 6);
          rectMode(CORNER);
        });
      });

      noStroke();
      fill('#2563eb');
      rect(70, g.yBarre, 195, 44, 8);
      fill('white');
      textAlign(CENTER, CENTER);
      textSize(15);
      text('Vérifier mes réponses', 167.5, g.yBarre + 22);

      fill('#e2e8f0');
      rect(280, g.yBarre, 145, 44, 8);
      fill(30);
      text('Réinitialiser', 352.5, g.yBarre + 22);

      fill(30);
      textAlign(LEFT, CENTER);
      textSize(15);
      text(message, 445, g.yBarre + 22);
    }

    function click(x, y) {
      const g = geometrie();
      for (let i = 0; i < questions.length; i++) {
        const top = g.yZoneHaut + i * g.pas + g.decQ + 12;
        if (y >= top && y <= top + g.hBtn) {
          const nbOpts = questions[i].o.length;
          const gap = 16;
          const wBtn = (910 - gap * (nbOpts - 1)) / nbOpts;
          for (let j = 0; j < nbOpts; j++) {
            const left = 70 + j * (wBtn + gap);
            if (x >= left && x <= left + wBtn) {
              choix[i] = j;
              corrige = false;
              message = '';
              return true;
            }
          }
        }
      }
      if (x >= 70 && x <= 265 && y >= g.yBarre && y <= g.yBarre + 44) {
        const repondues = choix.filter(v => v >= 0).length;
        if (repondues === 0) {
          message = 'Choisis au moins une réponse avant de vérifier.';
          return true;
        }
        const score = questions.reduce((n, q, i) => n + (choix[i] === q.a ? 1 : 0), 0);
        corrige = true;
        message = `Score : ${score}/${questions.length} (vert = bonne réponse, rouge = erreur).`;
        if (onScore) onScore(score, questions.length);
        return true;
      }
      if (x >= 280 && x <= 425 && y >= g.yBarre && y <= g.yBarre + 44) {
        reset();
        return true;
      }
      return false;
    }

    function isHover(x, y) {
      const g = geometrie();
      for (let i = 0; i < questions.length; i++) {
        const top = g.yZoneHaut + i * g.pas + g.decQ + 12;
        if (y >= top && y <= top + g.hBtn) {
          const nbOpts = questions[i].o.length;
          const gap = 16;
          const wBtn = (910 - gap * (nbOpts - 1)) / nbOpts;
          for (let j = 0; j < nbOpts; j++) {
            const left = 70 + j * (wBtn + gap);
            if (x >= left && x <= left + wBtn) return true;
          }
        }
      }
      return y >= g.yBarre && y <= g.yBarre + 44 && ((x >= 70 && x <= 265) || (x >= 280 && x <= 425));
    }

    return { reset, draw, click, isHover };
  }

  return {
    noms, lettres, cases, freqs, freqSiVide,
    bleu, rouge, vert, violet, xCase,
    jouerNote, dessinerManche, dessinerPastille, creerQuiz
  };
})();
