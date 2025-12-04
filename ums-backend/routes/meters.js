const express = require('express');
const router = express.Router();
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Get all meters
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT m.meter_id, m.meter_number, c.name AS customer_name, u.name AS utility_type, 
             m.installation_date, m.status, m.notes
      FROM meter m
      JOIN customer c ON m.customer_id = c.customer_id
      JOIN utility_type u ON m.utility_type_id = u.utility_type_id
      ORDER BY m.meter_id DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Get all customers for dropdown
router.get('/customers', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query("SELECT customer_id, name FROM customer ORDER BY name");
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Get all utility types for dropdown
router.get('/utility-types', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query("SELECT utility_type_id, name FROM utility_type ORDER BY name");
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Add new meter
router.post('/', async (req, res) => {
  const { meter_number, customer_id, utility_type_id, installation_date, status, notes } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input("meter_number", sql.VarChar, meter_number)
      .input("customer_id", sql.Int, customer_id)
      .input("utility_type_id", sql.Int, utility_type_id)
      .input("installation_date", sql.Date, installation_date)
      .input("status", sql.VarChar, status)
      .input("notes", sql.VarChar, notes)
      .query(`
        INSERT INTO meter (meter_number, customer_id, utility_type_id, installation_date, status, notes)
        VALUES (@meter_number, @customer_id, @utility_type_id, @installation_date, @status, @notes)
      `);
    res.json({ message: "Meter added successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Update meter
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { meter_number, customer_id, utility_type_id, installation_date, status, notes } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input("id", sql.Int, id)
      .input("meter_number", sql.VarChar, meter_number)
      .input("customer_id", sql.Int, customer_id)
      .input("utility_type_id", sql.Int, utility_type_id)
      .input("installation_date", sql.Date, installation_date)
      .input("status", sql.VarChar, status)
      .input("notes", sql.VarChar, notes)
      .query(`
        UPDATE meter
        SET meter_number=@meter_number, customer_id=@customer_id, utility_type_id=@utility_type_id,
            installation_date=@installation_date, status=@status, notes=@notes
        WHERE meter_id=@id
      `);
    res.json({ message: "Meter updated successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Delete meter
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input("id", sql.Int, id)
      .query("DELETE FROM meter WHERE meter_id=@id");
    res.json({ message: "Meter deleted successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
