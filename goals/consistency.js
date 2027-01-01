'use strict';

(() => {
  const goals = document.querySelector('section.collection');
  if (!goals || goals.nextElementSibling?.id !== 'firsts') return;
  const endpoint = 'https://rh-consistency-2027.pages.dev/v1/summary';

  // Avoid fetching or changing the layout while the map is open.
  function onGoals(callback) {
    if (!goals.hidden) return callback();
    const observer = new MutationObserver(() => {
      if (goals.hidden) return;
      observer.disconnect();
      callback();
    });
    observer.observe(goals, {attributes:true, attributeFilter:['hidden']});
  }

  function valid(data) {
    if (data?.year !== 2027 || typeof data.through !== 'string' ||
        !/^2027-\d{2}-\d{2}$/.test(data.through)) return false;
    const day = Date.parse(data.through);
    if (!Number.isFinite(day) || new Date(day).toISOString().slice(0,10) !== data.through) return false;
    const elapsed = 1 + (day - Date.UTC(2027,0,1)) / 86400000;
    const {nights, trackedNights, workoutDays} = data;
    return [nights, trackedNights, workoutDays].every(n => Number.isInteger(n) && n >= 0 && n <= elapsed)
      && nights <= trackedNights && (trackedNights > 0 || workoutDays > 0);
  }

  const icons = {
    sleep: 'M20.3 14.3A8.8 8.8 0 0 1 9.7 3.7a8.8 8.8 0 1 0 10.6 10.6Z M16.8 2.5v5.2m-2.6-2.6h5.2 M20.5 8.4v2.8m-1.4-1.4h2.8',
    training: 'm8 16 8-8 M2.8 13l8.2 8.2m-9-5 6 6 M13 2.8l8.2 8.2m-5-9 6 6 M3.6 20.4l.9-.9m15-15 .9-.9'
  };

  function measure(kind, amount, label) {
    const line = document.createElement('p');
    line.className = 'whoop-' + kind;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    path.setAttribute('d', icons[kind]);
    svg.append(path);
    const number = document.createElement('strong');
    number.textContent = amount;
    const text = document.createElement('span');
    text.textContent = label;
    line.append(svg, number, ' ', text);
    return line;
  }

  function render({through, nights, trackedNights, workoutDays}) {
    const band = document.createElement('section');
    band.id = 'whoop-summary';
    band.setAttribute('aria-labelledby','whoop-source');
    const source = document.createElement('div');
    const title = document.createElement('h2');
    title.id = 'whoop-source';
    title.textContent = 'WHOOP';
    const stamp = document.createElement('time');
    stamp.dateTime = through;
    stamp.textContent = 'Through ' + new Intl.DateTimeFormat('en-US', {
      month:'short', day:'numeric', year:'numeric', timeZone:'UTC'
    }).format(Date.parse(through));
    source.append(title, stamp);
    band.append(source);
    if (trackedNights) {
      band.append(measure('sleep', nights + ' of ' + trackedNights,
        (trackedNights === 1 ? 'tracked night' : 'tracked nights') + ' with 8h+ sleep'));
    }
    band.append(measure('training', workoutDays, workoutDays === 1 ? 'workout day' : 'workout days'));
    goals.after(band);
  }

  onGoals(async () => {
    try {
      const response = await fetch(endpoint, {
        credentials:'omit', referrerPolicy:'no-referrer', redirect:'error', signal:AbortSignal.timeout(8000)
      });
      if (!response.ok || response.status === 204) return;
      const data = await response.json();
      if (valid(data)) onGoals(() => render(data));
    } catch { /* The optional summary stays absent when data is unavailable. */ }
  });
})();
