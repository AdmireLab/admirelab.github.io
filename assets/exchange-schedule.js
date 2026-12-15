(() => {
  'use strict';

  // Add bookings by Beijing date, for example:
  // '2026-12-17': { name: 'Guest Name', scholar: 'https://scholar.google.com/citations?user=PROFILE_ID' }
  const bookings = {
    '2026-12-18': { name: 'Xinbiao Wang', scholar: 'https://scholar.google.com/citations?user=MLE3GekAAAAJ' },
    '2027-01-15': { name: 'Siyuan Liang', scholar: 'https://scholar.google.com/citations?user=YR3JifsAAAAJ' }
  };
  const root = document.getElementById('exchange-schedule-months');
  if (!root) return;

  const beijing = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const monthName = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC', month: 'long', year: 'numeric'
  });
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  let lastDate = '';

  function dateKey(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function weekKey(key) {
    const date = new Date(`${key}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
    return dateKey(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  }

  // Include bookings outside the displayed months so boundary weeks stay locked.
  const bookedWeeks = new Set(Object.keys(bookings).map(weekKey));

  function render() {
    const parts = Object.fromEntries(beijing.formatToParts(new Date()).map(part => [part.type, part.value]));
    const today = `${parts.year}-${parts.month}-${parts.day}`;
    if (today === lastDate) return;
    lastDate = today;
    const months = document.createDocumentFragment();

    for (let offset = 0; offset < 2; offset++) {
      const start = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1 + offset, 1));
      const year = start.getUTCFullYear();
      const month = start.getUTCMonth();
      const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
      const leading = (start.getUTCDay() + 6) % 7;
      const card = document.createElement('article');
      card.className = 'schedule-month';
      const heading = document.createElement('h4');
      heading.id = `schedule-month-${offset}`;
      heading.textContent = monthName.format(start);
      card.append(heading);
      const table = document.createElement('table');
      table.className = 'schedule-table';
      table.setAttribute('aria-labelledby', heading.id);
      const head = table.createTHead().insertRow();
      weekdays.forEach(day => {
        const cell = document.createElement('th');
        cell.scope = 'col';
        cell.textContent = day;
        head.append(cell);
      });
      const body = table.createTBody();
      // Six rows keep both month cards aligned, including months spanning six weeks.
      for (let slot = 0; slot < 42; slot++) {
        if (slot % 7 === 0) body.insertRow();
        const cell = body.lastElementChild.insertCell();
        const day = slot - leading + 1;
        if (day < 1 || day > length) {
          cell.className = 'schedule-empty';
          continue;
        }
        const key = dateKey(year, month, day);
        const eligible = slot % 7 === 3 || slot % 7 === 4;
        const booking = bookings[key];
        const unavailable = !booking && bookedWeeks.has(weekKey(key));
        const past = key < today;
        const state = past ? 'past' : booking ? 'booked' : unavailable ? 'unavailable' : eligible ? 'available' : 'closed';
        cell.className = `schedule-day schedule-day--${state}`;
        if (unavailable) cell.classList.add('schedule-day--unavailable');
        cell.dataset.date = key;
        const label = document.createElement('time');
        label.dateTime = key;
        label.textContent = day;
        cell.append(label);
        const status = document.createElement('span');
        status.className = 'schedule-status';
        if (booking) {
          const link = document.createElement('a');
          link.textContent = booking.name;
          const url = new URL(booking.scholar);
          if (url.protocol === 'https:' && url.hostname === 'scholar.google.com') {
            link.href = url.href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
          }
          link.setAttribute('aria-label', `${booking.name} — Google Scholar`);
          status.append(link);
        } else if (unavailable) {
          status.textContent = 'Unavailable';
        } else if (state === 'available') {
          status.textContent = 'Available';
        }
        cell.append(status);
        const description = booking ? `Booked by ${booking.name}` : unavailable ? 'Unavailable: another talk is scheduled this week' : past ? 'Past date' : eligible ? 'Available' : 'No appointments';
        cell.setAttribute('aria-label', `${key}: ${description}`);
        if (key === today) {
          label.setAttribute('aria-current', 'date');
          cell.classList.add('schedule-day--today');
        }
      }
      card.append(table);
      months.append(card);
    }
    root.replaceChildren(months);
    document.getElementById('schedule-today').textContent = `Today: ${today} · Beijing time (UTC+8)`;
  }

  render();
  setInterval(render, 30000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) render();
  });
})();
