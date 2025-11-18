import express from 'express';
import pool from '../database/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all FIRs for a station
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { stationId } = req.user;
    const { status, limit = 50, offset = 0 } = req.query;

    let query = 'SELECT * FROM firs WHERE station_id = ?';
    const params = [stationId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [firs] = await pool.execute(query, params);

    res.json({ success: true, data: firs });
  } catch (error) {
    console.error('Get FIRs error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Get single FIR by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { stationId } = req.user;

    const [firs] = await pool.execute(
      'SELECT * FROM firs WHERE id = ? AND station_id = ?',
      [id, stationId]
    );

    if (firs.length === 0) {
      return res.status(404).json({ success: false, message: 'FIR not found' });
    }

    res.json({ success: true, data: firs[0] });
  } catch (error) {
    console.error('Get FIR error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Create new FIR
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { stationId, stationCode, stationName } = req.user;
    const firData = req.body;

    // Generate FIR number
    const timestamp = Date.now();
    const firNumber = `TEST/${timestamp}`;

    // Insert FIR
    const [result] = await pool.execute(
      `INSERT INTO firs (
        fir_number, station_id, district, police_station, year, date, acts,
        occurrence_day, occurrence_date, occurrence_time,
        information_received_date, information_received_time,
        diary_reference, diary_time, type_of_info, place_direction, beat_no,
        address, outside_ps, outside_district,
        complainant_name, complainant_father_name, complainant_dob,
        complainant_nationality, complainant_passport, complainant_passport_date,
        complainant_passport_place, complainant_occupation, complainant_address,
        accused_details, delay_reason, properties_involved, narrative, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        firNumber,
        stationId,
        firData.district || '',
        firData.policeStation || stationName,
        firData.year || new Date().getFullYear().toString(),
        firData.date || new Date().toLocaleDateString('en-GB'),
        JSON.stringify(firData.acts || [{ act: 'IPC', sections: '379' }]),
        firData.occurrenceDay || '',
        firData.occurrenceDate || '',
        firData.occurrenceTime || '',
        firData.informationReceivedDate || new Date().toLocaleDateString('en-GB'),
        firData.informationReceivedTime || new Date().toTimeString().slice(0, 5),
        firData.diaryReference || `GD/${Math.floor(Math.random() * 10000)}`,
        firData.diaryTime || new Date().toTimeString().slice(0, 5),
        firData.typeOfInfo || 'Written',
        firData.placeDirection || 'Within city limits',
        firData.beatNo || 'TBF',
        firData.address || '',
        firData.outsidePS || '',
        firData.outsideDistrict || '',
        firData.complainantName || 'To be filled',
        firData.complainantFatherName || '',
        firData.complainantDOB || '',
        firData.complainantNationality || 'Indian',
        firData.complainantPassport || 'N/A',
        firData.complainantPassportDate || 'N/A',
        firData.complainantPassportPlace || 'N/A',
        firData.complainantOccupation || '',
        firData.complainantAddress || '',
        firData.accusedDetails || 'Unknown person; details in narrative.',
        firData.delayReason || 'No delay in reporting',
        firData.propertiesInvolved || 'None',
        firData.narrative || '',
        firData.status || 'draft',
      ]
    );

    const firId = result.insertId;

    // Get created FIR
    const [firs] = await pool.execute('SELECT * FROM firs WHERE id = ?', [firId]);

    res.status(201).json({ success: true, data: firs[0] });
  } catch (error) {
    console.error('Create FIR error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Update FIR
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { stationId } = req.user;
    const firData = req.body;

    // Check if FIR exists and belongs to station
    const [existing] = await pool.execute(
      'SELECT id FROM firs WHERE id = ? AND station_id = ?',
      [id, stationId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'FIR not found' });
    }

    // Update FIR
    await pool.execute(
      `UPDATE firs SET
        district = ?, police_station = ?, year = ?, date = ?, acts = ?,
        occurrence_day = ?, occurrence_date = ?, occurrence_time = ?,
        information_received_date = ?, information_received_time = ?,
        diary_reference = ?, diary_time = ?, type_of_info = ?, place_direction = ?, beat_no = ?,
        address = ?, outside_ps = ?, outside_district = ?,
        complainant_name = ?, complainant_father_name = ?, complainant_dob = ?,
        complainant_nationality = ?, complainant_passport = ?, complainant_passport_date = ?,
        complainant_passport_place = ?, complainant_occupation = ?, complainant_address = ?,
        accused_details = ?, delay_reason = ?, properties_involved = ?, narrative = ?, status = ?
      WHERE id = ? AND station_id = ?`,
      [
        firData.district,
        firData.policeStation,
        firData.year,
        firData.date,
        JSON.stringify(firData.acts),
        firData.occurrenceDay,
        firData.occurrenceDate,
        firData.occurrenceTime,
        firData.informationReceivedDate,
        firData.informationReceivedTime,
        firData.diaryReference,
        firData.diaryTime,
        firData.typeOfInfo,
        firData.placeDirection,
        firData.beatNo,
        firData.address,
        firData.outsidePS,
        firData.outsideDistrict,
        firData.complainantName,
        firData.complainantFatherName,
        firData.complainantDOB,
        firData.complainantNationality,
        firData.complainantPassport,
        firData.complainantPassportDate,
        firData.complainantPassportPlace,
        firData.complainantOccupation,
        firData.complainantAddress,
        firData.accusedDetails,
        firData.delayReason,
        firData.propertiesInvolved,
        firData.narrative,
        firData.status || 'draft',
        id,
        stationId,
      ]
    );

    // Get updated FIR
    const [firs] = await pool.execute('SELECT * FROM firs WHERE id = ?', [id]);

    res.json({ success: true, data: firs[0] });
  } catch (error) {
    console.error('Update FIR error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Delete FIR
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { stationId } = req.user;

    const [result] = await pool.execute(
      'DELETE FROM firs WHERE id = ? AND station_id = ?',
      [id, stationId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'FIR not found' });
    }

    res.json({ success: true, message: 'FIR deleted successfully' });
  } catch (error) {
    console.error('Delete FIR error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;

