
const API_URL = 'https://soporte-tecnico-backend.onrender.com'; 

/* ---- ANIMACIÓN DE DIAGNÓSTICO ---- */
function animateBar(barId, valId, target) {
  const bar = document.getElementById(barId);
  const val = document.getElementById(valId);
  if (!bar || !val) return;

  let current = 0;
  const step = target / 50;

  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    bar.style.width = current + '%';
    val.textContent = Math.round(current) + '%';
    if (current >= target) clearInterval(timer);
  }, 25);
}

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    animateBar('bar1', 'val1', 77);
    animateBar('bar2', 'val2', 64);
    animateBar('bar3', 'val3', 95);
  }, 500);

  cargarComentarios();

  document.getElementById('btn-enviar')
    .addEventListener('click', enviarComentario);
  
  // ---- TEMA CLARO / OSCURO ----
  const btnTema = document.getElementById('btn-tema');
  const iconTema = document.getElementById('icon-tema');

  // Recordar preferencia guardada
  const temaGuardado = localStorage.getItem('tema');
  if (temaGuardado === 'light') aplicarTema('light');

  btnTema.addEventListener('click', () => {
    const esClaro = document.body.classList.contains('light');
    aplicarTema(esClaro ? 'dark' : 'light');
  });

  function aplicarTema(tema) {
    if (tema === 'light') {
      document.body.classList.add('light');
      iconTema.className = 'ti ti-sun';
      localStorage.setItem('tema', 'light');
    } else {
      document.body.classList.remove('light');
      iconTema.className = 'ti ti-moon';
      localStorage.setItem('tema', 'dark');
    }
  }
});

/* ---- ENVIAR COMENTARIO AL BACKEND ---- */
async function enviarComentario() {
  const nombre = document.getElementById('inp-nombre').value.trim();
  const texto = document.getElementById('inp-comentario').value.trim();
  const statusMsg = document.getElementById('status-msg');

  if (!nombre || !texto) {
    mostrarStatus('⚠ por favor completa todos los campos.', 'warn');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/comentarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, texto })
    });

    if (!res.ok) throw new Error('Error del servidor');

    document.getElementById('inp-nombre').value = '';
    document.getElementById('inp-comentario').value = '';

    mostrarStatus('✓ comentario registrado', 'ok');
    cargarComentarios();

  } catch (err) {
    console.error(err);
    mostrarStatus('✗ no se pudo conectar al servidor.', 'error');
  }
}

/* ---- CARGAR COMENTARIOS DESDE EL BACKEND ---- */
async function cargarComentarios() {
  try {
    const res = await fetch(`${API_URL}/comentarios`);
    if (!res.ok) throw new Error('Error al obtener comentarios');

    const comentarios = await res.json();
    renderComentarios(comentarios);

  } catch (err) {
    console.error('No se pudieron cargar los comentarios:', err);
  }
}

/* ---- RENDERIZAR COMENTARIOS EN EL DOM ---- */
function renderComentarios(comentarios) {
  const lista = document.getElementById('lista-comentarios');
  const emptyMsg = document.getElementById('empty-msg');

  if (!comentarios || comentarios.length === 0) {
    if (emptyMsg) emptyMsg.style.display = 'block';
    const items = lista.querySelectorAll('.comment-item');
    items.forEach(i => i.remove());
    return;
  }

  if (emptyMsg) emptyMsg.style.display = 'none';

  const items = lista.querySelectorAll('.comment-item');
  items.forEach(i => i.remove());

  comentarios.forEach(c => {
    const div = document.createElement('div');
    div.className = 'comment-item';
    div.innerHTML = `
      <div class="comment-name">${escapar(c.nombre)}</div>
      <div class="comment-text">${escapar(c.texto)}</div>
      <div class="comment-time">${c.fecha || ''}</div>
    `;
    lista.appendChild(div);
  });
}

/* ---- HELPERS ---- */
function mostrarStatus(msg, tipo) {
  const el = document.getElementById('status-msg');
  el.textContent = msg;
  el.style.color = tipo === 'ok' ? '#22C55E' : tipo === 'warn' ? '#F59E0B' : '#EF4444';
  setTimeout(() => { el.textContent = ''; }, 3000);
}

function escapar(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
