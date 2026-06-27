const KEYS = {
  PROFILE: 'usach_profile',
  SUBJECTS: 'usach_subjects',
  EVENTS: 'usach_events',
  NOTES: 'usach_notes',
  DRAWING: 'usach_drawing',
  SETTINGS: 'usach_settings',
};

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function get(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function set(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn('Storage full or unavailable:', e);
    return false;
  }
}

function del(key) {
  localStorage.removeItem(key);
}

export const Storage = {
  // Perfil
  getProfile() {
    return get(KEYS.PROFILE) || { name: '', career: '', semester: '', rut: '' };
  },
  saveProfile(profile) {
    return set(KEYS.PROFILE, profile);
  },

  // Materias
  getSubjects() {
    return get(KEYS.SUBJECTS) || [];
  },
  saveSubjects(subjects) {
    return set(KEYS.SUBJECTS, subjects);
  },
  addSubject(subject) {
    const subjects = this.getSubjects();
    const s = { id: genId(), ...subject };
    subjects.push(s);
    this.saveSubjects(subjects);
    return s;
  },
  updateSubject(id, data) {
    let subjects = this.getSubjects();
    subjects = subjects.map(s => s.id === id ? { ...s, ...data } : s);
    this.saveSubjects(subjects);
  },
  deleteSubject(id) {
    let subjects = this.getSubjects();
    subjects = subjects.filter(s => s.id !== id);
    this.saveSubjects(subjects);
  },

  // Eventos
  getEvents() {
    return get(KEYS.EVENTS) || [];
  },
  saveEvents(events) {
    return set(KEYS.EVENTS, events);
  },
  addEvent(event) {
    const events = this.getEvents();
    const e = { id: genId(), createdAt: new Date().toISOString(), ...event };
    events.push(e);
    this.saveEvents(events);
    return e;
  },
  updateEvent(id, data) {
    let events = this.getEvents();
    events = events.map(e => e.id === id ? { ...e, ...data } : e);
    this.saveEvents(events);
  },
  deleteEvent(id) {
    let events = this.getEvents();
    events = events.filter(e => e.id !== id);
    this.saveEvents(events);
  },

  // Notas
  getNotes() {
    return get(KEYS.NOTES) || [];
  },
  saveNotes(notes) {
    return set(KEYS.NOTES, notes);
  },
  addNote(note) {
    const notes = this.getNotes();
    const n = { id: genId(), createdAt: new Date().toISOString(), ...note };
    notes.push(n);
    this.saveNotes(notes);
    return n;
  },
  updateNote(id, data) {
    let notes = this.getNotes();
    notes = notes.map(n => n.id === id ? { ...n, ...data } : n);
    this.saveNotes(notes);
  },
  deleteNote(id) {
    let notes = this.getNotes();
    notes = notes.filter(n => n.id !== id);
    this.saveNotes(notes);
  },

  // Acceso raw (para canvas)
  getRaw(key) {
    return get(key);
  },
  setRaw(key, value) {
    return set(key, value);
  },

  // Dibujo
  getDrawing() {
    return get(KEYS.DRAWING) || null;
  },
  saveDrawing(dataUrl) {
    return set(KEYS.DRAWING, dataUrl);
  },
  clearDrawing() {
    del(KEYS.DRAWING);
  },

  // Configuración
  getSettings() {
    return get(KEYS.SETTINGS) || {
      smartWake: true,
      eventReminders: true,
      notifications: false,
    };
  },
  saveSettings(settings) {
    return set(KEYS.SETTINGS, settings);
  },

  // Export/Import
  exportAll() {
    return JSON.stringify({
      profile: get(KEYS.PROFILE),
      subjects: get(KEYS.SUBJECTS),
      events: get(KEYS.EVENTS),
      notes: get(KEYS.NOTES),
      drawing: get(KEYS.DRAWING),
      settings: get(KEYS.SETTINGS),
      exportDate: new Date().toISOString(),
    });
  },

  importAll(jsonStr) {
    try {
      const data = JSON.parse(jsonStr);
      if (data.profile) set(KEYS.PROFILE, data.profile);
      if (data.subjects) set(KEYS.SUBJECTS, data.subjects);
      if (data.events) set(KEYS.EVENTS, data.events);
      if (data.notes) set(KEYS.NOTES, data.notes);
      if (data.drawing) set(KEYS.DRAWING, data.drawing);
      if (data.settings) set(KEYS.SETTINGS, data.settings);
      return true;
    } catch {
      return false;
    }
  },

  clearAll() {
    Object.values(KEYS).forEach(k => del(k));
  },
};
