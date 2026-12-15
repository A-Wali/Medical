const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const os = require('os');
const cron = require('node-cron');
const db = require('./db');
const seed = require('./seed');
const { createBackup } = require('./services/backupService');

const app = express();
const PORT = process.env.PORT || 5000;

// Seed database on first run if empty
seed();

// Security: hide Express signature & set security headers
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Simple in-memory rate limiter for login brute-force protection
const loginAttempts = new Map();
app.use('/api/auth/login', (req, res, next) => {
  if (req.method !== 'POST') return next();
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();
  const record = loginAttempts.get(ip) || { count: 0, resetAt: now + 15 * 60 * 1000 };
  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + 15 * 60 * 1000;
  }
  record.count += 1;
  loginAttempts.set(ip, record);
  if (record.count > 20) {
    return res.status(429).json({ error: 'Too many login attempts. Please try again in 15 minutes.' });
  }
  next();
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/tokens', require('./routes/tokens'));
app.use('/api/consultations', require('./routes/consultations'));
app.use('/api/referrals', require('./routes/referrals'));
app.use('/api/staff', require('./routes/staff'));
app.use('/api/payouts', require('./routes/payouts'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/medicines', require('./routes/medicines'));
app.use('/api/backups', require('./routes/backups'));
app.use('/api/settings', require('./routes/settings'));

// Serve built React frontend in production/offline mode
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(clientDist, 'index.html'));
    } else {
      res.status(404).json({ error: 'API endpoint not found' });
    }
  });
}

// Global error handler (prevents crashes & stack trace leaks)
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

// Daily automated backup scheduler (runs at 23:00 by default)
cron.schedule('0 23 * * *', async () => {
  try {
    const settings = db.prepare('SELECT auto_backup_enabled FROM clinic_settings WHERE id = 1').get();
    if (settings && settings.auto_backup_enabled) {
      console.log('Running scheduled daily backup...');
      await createBackup('scheduled');
    }
  } catch (err) {
    console.error('Scheduled backup failed:', err.message);
  }
});

function getLanAddresses() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`GreenCare Clinic & OPD Server running:`);
  console.log(`  Local:   http://localhost:${PORT}`);
  const lans = getLanAddresses();
  lans.forEach(ip => console.log(`  Network: http://${ip}:${PORT}`));
});
