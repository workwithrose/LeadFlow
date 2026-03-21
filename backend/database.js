const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'leadflow.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Tasks
  db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    owner TEXT,
    priority TEXT,
    status TEXT,
    due_date TEXT,
    last_updated TEXT,
    next_action TEXT,
    notes TEXT,
    lifecycle_status TEXT DEFAULT 'active',
    is_blocked INTEGER DEFAULT 0
  )`);

  // Campaigns
  db.run(`CREATE TABLE IF NOT EXISTS campaigns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    client_name TEXT,
    status TEXT,
    leads_count INTEGER,
    owner TEXT,
    launch_date TEXT,
    last_updated TEXT,
    next_action TEXT,
    notes TEXT,
    lifecycle_status TEXT DEFAULT 'active',
    is_blocked INTEGER DEFAULT 0
  )`);

  // Pipeline Items
  db.run(`CREATE TABLE IF NOT EXISTS pipeline_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    owner TEXT,
    stage TEXT,
    due_date TEXT,
    last_updated TEXT,
    next_action TEXT,
    notes TEXT,
    lifecycle_status TEXT DEFAULT 'active',
    is_blocked INTEGER DEFAULT 0
  )`);

  // Automations
  db.run(`CREATE TABLE IF NOT EXISTS automations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    trigger TEXT,
    action TEXT,
    platform TEXT,
    status TEXT,
    owner TEXT,
    last_updated TEXT,
    next_action TEXT,
    notes TEXT,
    lifecycle_status TEXT DEFAULT 'active',
    is_blocked INTEGER DEFAULT 0
  )`);

  // Resources
  db.run(`CREATE TABLE IF NOT EXISTS resources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    category TEXT,
    link_or_file TEXT,
    notes TEXT
  )`);
});

module.exports = db;
