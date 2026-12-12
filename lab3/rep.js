/**
 * Sidecar rows from a synthetic 30 fps animation. Each row is shoulder
 * height (cm), elbow angle (degrees), then six projected (x,y) joints
 * from hand to ankle in the 768 × 896 source frame.
 */
export async function setupRep(root) {
  const $ = (selector) => root.querySelector(selector);
  const video = $('video');
  const range = $('input');
  const play = $('.rep-play');
  const rate = $('.rep-rate');
  const overlay = $('.rep-overlay');
  const pose = $('.pose-button');
  const phases = [...root.querySelectorAll('.rep-stages button')];
  const fps = 30;
  const starts = [0, 16, 41, 58, 78, 95];
  const targets = [0, 31, 49, 67, 84, 124];
  const posterFrame = 49;
  const note = $('.rep-note');
  let failed = false;
  const fail = () => {
    failed = true;
    root.classList.add('rep-fallback');
    video.controls = true;
    note.textContent = 'Animated muscle-up · Joint tracking unavailable';
  };
  video.addEventListener('error', fail);
  try {
    const response = await fetch(new URL('rep.json', import.meta.url));
    if (!response.ok) return fail();
    const frames = await response.json();
    const last = frames.length - 1;
    if (failed || last !== Number(range.max)) return fail();
    const xy = (i) => [4 + (224 * i) / last, 41 - frames[i][0] * 0.52];
    $('.rep-curve polyline').setAttribute('points', frames.map((_, i) => xy(i).join(',')).join(' '));
    const markers = Array.from({ length: 6 }, () => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('r', '9');
      overlay.querySelector('g').append(circle);
      return circle;
    });
    let current = -1;
    function show(index) {
      const i = Math.max(0, Math.min(last, index));
      if (i === current) return;
      current = i;
      const [height, angle, ...coords] = frames[i];
      const phase = starts.reduce((best, start, k) => (i >= start ? k : best), 0);
      const name = phases[phase].textContent;
      range.value = i;
      range.setAttribute('aria-valuetext', name + ', ' + (i / fps).toFixed(2) + ' seconds');
      $('#rep-phase').textContent = name;
      $('#rep-count').textContent = i >= starts[4] ? '1' : '0';
      $('#rep-angle').textContent = angle + '°';
      $('#rep-lift').textContent = (height > 0 ? '+' : '') + height + ' cm';
      $('#rep-time').textContent = (i / fps).toFixed(2) + 's';
      phases.forEach((b, k) => b.setAttribute('aria-pressed', String(k === phase)));
      const [x, y] = xy(i);
      $('.rep-curve circle').setAttribute('cx', x);
      $('.rep-curve circle').setAttribute('cy', y);
      $('.rep-curve line').setAttribute('x1', x);
      $('.rep-curve line').setAttribute('x2', x);
      markers.forEach((circle, k) => {
        circle.setAttribute('cx', coords[2 * k]);
        circle.setAttribute('cy', coords[2 * k + 1]);
      });
      $('.rep-joints').setAttribute('points', coords.join(' '));
      $('.rep-path').setAttribute(
        'points',
        frames
          .slice(Math.max(0, i - 33), i + 1)
          .map((row) => row.slice(6, 8).join(','))
          .join(' '),
      );
    }
    video.controls = false;
    let fresh = true;
    let handle;
    function update() {
      const playing = !video.paused;
      play.textContent = playing ? 'Pause' : video.ended ? 'Replay' : 'Play';
      cancelAnimationFrame(handle);
      if (!fresh) show(Math.floor(video.currentTime * fps + 0.001));
      if (playing) handle = requestAnimationFrame(update);
    }
    function seek(i) {
      fresh = false;
      video.pause();
      if (video.preload === 'none') {
        video.preload = 'auto';
        if (!video.readyState) video.load();
      }
      video.currentTime = (i + 0.25) / fps;
      show(i);
    }
    video.addEventListener('loadedmetadata', () => {
      if (!fresh && video.paused) video.currentTime = (current + 0.25) / fps;
    });
    video.addEventListener('play', update);
    video.addEventListener('pause', update);
    video.addEventListener('ended', update);
    video.addEventListener('seeked', update);
    async function toggle() {
      if (!video.paused) {
        video.pause();
        return;
      }
      if (fresh || video.ended || current === last) seek(0);
      try {
        await video.play();
      } catch (e) {
        if (e.name !== 'AbortError') fail();
      }
    }
    play.onclick = toggle;
    video.onclick = () => {
      if (!failed) toggle();
    };
    range.oninput = () => seek(range.valueAsNumber);
    phases.forEach((button, i) => (button.onclick = () => seek(targets[i])));
    pose.onclick = () => {
      const visible = pose.getAttribute('aria-pressed') !== 'true';
      pose.setAttribute('aria-pressed', String(visible));
      overlay.classList.toggle('off', !visible);
    };
    rate.onclick = () => {
      video.playbackRate = video.playbackRate === 1 ? 0.5 : 1;
      rate.setAttribute('aria-pressed', String(video.playbackRate === 0.5));
    };
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    }).observe(root);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) video.pause();
    });
    show(posterFrame);
    root.classList.add('rep-ready');
  } catch {
    fail();
  }
}
