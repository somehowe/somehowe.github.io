// Everything below the masthead can work without WebGL or network access.
// Only the launch link navigates to the game, so a visit never loads two 3D scenes.
export function setupPortfolio({ showCampus, refresh }) {
  const $ = (s) => document.querySelector(s);
  const figures = [...document.querySelectorAll('.gallery figure')];
  const places = [...document.querySelectorAll('.places button')];
  const prompts = ['Play at Dana Porter', 'Play at the Plaza', 'Start in flight'];
  const launch = $('#launch');
  places.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      places.forEach((el, j) => {
        el.setAttribute('aria-pressed', i === j);
        figures[j].hidden = i !== j;
      });
      launch.hash = figures[i].dataset.start;
      launch.querySelector('span').textContent = prompts[i];
    });
  });
  $('#show-map').onclick = showCampus;
  for (const button of document.querySelectorAll('.credits-link')) {
    button.onclick = () => $('#credits').showModal();
  }
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.onclose = refresh;
    dialog.onclick = (e) => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      )
        dialog.close();
    };
  }
  const clock = $('#clock');
  const localTime = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Toronto',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  let tick;
  function updateClock() {
    clearTimeout(tick);
    if (document.hidden) return;
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = localTime.format(now);
    tick = setTimeout(updateClock, 60050 - (Date.now() % 60000));
  }
  updateClock();
  document.addEventListener('visibilitychange', updateClock);

  let copyTimeout;
  $('#copy-email').onclick = async () => {
    const status = $('.email span'),
      address = $('.email a');
    try {
      await navigator.clipboard.writeText(address.textContent);
      status.textContent = 'Email copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Email selected. Use your device’s Copy command.';
    }
    clearTimeout(copyTimeout);
    copyTimeout = setTimeout(() => {
      status.textContent = '';
    }, 3500);
  };
}
