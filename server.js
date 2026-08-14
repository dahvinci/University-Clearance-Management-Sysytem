import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3001;
const dataDir = path.join(__dirname, 'data');
const dbFile = path.join(dataDir, 'db.json');
const seedFile = path.join(dataDir, 'seed.json');

app.use(express.json());

let mysqlPool = null;

app.get('/', (_req, res) => {
  res.json({
    message: 'Clearance Management System API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      database: 'GET /api/db',
      updateDatabase: 'POST /api/db',
      reset: 'POST /api/reset'
    },
    frontend: 'http://localhost:3000/'
  });
});

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function readSeed() {
  ensureDataDir();
  if (!fs.existsSync(seedFile)) {
    return {
      users: [],
      departments: [],
      clearances: [],
      certificates: [],
      logs: []
    };
  }

  return JSON.parse(fs.readFileSync(seedFile, 'utf8'));
}

function ensureDbFile() {
  ensureDataDir();
  if (!fs.existsSync(dbFile)) {
    fs.writeFileSync(dbFile, JSON.stringify(readSeed(), null, 2));
  }
}

function readDb() {
  ensureDbFile();
  return JSON.parse(fs.readFileSync(dbFile, 'utf8'));
}

function writeDb(payload) {
  ensureDataDir();
  fs.writeFileSync(dbFile, JSON.stringify(payload, null, 2));
}

async function ensureMysqlReady() {
  //creates the MySQL pool and handles the case where MySQL is not available, falling back to local JSON storage
  if (mysqlPool) {
    return mysqlPool;
  }

  const hasMysqlConfig = Boolean(process.env.MYSQL_HOST || process.env.MYSQL_USER || process.env.MYSQL_DATABASE);
  if (!hasMysqlConfig) {
    return null;
  }

  const host = process.env.MYSQL_HOST || '127.0.0.1';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';
  const database = (process.env.MYSQL_DATABASE || 'clearance_db').replace(/[^a-zA-Z0-9_$]/g, '');

  try {
    const setupConnection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      connectTimeout: 4000
    });

    await setupConnection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
    await setupConnection.end();

    mysqlPool = await mysql.createPool({
      host,
      port,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 4000
    });

    await mysqlPool.query(`
      CREATE TABLE IF NOT EXISTS app_state (
        entity VARCHAR(50) PRIMARY KEY,
        payload JSON NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    return mysqlPool;
  } catch (error) {
    console.warn('MySQL is not available, falling back to local JSON storage.', error.message);
    mysqlPool = null;
    return null;
  }
}

async function readDbFromMysql(pool) {
  const [rows] = await pool.query('SELECT entity, payload FROM app_state WHERE entity = ?', ['app_state']);
  
  if (rows.length === 0) {
    return {
      users: [],
      departments: [],
      clearances: [],
      certificates: [],
      logs: []
    };
  }

  const row = rows[0];
  const entityData = typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload;
  
  return {
    users: entityData.users || [],
    departments: entityData.departments || [],
    clearances: entityData.clearances || [],
    certificates: entityData.certificates || [],
    logs: entityData.logs || []
  };
}

async function writeDbToMysql(pool, payload) {
  const appStatePayload = {
    users: payload.users || [],
    departments: payload.departments || [],
    clearances: payload.clearances || [],
    certificates: payload.certificates || [],
    logs: payload.logs || []
  };

  await pool.query(
    'INSERT INTO app_state (entity, payload) VALUES (?, ?) ON DUPLICATE KEY UPDATE payload = VALUES(payload)',
    ['app_state', JSON.stringify(appStatePayload)]
  );
}

app.get('/api/health', async (_req, res) => {
  const pool = await ensureMysqlReady();
  res.json({
    ok: true,
    message: 'Clearance management database API is running.',
    database: pool ? 'mysql' : 'file'
  });
});

app.get('/api/db', async (_req, res) => {
  const pool = await ensureMysqlReady();
  if (pool) {
    const payload = await readDbFromMysql(pool);
    return res.json(payload);
  }

  return res.json(readDb());
});

app.post('/api/db', async (req, res) => {
  const payload = req.body;
  if (!payload || typeof payload !== 'object') {
    return res.status(400).json({ error: 'A JSON object is required.' });
  }

  const pool = await ensureMysqlReady();
  if (pool) {
    await writeDbToMysql(pool, payload);
    return res.json({ ok: true, database: 'mysql' });
  }

  writeDb(payload);
  return res.json({ ok: true, database: 'file' });
});

app.post('/api/reset', async (_req, res) => {
  const seed = readSeed();
  const pool = await ensureMysqlReady();
  if (pool) {
    await writeDbToMysql(pool, seed);
    return res.json({ ok: true, database: 'mysql' });
  }

  writeDb(seed);
  return res.json({ ok: true, database: 'file' });
});

app.listen(port, () => {
  console.log(`Database API listening on http://localhost:${port}`);
});
