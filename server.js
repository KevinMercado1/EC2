require('dotenv').config();
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const JWT_SECRET =
  process.env.JWT_SECRET || 'cambia_este_secreto_en_produccion';

// Usuario de ejemplo para pruebas (hash generado de "123456")
const DEMO_USER = {
  id: 1,
  email: process.env.DEMO_EMAIL || 'admin@ejemplo.com',
  passwordHash: process.env.DEMO_PASSWORD_HASH || bcrypt.hashSync('123456', 10),
};

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'auth-api' });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Correo y contraseña requeridos' });
  }

  const emailMatches = email.toLowerCase() === DEMO_USER.email.toLowerCase();
  const passwordMatches = await bcrypt.compare(
    password,
    DEMO_USER.passwordHash,
  );

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }

  const token = jwt.sign(
    { sub: DEMO_USER.id, email: DEMO_USER.email },
    JWT_SECRET,
    { expiresIn: '1h' },
  );

  return res.status(200).json({
    message: 'Login exitoso',
    token,
  });
});

app.listen(PORT, () => {
  console.log(
    `Servidor escuchando en el puerto localhost:http://localhost:${PORT}`,
  );
});
