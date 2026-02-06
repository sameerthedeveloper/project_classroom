import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';

// When running in production (packaged), allow DB to be in user data
const dbPath = app.isPackaged
    ? path.join(app.getPath('userData'), 'classroom.db')
    : path.join(__dirname, '../../classroom.db');

export const db = new Database(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_active INTEGER DEFAULT 1
  );
  
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER,
    socket_id TEXT,
    name TEXT,
    is_focused INTEGER DEFAULT 1,
    connected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(session_id) REFERENCES sessions(id)
  );
`);
