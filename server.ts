import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import session from 'express-session';
import cors from 'cors';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('wardrobe.db');

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    password TEXT
  );

  CREATE TABLE IF NOT EXISTS wardrobe (
    id TEXT PRIMARY KEY,
    userId TEXT,
    name TEXT,
    category TEXT,
    color TEXT,
    occasions TEXT,
    seasons TEXT,
    imageUrl TEXT,
    createdAt INTEGER,
    FOREIGN KEY(userId) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(cors());
  app.use(session({
    secret: 'wardrobe-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { 
      secure: false, // Set to true if using https
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // Auth Routes
  app.post('/api/auth/signup', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    try {
      const id = crypto.randomUUID();
      const hashedPassword = await bcrypt.hash(password, 10);
      const stmt = db.prepare('INSERT INTO users (id, email, password) VALUES (?, ?, ?)');
      stmt.run(id, email, hashedPassword);
      
      (req.session as any).userId = id;
      res.json({ id, email });
    } catch (e: any) {
      if (e.code === 'SQLITE_CONSTRAINT') {
        res.status(400).json({ error: 'Email already exists' });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;

    if (user && await bcrypt.compare(password, user.password)) {
      (req.session as any).userId = user.id;
      res.json({ id: user.id, email: user.email });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get('/api/auth/me', (req, res) => {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: 'Not authenticated' });

    const user = db.prepare('SELECT id, email FROM users WHERE id = ?').get(userId) as any;
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: 'User not found' });
    }
  });

  // Wardrobe Routes
  app.get('/api/wardrobe', (req, res) => {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: 'Not authenticated' });

    const items = db.prepare('SELECT * FROM wardrobe WHERE userId = ? ORDER BY createdAt DESC').all(userId) as any[];
    const formattedItems = items.map(item => ({
      ...item,
      occasions: item.occasions.split(','),
      seasons: item.seasons.split(',')
    }));
    res.json(formattedItems);
  });

  app.post('/api/wardrobe', (req, res) => {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: 'Not authenticated' });

    const { id, name, category, color, occasions, seasons, imageUrl, createdAt } = req.body;
    const stmt = db.prepare(`
      INSERT INTO wardrobe (id, userId, name, category, color, occasions, seasons, imageUrl, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(id, userId, name, category, color, occasions.join(','), seasons.join(','), imageUrl, createdAt);
    res.json({ success: true });
  });

  app.delete('/api/wardrobe/:id', (req, res) => {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: 'Not authenticated' });

    const { id } = req.params;
    const stmt = db.prepare('DELETE FROM wardrobe WHERE id = ? AND userId = ?');
    stmt.run(id, userId);
    res.json({ success: true });
  });

  // Vite Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
