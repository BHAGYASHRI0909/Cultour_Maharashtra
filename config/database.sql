-- Create database
CREATE DATABASE IF NOT EXISTS cultour_maharashtra;
USE cultour_maharashtra;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('tourist', 'guide', 'admin') NOT NULL DEFAULT 'tourist',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Guides table
CREATE TABLE IF NOT EXISTS guides (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  region VARCHAR(100) NOT NULL,
  tour_categories VARCHAR(255) NOT NULL,
  hourly_rate DECIMAL(10, 2) NOT NULL,
  max_group_size INT NOT NULL,
  languages VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Availability table
CREATE TABLE IF NOT EXISTS availability (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guide_id INT NOT NULL,
  weekday ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  FOREIGN KEY (guide_id) REFERENCES guides(id) ON DELETE CASCADE
);

-- Bookings table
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
);

-- Insert default admin user (password: admin123)
INSERT INTO users (name, email, password, role) VALUES 
('Admin', 'admin@cultourmaharashtra.com', '$2b$10$5QvbapO2FvBHq/l1UrUQxeU6qLKlE7W.KIZVg7J5wHMBgVTJQKhCy', 'admin');

-- Insert test tourist (password: tourist123)
INSERT INTO users (name, email, password, role) VALUES 
('Test Tourist', 'tourist@example.com', '$2b$10$xJ1.U8F.j98VK5mN.MveA.RsJG.JQ5fHJKL6K2H4nZ.8xNrTm/n6.', 'tourist');

-- Insert test guide (password: guide123)
INSERT INTO users (name, email, password, role) VALUES 
('Test Guide', 'guide@example.com', '$2b$10$HfzIhGCCaxqyaIdGgjARSuOKAcm1Uy82YfLuNaajn6JrjLWy9Sj/W', 'guide');

-- Insert guide profile for test guide
INSERT INTO guides (user_id, region, tour_categories, hourly_rate, max_group_size, languages, description) VALUES 
(3, 'Pune', 'Heritage, Food Walk, Nature', 500.00, 10, 'English, Hindi, Marathi', 'Experienced guide with knowledge of Pune\'s rich history and culture.');

-- Insert availability for test guide
INSERT INTO availability (guide_id, weekday, start_time, end_time) VALUES 
(1, 'Monday', '09:00:00', '17:00:00'),
(1, 'Tuesday', '09:00:00', '17:00:00'),
(1, 'Wednesday', '09:00:00', '17:00:00'),
(1, 'Thursday', '09:00:00', '17:00:00'),
(1, 'Friday', '09:00:00', '17:00:00');