import { Storage } from './storage.js';

export function initCanvas() {
  const canvas = document.getElementById('drawingCanvas');
  const ctx = canvas.getContext('2d');
  const toggleBtn = document.getElementById('toggleDraw');
  const clearBtn = document.getElementById('clearCanvas');
  const colorInput = document.getElementById('penColor');
  const sizeInput = document.getElementById('penSize');

  let isDrawing = false;
  let drawingEnabled = true;
  let currentColor = colorInput.value;
  let currentSize = parseInt(sizeInput.value);

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const stored = Storage.getDrawing();
    if (stored) restoreCanvasData(stored);
  }

  function restoreCanvasData(dataUrl) {
    const img = new Image();
    img.onload = () => { ctx.drawImage(img, 0, 0); };
    img.src = dataUrl;
  }

  function getPos(e) {
    const touch = e.touches ? e.touches[0] : e;
    return {
      x: touch.clientX,
      y: touch.clientY,
    };
  }

  function handleStart(e) {
    if (!drawingEnabled) return;
    if (e.target.closest('.canvas-controls, .btn-icon, input, select, button, textarea, a')) return;
    e.preventDefault();
    isDrawing = true;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = currentSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(pos.x, pos.y);
  }

  function handleMove(e) {
    if (!isDrawing || !drawingEnabled) return;
    e.preventDefault();
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  function handleEnd() {
    if (!isDrawing) return;
    isDrawing = false;
    ctx.beginPath();
    saveDrawing();
  }

  function saveDrawing() {
    try {
      Storage.saveDrawing(canvas.toDataURL());
    } catch {}
  }

  function loadDrawing() {
    const saved = Storage.getDrawing();
    if (saved) restoreCanvasData(saved);
  }

  function clearCanvas() {
    if (!confirm('¿Limpiar todo el dibujo?')) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    Storage.clearDrawing();
    showToast('Dibujo eliminado');
  }

  function toggleDrawing() {
    drawingEnabled = !drawingEnabled;
    canvas.style.cursor = drawingEnabled ? 'crosshair' : 'default';
    toggleBtn.classList.toggle('active', drawingEnabled);
    showToast(drawingEnabled ? '✏️ Dibujo activado' : '🔒 Dibujo desactivado');
  }

  toggleBtn.classList.add('active');

  colorInput.addEventListener('change', () => { currentColor = colorInput.value; });
  sizeInput.addEventListener('input', () => { currentSize = parseInt(sizeInput.value); });

  document.addEventListener('mousedown', handleStart);
  document.addEventListener('mousemove', handleMove);
  document.addEventListener('mouseup', handleEnd);

  document.addEventListener('touchstart', handleStart, { passive: false });
  document.addEventListener('touchmove', handleMove, { passive: false });
  document.addEventListener('touchend', handleEnd);
  document.addEventListener('touchcancel', handleEnd);

  toggleBtn.addEventListener('click', toggleDrawing);
  clearBtn.addEventListener('click', clearCanvas);
  window.addEventListener('resize', resize);

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  loadDrawing();
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._hide);
  t._hide = setTimeout(() => t.classList.remove('show'), 2000);
}
