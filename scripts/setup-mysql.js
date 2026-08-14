import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const host = process.env.MYSQL_HOST || '127.0.0.1';
const port = Number(process.env.MYSQL_PORT || 3306);
const user = process.env.MYSQL_USER || 'root';
const password = process.env.MYSQL_PASSWORD || '';
const database = (process.env.MYSQL_DATABASE || 'clearance_db').replace(/[^a-zA-Z0-9_$]/g, '');

const envPath = path.join(rootDir, '.env');
if (!fs.existsSync(envPath)) {
  fs.writeFileSync(envPath, `MYSQL_HOST=${host}\nMYSQL_PORT=${port}\nMYSQL_USER=${user}\nMYSQL_PASSWORD=${password}\nMYSQL_DATABASE=${database}\nPORT=3001\n`);
}

try {
  const connection = await mysql.createConnection({ host, port, user, password });
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
  await connection.query(`USE \`${database}\``);
  await connection.query(`
    CREATE TABLE IF NOT EXISTS app_state (
      entity VARCHAR(50) PRIMARY KEY,
      payload JSON NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  await connection.end();

  console.log(`MySQL setup complete. Database '${database}' is ready.`);
} catch (error) {
  console.error('MySQL setup failed:', error.message);
  process.exit(1);
}
