import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'issue_tracker',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// ✅ pool for app usage
const pool = mysql.createPool(dbConfig);

// ✅ initialize DB + tables
export const initializeDatabase = async () => {
  // connect WITHOUT database first
  const connection = await mysql.createConnection({
    host: dbConfig.host,
    user: dbConfig.user,
    password: dbConfig.password
  });

  // ✅ create database (this is OK with execute)
  await connection.execute(`CREATE DATABASE IF NOT EXISTS issue_tracker`);

  // ❌ REMOVE THIS LINE (important)
  // await connection.execute(`USE issue_tracker`);

  // ✅ switch DB using query (NOT execute)
  await connection.query(`USE issue_tracker`);

  // create tables
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS issues (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      status ENUM('Open', 'In Progress', 'Resolved', 'Closed') DEFAULT 'Open',
      priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
      severity ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
      user_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await connection.end();
  console.log('✅ Database initialized successfully');
};

export default pool;