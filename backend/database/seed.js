import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'auto_fir_db',
  port: process.env.DB_PORT || 3306,
};

const stations = [
  { code: 'SRN001', name: 'SR Nagar Police Station', district: 'Hyderabad', password: 'srnagar123' },
  { code: 'HYD002', name: 'Hyderabad Central Police Station', district: 'Hyderabad', password: 'hyd123' },
  { code: 'WGL003', name: 'Warangal Police Station', district: 'Warangal', password: 'wgl123' },
  { code: 'KMR004', name: 'Karimnagar Police Station', district: 'Karimnagar', password: 'kmr123' },
  { code: 'NIZ005', name: 'Nizamabad Police Station', district: 'Nizamabad', password: 'niz123' },
];

async function seedDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection({
      ...dbConfig,
      multipleStatements: true,
    });

    console.log('Connected to MySQL database');

    // Hash passwords and insert stations
    for (const station of stations) {
      const passwordHash = await bcrypt.hash(station.password, 10);
      
      await connection.execute(
        `INSERT INTO police_stations (station_code, station_name, district, password_hash)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
         station_name = VALUES(station_name),
         district = VALUES(district),
         password_hash = VALUES(password_hash)`,
        [station.code, station.name, station.district, passwordHash]
      );
      
      console.log(`✓ Seeded station: ${station.code} - ${station.name}`);
    }

    console.log('\n✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

seedDatabase();

