import { initCanvas } from './canvas.js';
import { initCalendar, updateDashboardStats, updateNextAlarmDisplay, populateAllSubjectSelects } from './calendar.js';
import { initNotes } from './notes.js';
import { initSchedule } from './schedule.js';
import { initProfile } from './profile.js';
import { initAlarms } from './alarms.js';
import { Storage } from './storage.js';

export function initApp() {
  initCanvas();
  initCalendar();
  initNotes();
  initSchedule();
  initProfile();
  initAlarms();

  setupNavigation();
  populateAllSubjectSelects();
  updateDashboardStats();
  updateNextAlarmDisplay();

  const profile = Storage.getProfile();
  if (!profile.name || !profile.career) {
    setTimeout(() => {
      showToast('💡 Completa tu perfil en la sección "Perfil" para personalizar tu experiencia');
    }, 1000);
  }
}

function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const views = document.querySelectorAll('.view');
  const viewTitle = document.getElementById('viewTitle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const menuToggle = document.getElementById('menuToggle');

  const viewNames = {
    dashboard: 'Inicio',
    calendar: 'Calendario',
    notes: 'Notas',
    schedule: 'Horarios',
    profile: 'Perfil',
  };

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.dataset.view;

      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      views.forEach(v => v.classList.remove('active'));
      document.getElementById(`view${view.charAt(0).toUpperCase() + view.slice(1)}`).classList.add('active');

      viewTitle.textContent = viewNames[view] || view;

      if (view === 'calendar') document.getElementById('calendarGrid')?.click();
      if (view === 'notes') initNotes();

      closeSidebar();
    });
  });

  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('open');
  });

  overlay.addEventListener('click', closeSidebar);

  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  }

  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
      const modals = document.querySelectorAll('.modal-overlay');
      modals.forEach(modal => {
        if (e.target === modal) {
          modal.style.display = 'none';
        }
      });
    }
  });
}

export { showToast };
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove('show'), 3000);
}
