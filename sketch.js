const scoresQuiz = {};
let ecran = 'sommaire';
let modules = {};
let catalogue = [];

function decouvrirModules() {
  return MANIFESTE.map(item => {
    let mod = null;
    try {
      mod = Function(`return typeof ${item.var} !== 'undefined' ? ${item.var} : null;`)();
    } catch (_) {}
    if (!mod) return null;
    return {
      ...item,
      mod,
      couleur: item.type === 'quiz' ? '#2563eb' : '#dc3232'
    };
  }).filter(Boolean);
}

const Sommaire = (() => {
  const zone = i => ({
    x: 85 + (i % 2) * 455,
    y: 112 + Math.floor(i / 2) * 70,
    w: 425,
    h: 64
  });

  function reset() {}

  function draw() {
    background(248);
    noStroke();
    fill(30);
    textAlign(CENTER, BASELINE);
    textSize(26);
    text('SOMMAIRE • TRIADES GUITARE', 525, 42);
    fill(71, 85, 105);
    textSize(14);
    text('Navigation libre : choisis une fiche ou un quiz optionnel.', 525, 69);
    fill('#dc3232');
    textSize(12.5);
    text('Chaque fiche inclut un manche interactif avec son au clic.', 525, 94);

    catalogue.forEach((c, i) => {
      const z = zone(i);
      const survol = mouseX >= z.x && mouseX <= z.x + z.w && mouseY >= z.y && mouseY <= z.y + z.h;
      fill(survol ? '#eff6ff' : '#ffffff');
      stroke(survol ? '#2563eb' : '#cbd5e1');
      strokeWeight(survol ? 2 : 1.2);
      rect(z.x, z.y, z.w, z.h, 9);

      noStroke();
      fill(c.couleur);
      textAlign(LEFT, BASELINE);
      textSize(9.5);
      text(c.badge, z.x + 14, z.y + 14);

      if (c.type === 'quiz' && scoresQuiz[c.id] != null) {
        const suffixe = c.mod.total ? `/${c.mod.total}` : '';
        fill('#16a34a');
        textAlign(RIGHT, BASELINE);
        text(`Dernier score : ${scoresQuiz[c.id]}${suffixe}`, z.x + z.w - 14, z.y + 14);
      }

      fill(30);
      textAlign(LEFT, BASELINE);
      textSize(14);
      text(c.titre, z.x + 14, z.y + 32);

      fill(71, 85, 105);
      textSize(10.5);
      text(c.desc, z.x + 14, z.y + 47);

      fill('#2563eb');
      textSize(10);
      text('Ouvrir →', z.x + 14, z.y + 59);
    });
  }

  function click(x, y) {
    for (let i = 0; i < catalogue.length; i++) {
      const z = zone(i);
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
        allerVers(catalogue[i].id);
        return true;
      }
    }
    return false;
  }

  function isHover(x, y) {
    return catalogue.some((_, i) => {
      const z = zone(i);
      return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
    });
  }

  return { reset, draw, click, isHover };
})();
function allerVers(cible) {
  if (!modules[cible]) return;
  ecran = cible;
  if (modules[ecran].reset) modules[ecran].reset();
  actualiser();
}

function setup() {
  catalogue = decouvrirModules();
  modules = { sommaire: Sommaire };

  const navEl = document.querySelector('nav');
  if (navEl) {
    navEl.innerHTML = '';
    const b0 = document.createElement('button');
    b0.dataset.ecran = 'sommaire';
    b0.textContent = 'Sommaire';
    b0.onclick = () => allerVers('sommaire');
    navEl.appendChild(b0);
  }

  catalogue.forEach(item => {
    modules[item.id] = item.mod;
    if (navEl) {
      const b = document.createElement('button');
      b.dataset.ecran = item.id;
      b.textContent = item.nav;
      b.onclick = () => allerVers(item.id);
      navEl.appendChild(b);
    }
  });

  const c = createCanvas(1050, Math.max(750, 140 + Math.ceil(catalogue.length / 2) * 70));
  c.parent('canvas');
  textFont('Arial');

  const replay = document.getElementById('replay');
  if (replay) replay.onclick = () => modules[ecran]?.reset?.();

  allerVers('sommaire');
}

function draw() {
  if (!modules[ecran]) return;
  modules[ecran].draw();
  const hover = modules[ecran].isHover && modules[ecran].isHover(mouseX, mouseY);
  cursor(hover ? 'pointer' : 'default');
}

function mousePressed() {
  if (!modules[ecran]) return;
  if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return;
  if (modules[ecran].click) modules[ecran].click(mouseX, mouseY);
}

function mouseDragged() {
  if (!modules[ecran]) return;
  if (modules[ecran].drag) modules[ecran].drag(mouseX, mouseY);
}

function mouseReleased() {
  if (!modules[ecran]) return;
  if (modules[ecran].release) modules[ecran].release();
}

function actualiser() {
  document.querySelectorAll('nav button').forEach(el => {
    el.classList.toggle('active', el.dataset.ecran === ecran);
  });

  const replay = document.getElementById('replay');
  if (replay) replay.style.display = ecran !== 'sommaire' ? '' : 'none';

  const item = catalogue.find(x => x.id === ecran);
  const statusEl = document.getElementById('status');
  if (statusEl) {
    if (!item) {
      statusEl.textContent = 'Accès libre aux fiches et aux quiz optionnels';
    } else if (item.type === 'quiz') {
      const suffixe = item.mod.total ? `/${item.mod.total}` : '';
      statusEl.textContent =
        scoresQuiz[item.id] != null
          ? `Quiz ${item.num} (optionnel) • dernier score : ${scoresQuiz[item.id]}${suffixe}`
          : `Quiz ${item.num} (optionnel)`;
    } else {
      statusEl.textContent = item.statut || '';
    }
  }

  const box = document.getElementById('resume');
  if (box) {
    const res = item
      ? item.resume || RESUMES[item.num]
      : {
          titre: 'Parcours libre — Triades guitare',
          points: [
            'Accède directement aux fiches ou aux quiz d’entraînement dans l’ordre que tu veux : <strong>aucun quiz n’est obligatoire</strong>.',
            'Sur chaque fiche, clique sur les pastilles du manche (corde de Si) pour écouter la hauteur de chaque note.'
          ]
        };

    if (!res) {
      box.style.display = 'none';
    } else {
      box.style.display = '';
      const entete = res.titre ? `<h2>${res.titre}</h2>` : '';
      box.innerHTML = `${entete}<ul>${res.points.map(p => `<li>${p}</li>`).join('')}</ul>`;
    }
  }
}
