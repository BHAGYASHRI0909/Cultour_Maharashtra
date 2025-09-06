const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
  try {
    // First create a connection without specifying a database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    });

    console.log('Connected to MySQL server');

    // Create database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    console.log(`Database ${process.env.DB_NAME} created or already exists`);

    // Use the database
    await connection.query(`USE ${process.env.DB_NAME}`);
    console.log(`Using database ${process.env.DB_NAME}`);

    // Create users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('tourist', 'guide', 'admin') NOT NULL DEFAULT 'tourist',
        age INT,
        nationality VARCHAR(100),
        contact VARCHAR(20),
        gender ENUM('male', 'female', 'other'),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Users table created or already exists');

    // Create guides table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS guides (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        region VARCHAR(100) NOT NULL,
        tour_categories VARCHAR(255) NOT NULL,
        hourly_rate DECIMAL(10, 2) NOT NULL,
        max_group_size INT NOT NULL,
        languages VARCHAR(255) NOT NULL,
        description TEXT,
        license_number VARCHAR(100),
        license_authority VARCHAR(100),
        license_issue_date DATE,
        license_expiry_date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('Guides table created or already exists');

    // Create availability table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS availability (
        id INT AUTO_INCREMENT PRIMARY KEY,
        guide_id INT NOT NULL,
        weekday ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL,
        FOREIGN KEY (guide_id) REFERENCES guides(id) ON DELETE CASCADE
      )
    `);
    console.log('Availability table created or already exists');

    // Create bookings table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        guide_id INT NOT NULL,
        date DATE NOT NULL,
        start_time TIME NOT NULL,
        duration INT NOT NULL,
        group_size INT NOT NULL,
        total_amount DECIMAL(10, 2) NOT NULL,
        commission DECIMAL(10, 2) NOT NULL,
        is_paid BOOLEAN DEFAULT FALSE,
        meeting_point TEXT NOT NULL,
        note TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (guide_id) REFERENCES guides(id) ON DELETE CASCADE
      )
    `);
    console.log('Bookings table created or already exists');

    // Check if admin user exists
    const [adminUsers] = await connection.query(
      'SELECT * FROM users WHERE email = ? AND role = ?',
      ['admin@cultourmaharashtra.com', 'admin']
    );

    // Insert admin user if not exists
    if (adminUsers.length === 0) {
      await connection.query(`
        INSERT INTO users (name, email, password, role) VALUES 
        ('Admin', 'admin@cultourmaharashtra.com', '$2b$10$5QvbapO2FvBHq/l1UrUQxeU6qLKlE7W.KIZVg7J5wHMBgVTJQKhCy', 'admin')
      `);
      console.log('Admin user created');
    } else {
      console.log('Admin user already exists');
    }

    // Check if test tourist exists
    const [tourists] = await connection.query(
      'SELECT * FROM users WHERE email = ? AND role = ?',
      ['tourist@example.com', 'tourist']
    );

    // Insert test tourist if not exists
    if (tourists.length === 0) {
      await connection.query(`
        INSERT INTO users (name, email, password, role, age, nationality, contact, gender) VALUES 
        ('Test Tourist', 'tourist@example.com', '$2b$10$xJ1.U8F.j98VK5mN.MveA.RsJG.JQ5fHJKL6K2H4nZ.8xNrTm/n6.', 'tourist', 30, 'Indian', '+91 9876543210', 'male')
      `);
      console.log('Test tourist created');
    } else {
      console.log('Test tourist already exists');
    }

    // Check if test guide exists
    const [guides] = await connection.query(
      'SELECT * FROM users WHERE email = ? AND role = ?',
      ['guide@example.com', 'guide']
    );

    // Insert test guide if not exists
    let guideId = null;
    if (guides.length === 0) {
      const [result] = await connection.query(`
        INSERT INTO users (name, email, password, role, age, nationality, contact, gender) VALUES 
        ('Test Guide', 'guide@example.com', '$2b$10$HfzIhGCCaxqyaIdGgjARSuOKAcm1Uy82YfLuNaajn6JrjLWy9Sj/W', 'guide', 35, 'Indian', '+91 8765432109', 'male')
      `);
      guideId = result.insertId;
      console.log('Test guide created');
    } else {
      guideId = guides[0].id;
      console.log('Test guide already exists');
    }

    // Check if guide profile exists
    const [guideProfiles] = await connection.query(
      'SELECT * FROM guides WHERE user_id = ?',
      [guideId]
    );

    // Insert guide profile if not exists
    let guideProfileId = null;
    if (guideProfiles.length === 0 && guideId) {
      const [result] = await connection.query(`
        INSERT INTO guides (user_id, region, tour_categories, hourly_rate, max_group_size, languages, description, license_number, license_authority, license_issue_date, license_expiry_date) VALUES 
        (?, 'Pune', 'Heritage, Food Walk, Nature', 500.00, 10, 'English, Hindi, Marathi', 'Experienced guide with knowledge of Pune\'s rich history and culture.', 'MH-GUIDE-12345', 'Maharashtra Tourism Development Corporation', '2023-01-01', '2025-12-31')
      `, [guideId]);
      guideProfileId = result.insertId;
      console.log('Guide profile created');
    } else if (guideProfiles.length > 0) {
      guideProfileId = guideProfiles[0].id;
      console.log('Guide profile already exists');
    }

    // Check if availability exists
    const [availabilities] = await connection.query(
      'SELECT * FROM availability WHERE guide_id = ?',
      [guideProfileId]
    );

    // Insert availability if not exists
    if (availabilities.length === 0 && guideProfileId) {
      await connection.query(`
        INSERT INTO availability (guide_id, weekday, start_time, end_time) VALUES 
        (?, 'Monday', '09:00:00', '17:00:00'),
        (?, 'Tuesday', '09:00:00', '17:00:00'),
        (?, 'Wednesday', '09:00:00', '17:00:00'),
        (?, 'Thursday', '09:00:00', '17:00:00'),
        (?, 'Friday', '09:00:00', '17:00:00')
      `, [guideProfileId, guideProfileId, guideProfileId, guideProfileId, guideProfileId]);
      console.log('Guide availability created');
    } else {
      console.log('Guide availability already exists');
    }

    console.log('Database setup completed successfully');
    await connection.end();
  } catch (error) {
    console.error('Error setting up database:', error);
    process.exit(1);
  }
}

setupDatabase();