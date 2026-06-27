import { Storage } from './storage.js';

let currentDate = new Date();
let currentView = 'month';
let selectedDate = null;

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DAYS_FULL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const TYPE_ICONS = { exam: '📝', presentation: '🎤', assignment: '📋', reminder: '🔔' };
const TYPE_LABELS = { exam: 'Examen', presentation: 'Exposición', assignment: 'Entrega', reminder: 'Recordatorio' };

function normalizeDate(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function formatDateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function getEventsForDate(dateKey) {
  return Storage.getEvents().filter(e => e.date === dateKey);
}

function getTodayKey() {
  return formatDateKey(new Date());
}

export function initCalendar() {
  renderCalendar();
  bindCalendarEvents();
}

function bindCalendarEvents() {
  document.getElementById('prevMonth').addEventListener('click', () => { navigate(-1); });
  document.getElementById('nextMonth').addEventListener('click', () => { navigate(1); });

  document.querySelectorAll('.btn-view').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-view').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentView = btn.dataset.viewType;
      renderCalendar();
    });
  });

  document.getElementById('addEventBtn').addEventListener('click', () => {
    openEventModal(null, selectedDate ? formatDateKey(selectedDate) : getTodayKey());
  });

  document.getElementById('eventForm').addEventListener('submit', (e) => {
    e.preventDefault();
    saveEvent();
  });

  document.getElementById('cancelEvent').addEventListener('click', closeEventModal);
  document.getElementById('deleteEvent').addEventListener('click', deleteCurrentEvent);
}

function navigate(dir) {
  if (currentView === 'month') {
    currentDate.setMonth(currentDate.getMonth() + dir);
  } else if (currentView === 'week') {
    currentDate.setDate(currentDate.getDate() + (7 * dir));
  } else {
    currentDate.setDate(currentDate.getDate() + dir);
  }
  renderCalendar();
}

function renderCalendar() {
  const grid = document.getElementById('calendarGrid');
  const title = document.getElementById('calendarTitle');

  if (currentView === 'month') renderMonthView(grid, title);
  else if (currentView === 'week') renderWeekView(grid, title);
  else renderDayView(grid, title);
}

function renderMonthView(grid, title) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  title.textContent = `${MONTHS[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  const todayKey = getTodayKey();

  let html = DAYS.map(d => `<div class="calendar-header">${d}</div>`).join('');

  const startOffset = firstDay;
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  for (let i = 0; i < totalCells; i++) {
    let day, monthIdx = month, yearIdx = year;
    let isOther = false;

    if (i < startOffset) {
      day = daysInPrev - startOffset + i + 1;
      monthIdx = month - 1;
      if (monthIdx < 0) { monthIdx = 11; yearIdx--; }
      isOther = true;
    } else if (i >= startOffset + daysInMonth) {
      day = i - startOffset - daysInMonth + 1;
      monthIdx = month + 1;
      if (monthIdx > 11) { monthIdx = 0; yearIdx++; }
      isOther = true;
    } else {
      day = i - startOffset + 1;
    }

    const dateObj = new Date(yearIdx, monthIdx, day);
    const dateKey = formatDateKey(dateObj);
    const isToday = dateKey === todayKey;
    const isSelected = selectedDate && dateKey === formatDateKey(selectedDate);
    const events = getEventsForDate(dateKey);

    html += `<div class="calendar-day${isOther ? ' other-month' : ''}${isToday ? ' today' : ''}${isSelected ? ' selected' : ''}" data-date="${dateKey}">`;
    html += `<span>${day}</span>`;
    if (events.length > 0) {
      html += '<div class="day-dots">';
      events.forEach(e => {
        const colorMap = { exam: '#e53935', presentation: '#8e24aa', assignment: '#1e88e5', reminder: '#2196F3' };
        html += `<span class="day-dot" style="background:${colorMap[e.type] || '#2196F3'}"></span>`;
      });
      html += '</div>';
    }
    html += '</div>';
  }

  grid.innerHTML = html;

  grid.querySelectorAll('.calendar-day').forEach(el => {
    el.addEventListener('click', () => {
      selectedDate = parseDateKey(el.dataset.date);
      showDayEvents(el.dataset.date);
      renderCalendar();
    });
  });
}

function renderWeekView(grid, title) {
  const startOfWeek = new Date(currentDate);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 6);

  title.textContent = `${startOfWeek.getDate()} ${MONTHS[startOfWeek.getMonth()]} - ${endOfWeek.getDate()} ${MONTHS[endOfWeek.getMonth()]} ${endOfWeek.getFullYear()}`;

  const hours = Array.from({ length: 14 }, (_, i) => i + 7);
  const todayKey = getTodayKey();

  let html = '<div class="calendar-week-view">';
  hours.forEach(h => {
    const timeStr = `${String(h).padStart(2, '0')}:00`;
    html += '<div class="time-slot">';
    html += `<div class="time-label">${timeStr}</div>`;
    html += '<div class="time-content">';

    for (let d = 0; d < 7; d++) {
      const day = new Date(startOfWeek);
      day.setDate(day.getDate() + d);
      const dateKey = formatDateKey(day);
      const events = getEventsForDate(dateKey).filter(e => {
        if (!e.time) return false;
        const eh = parseInt(e.time.split(':')[0]);
        return eh === h;
      });
      events.forEach(e => {
        html += `<span class="event-chip ${e.type}" title="${e.title}">${TYPE_ICONS[e.type]} ${e.title}</span>`;
      });
    }
    html += '</div></div>';
  });
  html += '</div>';
  grid.innerHTML = html;
}

function renderDayView(grid, title) {
  title.textContent = `${DAYS_FULL[currentDate.getDay()]}, ${currentDate.getDate()} de ${MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  const dateKey = formatDateKey(currentDate);
  const events = getEventsForDate(dateKey);
  const hours = Array.from({ length: 14 }, (_, i) => i + 7);

  let html = '<div class="calendar-day-view">';
  hours.forEach(h => {
    const timeStr = `${String(h).padStart(2, '0')}:00`;
    const hourEvents = events.filter(e => e.time && parseInt(e.time.split(':')[0]) === h);
    html += '<div class="time-slot">';
    html += `<div class="time-label">${timeStr}</div>`;
    html += '<div class="time-content">';
    hourEvents.forEach(e => {
      html += `<span class="event-chip ${e.type}" title="${e.title}">${TYPE_ICONS[e.type]} ${e.title}</span>`;
    });
    html += '</div></div>';
  });
  html += '</div>';

  if (events.length === 0) {
    html += '<p style="padding:16px;text-align:center;color:var(--text-muted);font-size:0.85rem;">No hay eventos para este día</p>';
  }

  html += `<button class="btn-primary" style="margin:12px" onclick="document.getElementById('addEventBtn').click()">+ Agregar Evento</button>`;
  grid.innerHTML = html;
}

