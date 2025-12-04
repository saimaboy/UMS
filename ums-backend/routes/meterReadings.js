const express = require('express');
const router = express.Router();
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Get all meter readings
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT mr.reading_id, mr.meter_id, m.meter_number, c.name AS customer_name,
             u.name AS utility_type, mr.reading_date, mr.reading_value, mr.recorded_by
      FROM meter_reading mr
      JOIN meter m ON mr.meter_id = m.meter_id
      JOIN customer c ON m.customer_id = c.customer_id
      JOIN utility_type u ON m.utility_type_id = u.utility_type_id
      ORDER BY mr.reading_date DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Get readings for a specific meter
router.get('/:meterId', async (req, res) => {
  const { meterId } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('meterId', sql.Int, meterId)
      .query(`
        SELECT reading_id, reading_date, reading_value, recorded_by
        FROM meter_reading
        WHERE meter_id = @meterId
        ORDER BY reading_date DESC
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Add new meter reading
router.post('/', async (req, res) => {
  const { meter_id, reading_date, reading_value, recorded_by } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('meter_id', sql.Int, meter_id)
      .input('reading_date', sql.Date, reading_date)
      .input('reading_value', sql.Decimal(12,4), reading_value)
      .input('recorded_by', sql.VarChar, recorded_by)
      .query(`
        INSERT INTO meter_reading (meter_id, reading_date, reading_value, recorded_by)
        VALUES (@meter_id, @reading_date, @reading_value, @recorded_by)
      `);
    res.json({ message: 'Meter reading added successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Update a meter reading
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { reading_date, reading_value, recorded_by } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, id)
      .input('reading_date', sql.Date, reading_date)
      .input('reading_value', sql.Decimal(12,4), reading_value)
      .input('recorded_by', sql.VarChar, recorded_by)
      .query(`
        UPDATE meter_reading
        SET reading_date=@reading_date, reading_value=@reading_value, recorded_by=@recorded_by
        WHERE reading_id=@id
      `);
    res.json({ message: 'Meter reading updated successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Delete a meter reading
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM meter_reading WHERE reading_id=@id');
    res.json({ message: 'Meter reading deleted successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
