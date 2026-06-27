import { Storage } from './storage.js';
import { renderCalendar, updateDashboardStats, updateNextAlarmDisplay, populateAllSubjectSelects } from './calendar.js';
import { initNotes } from './notes.js';
import { scheduleWakeUpAlarm } from './alarms.js';

export function initProfile() {
  loadProfile();
  bindProfileEvents();
}

function bindProfileEvents() {
  document.getElementById('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    saveProfile();
  });

  document.getElementById('exportData').addEventListener('click', exportData);
  document.getElementById('importData').addEventListener('click', () => document.getElementById('importFileInput').click());
  document.getElementById('importFileInput').addEventListener('change', importData);
  document.getElementById('clearAllData').addEventListener('click', clearAllData);
  document.getElementById('requestNotifPermission').addEventListener('click', requestNotifPermission);
}

function loadProfile() {
  const profile = Storage.getProfile();
  document.getElementById('profileName').value = profile.name || '';
  document.getElementById('profileCareer').value = profile.career || '';
  document.getElementById('profileSemester').value = profile.semester || '';
  document.getElementById('profileRut').value = profile.rut || '';

  const settings = Storage.getSettings();
  document.getElementById('alarmSmartWake').checked = settings.smartWake;
  document.getElementById('alarmReminders').checked = settings.eventReminders;
  document.getElementById('alarmNotifications').checked = settings.notifications;

  document.getElementById('alarmSmartWake').addEventListener('change', saveSettings);
  document.getElementById('alarmReminders').addEventListener('change', saveSettings);
  document.getElementById('alarmNotifications').addEventListener('change', saveSettings);
}

function saveProfile() {
  const profile = {
    name: document.getElementById('profileName').value,
    career: document.getElementById('profileCareer').value,
    semester: document.getElementById('profileSemester').value,
    rut: document.getElementById('profileRut').value,
  };

  Storage.saveProfile(profile);
  showToast('Perfil guardado exitosamente');
  updateDashboardStats();
  updateNextAlarmDisplay();
}

function saveSettings() {
  const settings = {
    smartWake: document.getElementById('alarmSmartWake').checked,
    eventReminders: document.getElementById('alarmReminders').checked,
    notifications: document.getElementById('alarmNotifications').checked,
  };
  Storage.saveSettings(settings);
  updateNextAlarmDisplay();
  scheduleWakeUpAlarm();
  showToast('Configuración guardada');
}

function exportData() {
  const data = Storage.exportAll();
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `usach_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Datos exportados');
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const success = Storage.importAll(reader.result);
    if (success) {
      showToast('Datos importados correctamente. Recargando...');
      setTimeout(() => location.reload(), 1500);
    } else {
      showToast('Error al importar datos');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

function clearAllData() {
  if (confirm('¿Estás seguro? Se eliminarán TODOS tus datos (perfil, materias, eventos, notas y dibujos).\n\nExporta un respaldo primero si quieres conservar la información.')) {
    if (confirm('Esta acción NO se puede deshacer. ¿Continuar?')) {
      Storage.clearAll();
      showToast('Todos los datos han sido eliminados. Recargando...');
      setTimeout(() => location.reload(), 1500);
    }
  }
}

function requestNotifPermission() {
  if ('Notification' in window) {
    Notification.requestPermission().then(perm => {
      if (perm === 'granted') {
        showToast('Notificaciones activadas');
        document.getElementById('alarmNotifications').checked = true;
        saveSettings();
      } else {
        showToast('Permiso de notificaciones denegado');
      }
    });
  } else {
    showToast('Notificaciones no soportadas en este navegador');
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove('show'), 2000);
}
