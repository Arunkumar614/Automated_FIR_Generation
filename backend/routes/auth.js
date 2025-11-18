import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../database/db.js';

const router = express.Router();

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { stationCode, password } = req.body;

    if (!stationCode || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Police Station Code and Password are required' 
      });
    }

    // Find station by code
    const [stations] = await pool.execute(
      'SELECT id, station_code, station_name, district, password_hash FROM police_stations WHERE station_code = ?',
      [stationCode.toUpperCase()]
    );

    if (stations.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid Police Station Code or Password' 
      });
    }

    const station = stations[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, station.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid Police Station Code or Password' 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        stationId: station.id, 
        stationCode: station.station_code,
        stationName: station.station_name 
      },
      process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_in_production',
      { expiresIn: '24h' }
    );

    // Store session in database
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    await pool.execute(
      'INSERT INTO sessions (station_id, token, expires_at) VALUES (?, ?, ?)',
      [station.id, token, expiresAt]
    );

    res.json({
      success: true,
      token,
      user: {
        stationCode: station.station_code,
        stationName: station.station_name,
        district: station.district,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
});

// Logout endpoint
router.post('/logout', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (token) {
      await pool.execute('DELETE FROM sessions WHERE token = ?', [token]);
    }

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
});

// Verify token endpoint
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_in_production'
    );

    // Check if session exists in database
    const [sessions] = await pool.execute(
      'SELECT * FROM sessions WHERE token = ? AND expires_at > NOW()',
      [token]
    );

    if (sessions.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    // Get station details
    const [stations] = await pool.execute(
      'SELECT station_code, station_name, district FROM police_stations WHERE id = ?',
      [decoded.stationId]
    );

    if (stations.length === 0) {
      return res.status(401).json({ success: false, message: 'Station not found' });
    }

    res.json({
      success: true,
      user: {
        stationCode: stations[0].station_code,
        stationName: stations[0].station_name,
        district: stations[0].district,
      },
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
    console.error('Verify token error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;

