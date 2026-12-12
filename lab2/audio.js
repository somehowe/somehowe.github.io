// A quiet, opt-in chord built entirely from oscillators.
export function setupAudio(motion) {
  let reduced = motion.matches;
  const sound = document.querySelector('.sound'),
    bars = sound.querySelector('path');
  const resting = bars.getAttribute('d');
  if (!window.AudioContext) {
    sound.hidden = true;
    return () => {};
  }
  let audio,
    volume,
    enabled = false,
    pulse,
    fade;
  function chime(hz) {
    if (!enabled || audio.state !== 'running') return;
    const osc = audio.createOscillator(),
      env = audio.createGain(),
      t = audio.currentTime;
    osc.frequency.value = hz;
    osc.connect(env);
    env.connect(volume);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.09, t + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 3);
    osc.start();
    osc.stop(t + 3);
  }
  function draw() {
    if (!enabled || reduced || document.hidden) return;
    const t = audio.currentTime;
    bars.setAttribute(
      'd',
      Array.from({ length: 6 }, (_, i) => {
        const v = 2 + Math.abs(Math.sin(t * (3 + i * 0.42) + i)) * 7;
        return 'M' + (3 + 5 * i) + ' ' + (12 - v) + 'v' + 2 * v;
      }).join(''),
    );
    pulse = requestAnimationFrame(draw);
  }
  function update() {
    cancelAnimationFrame(pulse);
    clearTimeout(fade);
    bars.setAttribute('d', resting);
    if (!audio) return;
    const active = enabled && !document.hidden;
    volume.gain.setTargetAtTime(active ? 0.46 : 0, audio.currentTime, 0.09);
    sound.title = enabled ? 'Turn sound off' : 'Turn sound on';
    sound.querySelector('span').textContent = enabled ? 'Sound on' : 'Sound off';
    sound.setAttribute('aria-pressed', enabled);
    if (active) {
      audio
        .resume()
        .then(() => chime(440))
        .catch(() => {
          enabled = false;
          update();
        });
      draw();
    } else if (document.hidden) audio.suspend();
    else fade = setTimeout(() => audio.suspend(), 580);
  }
  sound.onclick = () => {
    if (!audio) {
      audio = new AudioContext();
      volume = audio.createGain();
      volume.gain.value = 0;
      volume.connect(audio.destination);
      [110, 164.81, 220.3, 246.94, 329.63].forEach((hz, i) => {
        const tone = audio.createOscillator(),
          trem = audio.createOscillator(),
          gate = audio.createGain(),
          depth = audio.createGain();
        tone.frequency.value = hz;
        gate.gain.value = 0.05 / (1 + i * 0.3);
        trem.frequency.value = 0.08 + 0.025 * i;
        depth.gain.value = gate.gain.value * 0.65;
        trem.connect(depth);
        depth.connect(gate.gain);
        tone.connect(gate);
        gate.connect(volume);
        tone.start();
        trem.start();
      });
    }
    enabled = !enabled;
    update();
  };
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', (event) => {
    reduced = event.matches;
    update();
  });
  return chime;
}