function showDayEvents(dateKey) {
  const detail = document.getElementById('eventDetail');
  const list = document.getElementById('eventDetailList');
  const title = document.getElementById('eventDetailTitle');
  const events = getEventsForDate(dateKey);

  const d = parseDateKey(dateKey);
  title.textContent = `Eventos - ${d.getDate()} de ${MONTHS[d.getMonth()]}`;

  if (events.length === 0) {
    list.innerHTML = '<p style="color:var(--text-muted);font-size:0.85rem;">Sin eventos</p>';
  } else {
    list.innerHTML = events.map(e => {
      const subj = Storage.getSubjects().find(s => s.id === e.subjectId);
      return `<div class="subject-card" style="cursor:default;margin-bottom:8px;border-left-color:${e.type === 'exam' ? '#e53935' : e.type === 'presentation' ? '#8e24aa' : e.type === 'assignment' ? '#1e88e5' : '#2196F3'}">
        <div style="display:flex;justify-content:space-between;align-items:start">
          <h4 style="font-size:0.9rem">${TYPE_ICONS[e.type]} ${e.title}</h4>
          <button class="btn-icon" data-event-id="${e.id}" style="font-size:0.8rem;width:28px;height:28px" title="Editar">✏️</button>
        </div>
        ${subj ? `<div style="font-size:0.75rem;color:var(--text-secondary)">${subj.name}</div>` : ''}
        ${e.time ? `<div style="font-size:0.75rem;color:var(--text-muted)">🕐 ${e.time}</div>` : ''}
        ${e.description ? `<div style="font-size:0.75rem;color:var(--text-secondary);margin-top:4px">${e.description}</div>` : ''}
      </div>`;
    }).join('');

    list.querySelectorAll('[data-event-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const event = Storage.getEvents().find(e => e.id === btn.dataset.eventId);
        if (event) openEventModal(event);
      });
    });
  }

  detail.style.display = 'block';
  document.getElementById('addEventBtn').dataset.date = dateKey;
}

