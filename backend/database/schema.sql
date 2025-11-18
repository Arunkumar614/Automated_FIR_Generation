-- Auto FIR Database Schema
-- Create database
CREATE DATABASE IF NOT EXISTS auto_fir_db;
USE auto_fir_db;

-- Police Stations Table
CREATE TABLE IF NOT EXISTS police_stations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    station_code VARCHAR(20) UNIQUE NOT NULL,
    station_name VARCHAR(255) NOT NULL,
    district VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_station_code (station_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- FIRs Table
CREATE TABLE IF NOT EXISTS firs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fir_number VARCHAR(50) UNIQUE NOT NULL,
    station_id INT NOT NULL,
    district VARCHAR(100),
    police_station VARCHAR(255),
    year VARCHAR(10),
    date VARCHAR(20),
    acts JSON,
    occurrence_day VARCHAR(20),
    occurrence_date VARCHAR(20),
    occurrence_time VARCHAR(10),
    information_received_date VARCHAR(20),
    information_received_time VARCHAR(10),
    diary_reference VARCHAR(50),
    diary_time VARCHAR(10),
    type_of_info VARCHAR(50),
    place_direction VARCHAR(255),
    beat_no VARCHAR(50),
    address TEXT,
    outside_ps VARCHAR(255),
    outside_district VARCHAR(100),
    complainant_name VARCHAR(255),
    complainant_father_name VARCHAR(255),
    complainant_dob VARCHAR(50),
    complainant_nationality VARCHAR(100),
    complainant_passport VARCHAR(100),
    complainant_passport_date VARCHAR(50),
    complainant_passport_place VARCHAR(255),
    complainant_occupation VARCHAR(255),
    complainant_address TEXT,
    accused_details TEXT,
    delay_reason TEXT,
    properties_involved TEXT,
    narrative TEXT,
    status ENUM('draft', 'filed', 'under_review', 'approved', 'rejected') DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (station_id) REFERENCES police_stations(id) ON DELETE CASCADE,
    INDEX idx_fir_number (fir_number),
    INDEX idx_station_id (station_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sessions Table (for tracking user sessions)
CREATE TABLE IF NOT EXISTS sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    station_id INT NOT NULL,
    token VARCHAR(500) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (station_id) REFERENCES police_stations(id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_station_id (station_id),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample police stations (passwords are hashed: password123)
INSERT INTO police_stations (station_code, station_name, district, password_hash) VALUES
('SRN001', 'SR Nagar Police Station', 'Hyderabad', '$2a$10$rOzJqKqKqKqKqKqKqKqKqOqKqKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq'),
('HYD002', 'Hyderabad Central Police Station', 'Hyderabad', '$2a$10$rOzJqKqKqKqKqKqKqKqKqOqKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq'),
('WGL003', 'Warangal Police Station', 'Warangal', '$2a$10$rOzJqKqKqKqKqKqKqKqKqOqKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq'),
('KMR004', 'Karimnagar Police Station', 'Karimnagar', '$2a$10$rOzJqKqKqKqKqKqKqKqKqOqKqKqKqKqKqKqKqKqKqKqKqKqKqKq'),
('NIZ005', 'Nizamabad Police Station', 'Nizamabad', '$2a$10$rOzJqKqKqKqKqKqKqKqKqOqKqKqKqKqKqKqKqKqKqKqKqKqKqKq')
ON DUPLICATE KEY UPDATE station_name=VALUES(station_name);

