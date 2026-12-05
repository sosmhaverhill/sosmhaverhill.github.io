import {
  addDays, asDate, calendarFile, categories, churchToday, dateKey, eventsOn, firstOfMonth,
  formatDate, formatTime, instagram, resolveEvent, specialEvents, upcomingWeekly,
} from './events.js?v=3';

const find = selector => document.querySelector(selector);
const filterPanel = find('#event-filters');
const viewSwitch = find('.view-switch');
const list = find('#event-list');
const calendar = find('#event-calendar');
const eventStatus = find('#event-status');
const dialog = find('#event-dialog');
const eventDetail = find('#event-detail');
const nav = find('.site-nav');
const menuToggle = find('.menu-toggle');
const menuMedia = window.matchMedia('(max-width: 760px)');
const filters = [...filterPanel.querySelectorAll('[data-filter]')];
const views = [...viewSwitch.querySelectorAll('[data-view]')];

const state = {
  filter: 'all',
  view: 'list',
  month: firstOfMonth(churchToday()),
  selected: dateKey(churchToday()),
};
let activeEvent;
let lastTrigger;
let returnHash = '#events';

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

function when(event, includeYear = false) {
  const options = { weekday: 'short', month: 'short', day: 'numeric' };
  if (includeYear) options.year = 'numeric';
  return `${formatDate(asDate(event.date), options)} · ${formatTime(event.time)}`;
}

function longDate(date) {
  return formatDate(date, { weekday: 'long', month: 'long', day: 'numeric' });
}

function eventHash(event) {
  return `#event/${event.id}/${event.date}`;
}

function eventCard(event) {
  const date = asDate(event.date);
  return `
    <article class="event-card">
      <div class="event-image-wrap${event.flyer ? ' event-image-wrap--flyer' : ''}">
        <img${event.flyer ? ' class="event-photo--flyer"' : ''} src="${escapeHtml(event.image)}" alt="${escapeHtml(event.imageAlt ?? '')}" width="${event.flyer ? 1600 : 900}" height="${event.flyer ? 900 : 520}" loading="lazy">
        <time class="event-date" datetime="${event.date}" aria-hidden="true">
          <span>${formatDate(date, { month: 'short' }).toUpperCase()}</span><strong>${date.getUTCDate()}</strong>
        </time>
      </div>
      <div class="event-card-body">
        <p class="event-category">${categories[event.category]}</p>
        <h3>${escapeHtml(event.title)}</h3>
        <p class="event-meta">${when(event)} · ${escapeHtml(event.shortLocation)}</p>
        <p class="event-description">${escapeHtml(event.description)}</p>
        <a class="button button-light" href="${eventHash(event)}" data-event aria-label="Event details for ${escapeHtml(event.title)}">Event Details</a>
      </div>
    </article>`;
}

function compactCard(event, withinDay = false) {
  const info = withinDay ? formatTime(event.time) : when(event);
  return `<a class="weekly-card" href="${eventHash(event)}" data-event>
    <span><strong>${escapeHtml(event.title)}</strong><small>${info}${event.price ? ` · ${escapeHtml(event.price)}` : ''}</small></span>
    <span aria-hidden="true">Details</span>
  </a>`;
}

function renderList() {
  const today = churchToday();
  const upcoming = specialEvents.filter(event => event.date >= dateKey(today)
    && (state.filter === 'all' || event.category === state.filter));
  const showWeekly = state.filter === 'all' || state.filter === 'weekly';
  const services = showWeekly ? upcomingWeekly(today, state.filter === 'weekly') : [];
  list.innerHTML = [
    upcoming.length ? `<div class="event-grid">${upcoming.map(eventCard).join('')}</div>` : '',
    showWeekly ? `<section class="weekly-panel" aria-labelledby="next-gatherings">
      <h3 id="next-gatherings">Next weekly gatherings</h3>
      <div class="weekly-grid">${services.map(event => compactCard(event)).join('')}</div>
    </section>` : '',
    !upcoming.length && !showWeekly ? '<p class="empty-state">No upcoming events in this category. Switch to Calendar to browse other dates.</p>' : '',
  ].join('');
  const count = upcoming.length + services.length;
  eventStatus.textContent = `${count} upcoming ${count === 1 ? 'event' : 'events'} shown.`;
}

function calendarDays() {
  const first = state.month;
  const end = firstOfMonth(first, 1);
  const days = [];
  for (let date = first; date < end; date = addDays(date, 1)) {
    days.push({ date, events: eventsOn(date, state.filter) });
  }
  return days;
}