function openEventModal(event, dateKey) {
  const modal = document.getElementById('eventModal');
  const form = document.getElementById('eventForm');
  const title = document.getElementById('eventModalTitle');
  const deleteBtn = document.getElementById('deleteEvent');

  form.reset();
  document.getElementById('eventId').value = '';
  document.getElementById('eventDate').value = dateKey || getTodayKey();
  deleteBtn.style.display = 'none';

  if (event) {
    title.textContent = 'Editar Evento';
    document.getElementById('eventId').value = event.id;
    document.getElementById('eventTitle').value = event.title;
    document.getElementById('eventType').value = event.type;
    document.getElementById('eventDescription').value = event.description || '';
    document.getElementById('eventTime').value = event.time || '';
    document.getElementById('eventDate').value = event.date;
    document.getElementById('eventNotify').value = event.notify || '0';
    if (event.subjectId) document.getElementById('eventSubject').value = event.subjectId;
    deleteBtn.style.display = 'inline-flex';
  } else {
    title.textContent = 'Nuevo Evento';
  }

  populateSubjectSelect(document.getElementById('eventSubject'));
  modal.style.display = 'flex';
}

function closeEventModal() {
  document.getElementById('eventModal').style.display = 'none';
}

function saveEvent() {
  const id = document.getElementById('eventId').value;
  const data = {
    title: document.getElementById('eventTitle').value,
    type: document.getElementById('eventType').value,
    subjectId: document.getElementById('eventSubject').value || '',
    description: document.getElementById('eventDescription').value,
    time: document.getElementById('eventTime').value,
    date: document.getElementById('eventDate').value,
    notify: document.getElementById('eventNotify').value,
  };

  if (id) {
    Storage.updateEvent(id, data);
  } else {
    Storage.addEvent(data);
  }

  closeEventModal();
  renderCalendar();
  updateDashboardStats();
  if (selectedDate) showDayEvents(formatDateKey(selectedDate));
  showToast('Evento guardado');
}

function deleteCurrentEvent() {
  const id = document.getElementById('eventId').value;
  if (id && confirm('¿Eliminar este evento?')) {
    Storage.deleteEvent(id);
    closeEventModal();
    renderCalendar();
    updateDashboardStats();
    showToast('Evento eliminado');
  }
}

function populateSubjectSelect(select) {
  const subjects = Storage.getSubjects();
  select.innerHTML = '<option value="">Sin materia</option>';
  subjects.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.name;
    select.appendChild(opt);
  });
}

export function populateAllSubjectSelects() {
  populateSubjectSelect(document.getElementById('eventSubject'));
  populateSubjectSelect(document.getElementById('noteSubject'));
}

export function updateDashboardStats() {
  const subjects = Storage.getSubjects();
  const events = Storage.getEvents();
  const notes = Storage.getNotes();

  document.getElementById('statClasses').textContent = subjects.length;
  document.getElementById('statEvents').textContent = events.length;
  document.getElementById('statNotes').textContent = notes.length;

  const nextEvent = getNextEvent();
  const nextEl = document.getElementById('nextEvent');
  if (nextEvent) {
    const subj = Storage.getSubjects().find(s => s.id === nextEvent.subjectId);
    nextEl.innerHTML = `<strong>${TYPE_ICONS[nextEvent.type]} ${nextEvent.title}</strong><br>
      <span style="font-size:0.8rem;color:var(--text-secondary)">${nextEvent.date}${subj ? ' · ' + subj.name : ''}</span>`;
  } else {
    nextEl.textContent = 'No hay eventos próximos';
  }
}

function getNextEvent() {
  const events = Storage.getEvents();
  const today = getTodayKey();
  const future = events.filter(e => e.date >= today);
  future.sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
  return future[0] || null;
}

export function updateNextAlarmDisplay() {
  const el = document.getElementById('nextAlarm');
  const settings = Storage.getSettings();
  const subjects = Storage.getSubjects();

  if (!settings.smartWake || subjects.length === 0) {
    el.textContent = 'No hay alarmas activas';
    return;
  }

  const day = new Date().getDay();
  const todayClasses = subjects.filter(s => parseInt(s.day) === day);

  if (todayClasses.length === 0) {
    el.textContent = 'No hay clases hoy';
    return;
  }

  todayClasses.sort((a, b) => a.start.localeCompare(b.start));
  const first = todayClasses[0];
  const [h, m] = first.start.split(':').map(Number);
  const alarmH = h - 3;
  const alarmM = m;
  const displayTime = `${String(alarmH).padStart(2, '0')}:${String(alarmM).padStart(2, '0')}`;

  el.innerHTML = `<strong>⏰ ${displayTime}</strong><br>
    <span style="font-size:0.8rem;color:var(--text-secondary)">Para: ${first.name} (${first.start}) - 3h antes</span>`;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove('show'), 2000);
}

export { renderCalendar };
