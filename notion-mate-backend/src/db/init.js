const sql = require("mssql");
require('dotenv').config();

// Конфиг подключения к MSSQL
const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database:  "master", // сначала подключаемся к master, чтобы создать базу
  options: {
    encrypt: true,
    trustServerCertificate: true,
  },
};

async function createDatabase() {
  try {
    const pool = await sql.connect(config);
    console.log("Connected to MSSQL (master)");

    // Создаём базу, если нет
    await pool.request().query(`
      IF DB_ID('poinote') IS NULL
        CREATE DATABASE poinote;
    `);
    console.log("Database 'poinote' ready.");
    await pool.close();
  } catch (err) {
    console.error("DB Init Error:", err);
    process.exit(1);
  }
}

async function createTables() {
  // Подключаемся к самой базе
  const pool = await sql.connect({
    ...config,
    database: "poinote",
  });

  console.log("Creating tables...");

  // Таблица users
  await pool.request().query(`
    IF OBJECT_ID('users', 'U') IS NULL
    CREATE TABLE users (
      id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
      user_name NVARCHAR(255),
      email NVARCHAR(255) UNIQUE NOT NULL,
      password_hash NVARCHAR(255) NULL,
      oauth_provider NVARCHAR(50) NULL,
      oauth_id NVARCHAR(255) NULL,
      created_at DATETIME2 DEFAULT GETDATE()
    );
  `);

  // Таблица workspaces
  await pool.request().query(`
    IF OBJECT_ID('workspaces', 'U') IS NULL
    CREATE TABLE workspaces (
      id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
      name NVARCHAR(255) NOT NULL,
      owner_id UNIQUEIDENTIFIER NOT NULL,
      created_at DATETIME2 DEFAULT GETDATE()
    );
  `);

  // Таблица workspace_members
  await pool.request().query(`
    IF OBJECT_ID('workspace_members', 'U') IS NULL
    CREATE TABLE workspace_members (
      id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
      workspace_id UNIQUEIDENTIFIER NOT NULL,
      user_id UNIQUEIDENTIFIER NOT NULL,
      role NVARCHAR(50) NOT NULL
    );
  `);

  // Таблица notes
  await pool.request().query(`
    IF OBJECT_ID('notes', 'U') IS NULL
    CREATE TABLE notes (
      id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
      workspace_id UNIQUEIDENTIFIER NOT NULL,
      title NVARCHAR(255),
      content NVARCHAR(MAX),
      created_by UNIQUEIDENTIFIER,
      created_at DATETIME2 DEFAULT GETDATE(),
      updated_at DATETIME2 DEFAULT GETDATE()
    );
  `);

  // Таблица attachments
  await pool.request().query(`
    IF OBJECT_ID('attachments', 'U') IS NULL
    CREATE TABLE attachments (
      id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
      note_id UNIQUEIDENTIFIER NOT NULL,
      file_name NVARCHAR(255),
      file_path NVARCHAR(500),
      file_size INT,
      uploaded_by UNIQUEIDENTIFIER,
      uploaded_at DATETIME2 DEFAULT GETDATE()
    );
  `);

  console.log("All tables are ready.");
  await pool.close();
}

async function init() {
  await createDatabase();
  await createTables();
  console.log("✅ DB initialization complete!");
  process.exit(0);
}

init();