const {open} = require('sqlite');
const sqlite3 = require('sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'hrms.db');
let db = null;

const initializeDB = async () => {
    try {
        db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });

        await db.exec(`PRAGMA foreign_keys = ON;`);

        await db.exec(`CREATE TABLE IF NOT EXISTS organisations (
                        id INTEGER PRIMARY KEY,
                        name TEXT NOT NULL,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );`);

        await db.exec(`CREATE TABLE IF NOT EXISTS users (
                        id INTEGER PRIMARY KEY,
                        organisation_id INTEGER NOT NULL,
                        email TEXT UNIQUE NOT NULL,
                        password_hash TEXT NOT NULL,
                        name TEXT,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (organisation_id) REFERENCES organisations(id)
                            ON DELETE CASCADE
        );`);

        await db.exec(`CREATE TABLE IF NOT EXISTS employees (
                        id INTEGER PRIMARY KEY,
                        organisation_id INTEGER NOT NULL,
                        first_name TEXT,
                        last_name TEXT,
                        email TEXT,
                        phone TEXT,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (organisation_id) REFERENCES organisations(id)
                            ON DELETE CASCADE
        );`);

        await db.exec(`CREATE TABLE IF NOT EXISTS teams (
                        id INTEGER PRIMARY KEY,
                        organisation_id INTEGER NOT NULL,
                        name TEXT NOT NULL,
                        description TEXT,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (organisation_id) REFERENCES organisations(id)
                            ON DELETE CASCADE
        );`);

        await db.exec(`CREATE TABLE IF NOT EXISTS employee_teams (
                        id INTEGER PRIMARY KEY,
                        employee_id INTEGER NOT NULL,
                        team_id INTEGER NOT NULL,
                        assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        UNIQUE (employee_id, team_id), -- Prevents the same employee from being assigned twice
                        FOREIGN KEY (employee_id) REFERENCES employees(id)
                            ON DELETE CASCADE,
                        FOREIGN KEY (team_id) REFERENCES teams(id)
                            ON DELETE CASCADE
        );`);

        await db.exec(`CREATE TABLE IF NOT EXISTS logs (
                        id INTEGER PRIMARY KEY,
                        organisation_id INTEGER,
                        user_id INTEGER,
                        action TEXT NOT NULL,
                        meta TEXT, -- SQLite typically stores JSON as TEXT or BLOB
                        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (organisation_id) REFERENCES organisations(id)
                            ON DELETE SET NULL,
                        FOREIGN KEY (user_id) REFERENCES users(id)
                            ON DELETE SET NULL
        );`);

        console.log('Connected to the database successfully.');
    } catch (error) {
        console.error(`Error connecting to the database: ${error.message}`);
        process.exit(1);
    }
};

initializeDB;
module.exports = {db, initializeDB};