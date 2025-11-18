import express from 'express';
import pool from '../database/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get dashboard statistics
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { stationId } = req.user;

    // Get total cases
    const [totalResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM firs WHERE station_id = ?',
      [stationId]
    );
    const totalCases = totalResult[0].total;

    // Get filed cases
    const [filedResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM firs WHERE station_id = ? AND status = "filed"',
      [stationId]
    );
    const filedCases = filedResult[0].total;

    // Get under review cases
    const [reviewResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM firs WHERE station_id = ? AND status = "under_review"',
      [stationId]
    );
    const underReview = reviewResult[0].total;

    // Get pending cases
    const [pendingResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM firs WHERE station_id = ? AND status IN ("draft", "pending")',
      [stationId]
    );
    const pending = pendingResult[0].total;

    // Get resolved cases
    const [resolvedResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM firs WHERE station_id = ? AND status = "approved"',
      [stationId]
    );
    const resolved = resolvedResult[0].total;

    // Get recent FIRs (last 5)
    const [recentFirs] = await pool.execute(
      `SELECT id, fir_number, complainant_name, status, created_at 
       FROM firs 
       WHERE station_id = ? 
       ORDER BY created_at DESC 
       LIMIT 5`,
      [stationId]
    );

    res.json({
      success: true,
      data: {
        totalCases,
        filedCases,
        underReview,
        pending,
        resolved,
        recentFirs: recentFirs.map(fir => ({
          id: fir.id,
          firNumber: fir.fir_number,
          complainantName: fir.complainant_name,
          status: fir.status,
          createdAt: fir.created_at,
        })),
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;

