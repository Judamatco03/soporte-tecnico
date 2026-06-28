
const express = require('express');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 3000;

// ---- MIDDLEWARES ----
app.use(cors());
app.use(express.json());

// ---- ALMACENAMIENTO EN MEMORIA ----
// Los comentarios se guardan aquí mientras el servidor esté corriendo
const comentarios = [];

// ---- RUTAS ----

// GET / — verificar que el servidor está vivo
app.get('/', (req, res) => {
  res.json({ mensaje: 'Servidor de Soporte Técnico en línea ✓' });
});

// GET /comentarios — devolver todos los comentarios
app.get('/comentarios', (req, res) => {
  res.json(comentarios);
});

// POST /comentarios — recibir un nuevo comentario
app.post('/comentarios', (req, res) => {
  const { nombre, texto } = req.body;

  // Validación básica
  if (!nombre || !texto) {
    return res.status(400).json({ error: 'Nombre y texto son requeridos.' });
  }

  const nuevo = {
    id:     comentarios.length + 1,
    nombre: nombre.trim(),
    texto:  texto.trim(),
    fecha:  new Date().toLocaleString('es-CO', {
      hour:   '2-digit',
      minute: '2-digit',
      day:    '2-digit',
      month:  '2-digit',
      year:   'numeric'
    })
  };

  comentarios.push(nuevo);
  res.status(201).json(nuevo);
});

// ---- INICIAR SERVIDOR ----
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});