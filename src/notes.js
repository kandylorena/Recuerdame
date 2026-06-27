import { Storage } from './storage.js';

let _notesBound = false;

export function initNotes() {
  renderNotes();
  if (!_notesBound) {
    _notesBound = true;
    bindNotesEvents();
  }
}

function bindNotesEvents() {
  document.getElementById('addNoteBtn').addEventListener('click', () => openNoteModal(null));
  document.getElementById('noteForm').addEventListener('submit', (e) => { e.preventDefault(); saveNote(); });
  document.getElementById('cancelNote').addEventListener('click', closeNoteModal);
  document.getElementById('deleteNote').addEventListener('click', deleteCurrentNote);
  document.getElementById('notesSearch').addEventListener('input', renderNotes);
}

function renderNotes() {
  const grid = document.getElementById('notesGrid');
  const notes = Storage.getNotes();
  const search = document.getElementById('notesSearch').value.toLowerCase();

  const filtered = search
    ? notes.filter(n => n.title.toLowerCase().includes(search) || n.content.toLowerCase().includes(search))
    : notes;

  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;padding:40px">
      <p style="color:var(--text-muted);font-size:0.9rem">${search ? 'Sin resultados' : 'No hay notas aún. ¡Crea una!'}</p>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(n => {
    const subj = n.subjectId ? Storage.getSubjects().find(s => s.id === n.subjectId) : null;
    const date = new Date(n.createdAt);
    const dateStr = date.toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' });
    return `<div class="note-card" data-note-id="${n.id}">
      <h4>${n.title}</h4>
      <div class="note-preview">${n.content || 'Sin contenido'}</div>
      ${subj ? `<span class="note-subject-tag">${subj.name}</span>` : ''}
      <div class="note-date">${dateStr}</div>
    </div>`;
  }).join('');

  grid.querySelectorAll('.note-card').forEach(card => {
    card.addEventListener('click', () => {
      const note = Storage.getNotes().find(n => n.id === card.dataset.noteId);
      if (note) openNoteModal(note);
    });
  });
}

function openNoteModal(note) {
  const modal = document.getElementById('noteModal');
  const form = document.getElementById('noteForm');
  const title = document.getElementById('noteModalTitle');
  const deleteBtn = document.getElementById('deleteNote');

  form.reset();
  document.getElementById('noteId').value = '';
  deleteBtn.style.display = 'none';

  const subjSelect = document.getElementById('noteSubject');
  subjSelect.innerHTML = '<option value="">Sin materia</option>';
  Storage.getSubjects().forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.name;
    subjSelect.appendChild(opt);
  });

  if (note) {
    title.textContent = 'Editar Nota';
    document.getElementById('noteId').value = note.id;
    document.getElementById('noteTitle').value = note.title;
    document.getElementById('noteContent').value = note.content || '';
    if (note.subjectId) subjSelect.value = note.subjectId;
    deleteBtn.style.display = 'inline-flex';
  } else {
    title.textContent = 'Nueva Nota';
  }

  modal.style.display = 'flex';
}

function closeNoteModal() {
  document.getElementById('noteModal').style.display = 'none';
}

function saveNote() {
  const id = document.getElementById('noteId').value;
  const data = {
    title: document.getElementById('noteTitle').value,
    content: document.getElementById('noteContent').value,
    subjectId: document.getElementById('noteSubject').value || '',
  };

  if (id) {
    Storage.updateNote(id, data);
  } else {
    Storage.addNote(data);
  }

  closeNoteModal();
  renderNotes();
  showToast('Nota guardada');
}

function deleteCurrentNote() {
  const id = document.getElementById('noteId').value;
  if (id && confirm('¿Eliminar esta nota?')) {
    Storage.deleteNote(id);
    closeNoteModal();
    renderNotes();
    showToast('Nota eliminada');
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove('show'), 2000);
}
