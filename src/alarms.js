import { Storage } from './storage.js';
import { updateNextAlarmDisplay } from './calendar.js';

const ALARM_CHECK_INTERVAL = 30000;
let checkInterval = null;

export function initAlarms() {
  checkPendingReminders();
  scheduleWakeUpAlarm();
  checkInterval = setInterval(checkPendingReminders, ALARM_CHECK_INTERVAL);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkPendingReminders();
  });
}

export function scheduleWakeUpAlarm() {
  const settings = Storage.getSettings();
  if (!settings.smartWake) return;

  const subjects = Storage.getSubjects();
  if (subjects.length === 0) return;

  const day = new Date().getDay();
  const todayClasses = subjects.filter(s => parseInt(s.day) === day);

  if (todayClasses.length === 0) return;

  todayClasses.sort((a, b) => a.start.localeCompare(b.start));
  const firstClass = todayClasses[0];

  const [h, m] = firstClass.start.split(':').map(Number);
  const alarmDate = new Date();
  alarmDate.setHours(h - 3, m, 0, 0);

  const now = new Date();

  if (alarmDate > now) {
    const diff = alarmDate.getTime() - now.getTime();
    const profile = Storage.getProfile();
    setTimeout(() => {
      triggerAlarm({
        title: '⏰ ¡Hora de despertar!',
        body: `Tu primera clase (${firstClass.name}) comienza en 3 horas a las ${firstClass.start}.`,
      });
    }, diff);

    const hours = Math.floor(diff / 3600000);
    const mins = Math.round((diff % 3600000) / 60000);
  }

  updateNextAlarmDisplay();
}

function checkPendingReminders() {
  const settings = Storage.getSettings();
  if (!settings.eventReminders) return;

  const events = Storage.getEvents();
  const now = new Date();
  const todayKey = formatDateKey(now);
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  events.forEach(event => {
    if (event._notified) return;

    if (event.date === todayKey && event.time) {
      const diff = timeDiffMinutes(event.time, currentTime);
      if (diff >= 0 && diff <= 1 && !event._notified) {
        event._notified = true;
        fireEventNotification(event);
      }
      return;
    }

    if (event.date && event.notify && parseInt(event.notify) > 0) {
      const eventDate = new Date(event.date + (event.time ? 'T' + event.time : 'T00:00'));
      const notifyMs = parseInt(event.notify) * 60 * 1000;
      const notifyTime = eventDate.getTime() - notifyMs;
      if (notifyTime > 0 && now.getTime() >= notifyTime && now.getTime() < notifyTime + 60000 && !event._notified) {
        event._notified = true;
        fireEventNotification(event);
      }
    }
  });
}

function fireEventNotification(event) {
  const subj = Storage.getSubjects().find(s => s.id === event.subjectId);
  const typeIcon = { exam: '📝', presentation: '🎤', assignment: '📋', reminder: '🔔' };
  const title = `${typeIcon[event.type] || '🔔'} ${event.title}`;
  const body = `${subj ? subj.name + ' - ' : ''}${event.description || 'Sin descripción'}${event.notify && parseInt(event.notify) > 0 ? ' (aviso ' + event.notify + 'min antes)' : ''}`;
  triggerAlarm({ title, body });
}

function triggerAlarm({ title, body }) {
  // Notification API
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, { body, icon: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ctext y=".9em" font-size="90"%3E📚%3C/text%3E%3C/svg%3E' });
    } catch {}
  }

  // Alarma sonora
  try {
    const audio = document.getElementById('alarmSound');
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
  } catch {}

  // Toast visual
  showToast(`${title} - ${body}`);

  // Intentar vibración
  if (navigator.vibrate) {
    navigator.vibrate([200, 100, 200, 100, 400]);
  }
}

function formatDateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function timeDiffMinutes(t1, t2) {
  const [h1, m1] = t1.split(':').map(Number);
  const [h2, m2] = t2.split(':').map(Number);
  return (h1 * 60 + m1) - (h2 * 60 + m2);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove('show'), 4000);
}
