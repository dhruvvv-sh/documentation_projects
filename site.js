(() => {
  const root = document.documentElement;
  const toggle = document.querySelector('[data-theme-toggle]');
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  function updateToggle() {
    const dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    toggle.setAttribute('title', dark ? 'Switch to light mode' : 'Switch to dark mode');
    toggle.textContent = dark ? '☀' : '☾';
  }
  updateToggle();
  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (_) {}
    updateToggle();
  });
  systemTheme.addEventListener('change', (event) => {
    try { if (localStorage.getItem('theme')) return; } catch (_) {}
    root.dataset.theme = event.matches ? 'dark' : 'light';
    updateToggle();
  });
  const days = [
    { date: 'Sunday, Nov 20', note: 'A little time off the clock.', events: [['Slow morning', '9:00 – 10:00 AM', 'No rush', 'blue'], ['A long walk', '11:00 – 11:45 AM', 'Fresh air helps', 'green'], ['Lunch break', '12:00 – 1:00 PM', '', 'yellow']] },
    { date: 'Monday, Nov 21', note: 'A good day to get started.', events: [['Focus time', '9:30 – 10:30 AM', 'Make some progress', 'blue'], ['Catch up', '11:00 – 11:45 AM', 'Good conversations', 'green'], ['Lunch break', '12:00 – 1:00 PM', '', 'yellow']] },
    { date: 'Tuesday, Nov 22', note: 'A little momentum goes a long way.', events: [['Make things', '9:00 – 10:00 AM', 'One thing at a time', 'blue'], ['Coffee break', '11:00 – 11:30 AM', 'Refill and reset', 'green'], ['Lunch break', '12:00 – 1:00 PM', '', 'yellow']] },
    { date: 'Wednesday, Nov 23', note: 'Halfway there. Nice work.', events: [['Deep work', '9:00 – 10:00 AM', 'Do not disturb', 'blue'], ['Share ideas', '11:00 – 11:45 AM', 'Think out loud', 'green'], ['Lunch break', '12:00 – 1:00 PM', '', 'yellow']] },
    { date: 'Thursday, Nov 24', note: 'Making space for the good stuff.', events: [['A fresh start', '9:00 – 10:00 AM', 'See what happens', 'blue'], ['Check in', '11:00 – 11:45 AM', 'Say hello', 'green'], ['Lunch break', '12:00 – 1:00 PM', '', 'yellow']] }
  ];
  const dayButtons = document.querySelectorAll('[data-day]');
  dayButtons.forEach(button => button.addEventListener('click', () => {
    const day = days[Number(button.dataset.day)];
    dayButtons.forEach(item => {
      const selected = item === button;
      item.classList.toggle('selected-day', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    document.querySelector('[data-calendar-date]').textContent = day.date;
    document.querySelector('[data-calendar-feedback]').textContent = day.note;
    const grid = document.querySelector('[data-calendar-grid]');
    grid.querySelectorAll('.calendar-event').forEach(event => event.remove());
    day.events.forEach(([title, time, detail, color]) => {
      const event = document.createElement('div');
      event.className = `calendar-event event-${color}`;
      const heading = document.createElement('strong'); heading.textContent = title;
      const timing = document.createElement('span'); timing.textContent = time;
      event.append(heading, timing);
      if (detail) { const small = document.createElement('small'); small.textContent = detail; event.append(small); }
      grid.append(event);
    });
  }));
  const dialog = document.querySelector('#quick-nav');
  const openButton = document.querySelector('[data-open-quick-nav]');
  if (!dialog) return;
  const open = () => { if (!dialog.open) dialog.showModal(); };
  openButton?.addEventListener('click', open);
  dialog.querySelector('[data-close-quick-nav]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) dialog.close(); else open();
    }
  });
})();