function renderCalendar(focusSelector = '') {
  const days = calendarDays();
  const today = dateKey(churchToday());
  const month = formatDate(state.month, { month: 'long', year: 'numeric' });
  if (!days.some(day => dateKey(day.date) === state.selected)) {
    const firstMatch = days.find(day => day.events.length && dateKey(day.date) >= today)
      ?? days.find(day => day.events.length) ?? days[0];
    state.selected = dateKey(firstMatch.date);
  }
  const leading = state.month.getUTCDay();
  const trailing = (7 - (leading + days.length) % 7) % 7;
  const padding = '<div class="day-cell day-cell-padding" aria-hidden="true"></div>';
  const cells = days.map(({ date, events }) => {
    const key = dateKey(date);
    const count = events.length;
    return `<button type="button" class="day-cell" data-date="${key}" aria-pressed="${key === state.selected}"
      ${key === today ? 'aria-current="date"' : ''} aria-label="${longDate(date)}, ${count} ${count === 1 ? 'event' : 'events'}">
      <span class="day-number" aria-hidden="true">${date.getUTCDate()}</span>
      ${events.map(event => `<span class="day-chip ${event.category}" aria-hidden="true">${escapeHtml(event.shortTitle ?? event.title)}</span>`).join('')}
    </button>`;
  }).join('');
  const selected = days.find(day => dateKey(day.date) === state.selected);
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  calendar.innerHTML = `
    <div class="calendar-shell">
      <div class="calendar-toolbar">
        <h3>${month}</h3>
        <div class="calendar-controls">
          <button type="button" data-month="-1" aria-label="Previous month">‹</button>
          <button type="button" class="today-button" data-month="today">Today</button>
          <button type="button" data-month="1" aria-label="Next month">›</button>
        </div>
      </div>
      <div class="calendar-weekdays" aria-hidden="true">${weekdays.map(day => `<span>${day}</span>`).join('')}</div>
      <div class="calendar-grid" aria-label="${month}">
        ${padding.repeat(leading)}${cells}${padding.repeat(trailing)}
      </div>
      <section class="calendar-selection" aria-labelledby="selected-day">
        <h3 id="selected-day">${longDate(selected.date)}</h3>
        ${selected.events.length
          ? `<div class="weekly-grid">${selected.events.map(event => compactCard(event, true)).join('')}</div>`
          : '<p>No events match on this date.</p>'}
      </section>
    </div>`;
  eventStatus.textContent = `${month}. ${longDate(selected.date)} selected. ${selected.events.length} ${selected.events.length === 1 ? 'event' : 'events'}.`;
  if (focusSelector) calendar.querySelector(focusSelector)?.focus({ preventScroll: true });
}

function renderEvents() {
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === state.filter)));
  views.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === state.view)));
  list.hidden = state.view !== 'list';
  calendar.hidden = state.view !== 'calendar';
  if (state.view === 'list') renderList();
  else renderCalendar();
}

filterPanel.addEventListener('click', event => {
  const filter = event.target.closest('[data-filter]')?.dataset.filter;
  if (!filter || filter === state.filter) return;
  state.filter = filter;
  if (state.view === 'calendar') state.selected = '';
  renderEvents();
});

viewSwitch.addEventListener('click', event => {
  const view = event.target.closest('[data-view]')?.dataset.view;
  if (!view || state.view === view) return;
  state.view = view;
  renderEvents();
});

calendar.addEventListener('click', event => {
  const month = event.target.closest('[data-month]')?.dataset.month;
  const date = event.target.closest('[data-date]')?.dataset.date;
  if (month) {
    state.month = month === 'today' ? firstOfMonth(churchToday()) : firstOfMonth(state.month, Number(month));
    state.selected = month === 'today' ? dateKey(churchToday()) : '';
    renderCalendar(`[data-month="${month}"]`);
  } else if (date && date !== state.selected) {
    state.selected = date;
    renderCalendar(`[data-date="${date}"]`);
  }
});

