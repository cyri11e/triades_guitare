const MoteurGuitare = (() => {
  let audioCtx = null;
  let busMaster = null;
  const cacheCordes = new Map();
  const voixActives = new Map(); // noteMidi -> tableau de { src, gain }

  const midiVersFreq = note => 440 * Math.pow(2, (note - 69) / 12);

  function creerReverbPiece(duree = 1.1, declin = 3.2) {
    const sr = audioCtx.sampleRate;
    const taille = Math.floor(sr * duree);
    const ir = audioCtx.createBuffer(2, taille, sr);

    for (let ch = 0; ch < 2; ch++) {
      const canal = ir.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < taille; i++) {
        const env = Math.pow(1 - i / taille, declin);
        const bruit = Math.random() * 2 - 1;
        prev = 0.72 * prev + 0.28 * bruit;
        canal[i] = prev * env;
      }
    }
    return ir;
  }

  function init() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();

      const corps = audioCtx.createBiquadFilter();
      corps.type = 'peaking';
      corps.frequency.setValueAtTime(190, audioCtx.currentTime);
      corps.Q.setValueAtTime(1.0, audioCtx.currentTime);
      corps.gain.setValueAtTime(4.0, audioCtx.currentTime);

      const douceur = audioCtx.createBiquadFilter();
      douceur.type = 'lowpass';
      douceur.frequency.setValueAtTime(2600, audioCtx.currentTime);

      const dryGain = audioCtx.createGain();
      dryGain.gain.setValueAtTime(0.88, audioCtx.currentTime);

      const reverb = audioCtx.createConvolver();
      reverb.buffer = creerReverbPiece(1.1, 3.2);

      const wetGain = audioCtx.createGain();
      wetGain.gain.setValueAtTime(0.16, audioCtx.currentTime);

      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-10, audioCtx.currentTime);
      comp.knee.setValueAtTime(12, audioCtx.currentTime);
      comp.ratio.setValueAtTime(12, audioCtx.currentTime);
      comp.attack.setValueAtTime(0.003, audioCtx.currentTime);
      comp.release.setValueAtTime(0.15, audioCtx.currentTime);

      busMaster = audioCtx.createGain();
      busMaster.gain.setValueAtTime(0.75, audioCtx.currentTime);

      busMaster.connect(corps);
      corps.connect(douceur);
      douceur.connect(dryGain);
      douceur.connect(reverb);
      reverb.connect(wetGain);
      dryGain.connect(comp);
      wetGain.connect(comp);
      comp.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  function creerBufferCorde(freq) {
    const cle = Math.round(freq * 10);
    if (cacheCordes.has(cle)) return cacheCordes.get(cle);

    const sr = audioCtx.sampleRate;
    const duree = 1.65;
    const taille = Math.floor(sr * duree);
    const buffer = audioCtx.createBuffer(1, taille, sr);
    const data = buffer.getChannelData(0);

    const periode = Math.max(2, Math.round(sr / freq));
    const ligne = new Float32Array(periode);

    let prev = 0;
    for (let i = 0; i < periode; i++) {
      const bruit = Math.random() * 2 - 1;
      prev = 0.8 * prev + 0.2 * bruit;
      ligne[i] = prev;
    }

    const amortissement = freq < 200 ? 0.996 : freq < 400 ? 0.9948 : 0.993;
    let idx = 0;
    let precedent = 0;
    for (let n = 0; n < taille; n++) {
      const courant = ligne[idx];
      const filtre = 0.5 * (courant + precedent) * amortissement;
      precedent = courant;
      ligne[idx] = filtre;
      data[n] = courant;
      idx = (idx + 1) % periode;
    }

    let pic = 0;
    for (let n = 0; n < taille; n++) {
      const v = Math.abs(data[n]);
      if (v > pic) pic = v;
    }
    const echelle = pic > 0 ? 0.85 / pic : 1;
    for (let n = 0; n < taille; n++) data[n] *= echelle;

    cacheCordes.set(cle, buffer);
    return buffer;
  }

  function jouerFreq(freq, velocite = 100, cleVoix = null) {
    try {
      init();
      const now = audioCtx.currentTime;
      const vel = Math.max(0.05, Math.min(1, velocite / 127));

      const src = audioCtx.createBufferSource();
      src.buffer = creerBufferCorde(freq);
      src.detune.setValueAtTime((Math.random() - 0.5) * 4, now);

      const brillance = audioCtx.createBiquadFilter();
      brillance.type = 'lowpass';
      brillance.frequency.setValueAtTime(1100 + vel * 2100, now);

      const gain = audioCtx.createGain();
      const niveau = 0.26 * vel;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(niveau, now + 0.008);
      gain.gain.setValueAtTime(niveau, now + 1.38);
      gain.gain.linearRampToValueAtTime(0, now + 1.63);

      src.connect(brillance);
      brillance.connect(gain);
      gain.connect(busMaster);

      if (cleVoix !== null) {
        const voix = { src, gain };
        const liste = voixActives.get(cleVoix) || [];
        liste.push(voix);
        voixActives.set(cleVoix, liste);
        src.onended = () => {
          const restant = (voixActives.get(cleVoix) || []).filter(v => v !== voix);
          if (restant.length) voixActives.set(cleVoix, restant);
          else voixActives.delete(cleVoix);
        };
      }

      src.start(now);
      src.stop(now + 1.65);
    } catch (_) {}
  }

  function noteOn(noteMidi, velocite = 100) {
    if (velocite <= 0) {
      noteOff(noteMidi);
      return;
    }
    jouerFreq(midiVersFreq(noteMidi), velocite, noteMidi);
  }

  function noteOff(noteMidi) {
    const liste = voixActives.get(noteMidi);
    if (!liste || !audioCtx) return;
    const now = audioCtx.currentTime;
    liste.forEach(({ src, gain }) => {
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
        gain.gain.linearRampToValueAtTime(0, now + 0.045);
        src.stop(now + 0.05);
      } catch (_) {}
    });
    voixActives.delete(noteMidi);
  }

  function toutCouper() {
    Array.from(voixActives.keys()).forEach(note => noteOff(note));
  }

  function recevoirMessage(data) {
    if (!data || data.length < 2) return;
    const cmd = data[0] & 0xf0;
    const d1 = data[1];
    const d2 = data.length > 2 ? data[2] : 0;

    if (cmd === 0x90) noteOn(d1, d2);
    else if (cmd === 0x80) noteOff(d1);
    else if (cmd === 0xb0 && (d1 === 120 || d1 === 123)) toutCouper();
  }

  return { midiVersFreq, jouerFreq, noteOn, noteOff, toutCouper, recevoirMessage };
})();
