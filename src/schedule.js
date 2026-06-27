import { Storage } from './storage.js';
import { renderCalendar, updateDashboardStats, populateAllSubjectSelects, updateNextAlarmDisplay } from './calendar.js';
import { scheduleWakeUpAlarm } from './alarms.js';

const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export function initSchedule() {
  renderSchedule();
  bindScheduleEvents();
}

function bindScheduleEvents() {
  document.getElementById('addSubjectBtn').addEventListener('click', () => openSubjectModal(null));
  document.getElementById('subjectForm').addEventListener('submit', (e) => { e.preventDefault(); saveSubject(); });
  document.getElementById('cancelSubject').addEventListener('click', closeSubjectModal);
  document.getElementById('deleteSubject').addEventListener('click', deleteCurrentSubject);
}

function renderSchedule() {
  const grid = document.getElementById('scheduleGrid');
  const subjects = Storage.getSubjects();

  if (subjects.length === 0) {
    grid.innerHTML = `<div class="card" style="text-align:center;padding:30px">
      <p style="color:var(--text-muted)">No hay materias registradas. ¡Agrega tu primera materia!</p>
    </div>`;
  } else {
    grid.innerHTML = subjects.map(s => {
      const dayName = DAY_NAMES[parseInt(s.day)] || '?';
      return `<div class="subject-card" data-subject-id="${s.id}" style="border-left-color:${s.color || '#2196F3'}">
        <h4>${s.name}</h4>
        <div class="prof">${s.professor || 'Sin profesor'}</div>
        <div class="schedule-info">${dayName} · ${s.start} - ${s.end}${s.room ? ' · ' + s.room : ''}</div>
      </div>`;
    }).join('');

    grid.querySelectorAll('.subject-card').forEach(card => {
      card.addEventListener('click', () => {
        const subject = Storage.getSubjects().find(s => s.id === card.dataset.subjectId);
        if (subject) openSubjectModal(subject);
      });
    });
  }

  renderWeeklyGrid();
}

function renderWeeklyGrid() {
  const container = document.getElementById('weeklyGrid');
  const subjects = Storage.getSubjects();
  const hours = [];
  subjects.forEach(s => {
    const [sh] = s.start.split(':').map(Number);
    const [eh] = s.end.split(':').map(Number);
    for (let h = sh; h < eh; h++) {
      if (!hours.includes(h)) hours.push(h);
    }
  });
  hours.sort((a, b) => a - b);

  const days = [1, 2, 3, 4, 5, 6];
  if (hours.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);font-size:0.85rem;text-align:center;padding:16px">Agrega materias para ver tu horario semanal</p>';
    return;
  }

  const minHour = Math.min(...hours);
  const maxHour = Math.max(...hours) + 1;

  let html = '<table><thead><tr><th>Hora</th>';
  days.forEach(d => { html += `<th>${DAY_NAMES[d].slice(0, 3)}</th>`; });
  html += '</tr></thead><tbody>';

  for (let h = minHour; h < maxHour; h++) {
    const timeStr = `${String(h).padStart(2, '0')}:00`;
    html += `<tr><td style="font-weight:500;color:var(--text-muted);font-size:0.7rem">${timeStr}</td>`;
    days.forEach(d => {
      const classes = subjects.filter(s => parseInt(s.day) === d && withinHour(s.start, s.end, h));
      html += '<td>';
      classes.forEach(c => {
        html += `<div class="class-block" style="background:${c.color || '#2196F3'}">${c.name}<br><span style="opacity:0.8">${c.start}</span></div>`;
      });
      html += '</td>';
    });
    html += '</tr>';
  }

  html += '</tbody></table>';
  container.innerHTML = html;
}

function withinHour(start, end, hour) {
  const [sh] = start.split(':').map(Number);
  const [eh] = end.split(':').map(Number);
  return sh <= hour && eh > hour;
}

function openSubjectModal(subject) {
  const modal = document.getElementById('subjectModal');
  const form = document.getElementById('subjectForm');
  const title = document.getElementById('subjectModalTitle');
  const deleteBtn = document.getElementById('deleteSubject');

  form.reset();
  document.getElementById('subjectId').value = '';
  deleteBtn.style.display = 'none';

  if (subject) {
    title.textContent = 'Editar Materia';
    document.getElementById('subjectId').value = subject.id;
    document.getElementById('subjectName').value = subject.name;
    document.getElementById('subjectProfessor').value = subject.professor || '';
    document.getElementById('subjectColor').value = subject.color || '#2196F3';
    document.getElementById('subjectDay').value = subject.day;
    document.getElementById('subjectStart').value = subject.start;
    document.getElementById('subjectEnd').value = subject.end;
    document.getElementById('subjectRoom').value = subject.room || '';
    deleteBtn.style.display = 'inline-flex';
  } else {
    title.textContent = 'Nueva Materia';
  }

  modal.style.display = 'flex';
}

function closeSubjectModal() {
  document.getElementById('subjectModal').style.display = 'none';
}

function saveSubject() {
  const id = document.getElementById('subjectId').value;
  const data = {
    name: document.getElementById('subjectName').value,
    professor: document.getElementById('subjectProfessor').value,
    color: document.getElementById('subjectColor').value,
    day: document.getElementById('subjectDay').value,
    start: document.getElementById('subjectStart').value,
    end: document.getElementById('subjectEnd').value,
    room: document.getElementById('subjectRoom').value,
  };

  if (id) {
    Storage.updateSubject(id, data);
  } else {
    Storage.addSubject(data);
  }

  closeSubjectModal();
  renderSchedule();
  populateAllSubjectSelects();
  updateDashboardStats();
  scheduleWakeUpAlarm();
  updateNextAlarmDisplay();
  showToast('Materia guardada');
}

function deleteCurrentSubject() {
  const id = document.getElementById('subjectId').value;
  if (id && confirm('¿Eliminar esta materia? Los eventos asociados no se eliminarán.')) {
    Storage.deleteSubject(id);
    closeSubjectModal();
    renderSchedule();
    populateAllSubjectSelects();
    updateDashboardStats();
    scheduleWakeUpAlarm();
    updateNextAlarmDisplay();
    showToast('Materia eliminada');
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove('show'), 2000);
}