calendar.addEventListener('keydown', event => {
  const date = event.target.closest('[data-date]')?.dataset.date;
  const keys = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  if (!date || !Object.hasOwn(keys, event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const destination = addDays(asDate(date), keys[event.key]);
  state.month = firstOfMonth(destination);
  state.selected = dateKey(destination);
  renderCalendar(`[data-date="${state.selected}"]`);
});

function directions(location) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(location)}`;
}

function openEvent(event, trigger = null) {
  activeEvent = event;
  lastTrigger = trigger;
  const photoClass = event.flyer ? 'dialog-photo dialog-photo--flyer' : 'dialog-photo';
  const photo = event.image
    ? `<img class="${photoClass}" src="${escapeHtml(event.image)}" alt="${escapeHtml(event.imageAlt ?? '')}" width="${event.flyer ? 1600 : 900}" height="${event.flyer ? 900 : 520}">`
    : '';
  const price = event.price ? `<dt>Cost</dt><dd>${escapeHtml(event.price)}</dd>` : '';
  const note = event.note ? `<p>${escapeHtml(event.note)}</p>` : '';
  const registration = event.registration && (event.registrationDeadline ?? event.date) >= dateKey(churchToday())
    ? `<a class="button button-primary" href="${escapeHtml(event.registration)}" target="_blank" rel="noopener">Register for Fellowship</a>`
    : '';
  eventDetail.innerHTML = `${photo}<div class="dialog-body">
    <p class="event-category">${categories[event.category]}</p>
    <h2 id="dialog-title">${escapeHtml(event.title)}</h2>
    <dl class="dialog-facts">
      <dt>When</dt><dd>${when(event, true)} ET</dd>
      <dt>Where</dt><dd>${escapeHtml(event.location)}</dd>
      ${price}
    </dl>
    <p>${escapeHtml(event.description)}</p>${note}
    <div class="actions">
      ${registration}
      <button class="button ${registration ? 'button-light' : 'button-primary'}" type="button" data-action="calendar">Add to Calendar</button>
      <a class="button button-light" href="${escapeHtml(directions(event.location))}" target="_blank" rel="noopener">Directions</a>
      <button class="button button-light" type="button" data-action="copy">Copy Event Link</button>
      ${registration ? `<a class="button button-light" href="${instagram}" target="_blank" rel="noopener">Ask SOSM</a>` : ''}
    </div>
    <p class="dialog-feedback" role="status"></p>
  </div>`;
  if (!dialog.open) dialog.showModal();
}

function eventFromHash(hash) {
  const match = /^#event\/([a-z0-9-]+)(?:\/(\d{4}-\d{2}-\d{2}))?$/.exec(hash);
  return match ? resolveEvent(match[1], match[2]) : null;
}

function syncHash() {
  const event = eventFromHash(location.hash);
  if (event) {
    returnHash = '#events';
    find('#events').scrollIntoView({ behavior: 'instant' });
    openEvent(event);
  } else if (dialog.open) {
    dialog.close();
  } else if (location.hash.startsWith('#event/')) {
    history.replaceState(history.state, '', '#events');
    find('#events').scrollIntoView({ behavior: 'instant' });
  }
}

window.addEventListener('hashchange', syncHash);
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-event], [data-service]');
  if (!trigger || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const entry = eventFromHash(trigger.hash);
  if (!entry) return;
  event.preventDefault();
  returnHash = trigger.hasAttribute('data-service') ? '#gatherings' : '#events';
  history.replaceState(history.state, '', eventHash(entry));
  openEvent(entry, trigger);
});

find('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right
    || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  if (location.hash.startsWith('#event/')) history.replaceState(history.state, '', returnHash);
  const closeFocus = lastTrigger?.isConnected ? lastTrigger : find(returnHash === '#gatherings' ? '.schedule-item' : '#event-filters button');
  closeFocus?.focus({ preventScroll: true });
  activeEvent = null;
  lastTrigger = null;
});

function downloadCalendar(event) {
  const blob = new Blob([calendarFile(event)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.id}-${event.date}.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

eventDetail.addEventListener('click', async event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action || !activeEvent) return;
  const feedback = eventDetail.querySelector('.dialog-feedback');
  if (action === 'calendar') {
    downloadCalendar(activeEvent);
    feedback.textContent = 'Calendar file downloaded.';
  } else {
    const link = new URL(eventHash(activeEvent), location.href).href;
    try {
      await navigator.clipboard.writeText(link);
      feedback.textContent = 'Event link copied.';
    } catch {
      feedback.textContent = link;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(feedback);
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }
});

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
}
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
menuMedia.addEventListener('change', () => setMenu(false));
nav.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && menuMedia.matches) {
    setMenu(false);
    const target = find(link.hash);
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('is-open') && !dialog.open) {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.header-inner') && nav.classList.contains('is-open')) setMenu(false);
});

const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
const sections = sectionLinks.map(link => find(link.hash)).sort((a, b) => a.offsetTop - b.offsetTop);
let navFrame;
function setActiveSection() {
  let active;
  const threshold = find('.site-header').offsetHeight + 42;
  for (const section of sections) if (section.getBoundingClientRect().top <= threshold) active = section;
  sectionLinks.forEach(link => {
    if (active && link.hash === `#${active.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  navFrame = null;
}
window.addEventListener('scroll', () => {
  if (navFrame === null) navFrame = requestAnimationFrame(setActiveSection);
}, { passive: true });

renderEvents();
syncHash();
setActiveSection();
