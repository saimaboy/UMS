const express = require('express');
const router = express.Router();
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Get all tariffs
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT t.tariff_id, u.name AS utility_type, t.name AS tariff_name, t.rate_per_unit,
             t.effective_from, t.effective_to
      FROM tariff t
      JOIN utility_type u ON t.utility_type_id = u.utility_type_id
      ORDER BY t.effective_from DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Add a new tariff
router.post('/', async (req, res) => {
  const { utility_type_id, name, rate_per_unit, effective_from, effective_to } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('utility_type_id', sql.Int, utility_type_id)
      .input('name', sql.VarChar, name)
      .input('rate_per_unit', sql.Decimal(10,4), rate_per_unit)
      .input('effective_from', sql.Date, effective_from)
      .input('effective_to', sql.Date, effective_to)
      .query(`
        INSERT INTO tariff (utility_type_id, name, rate_per_unit, effective_from, effective_to)
        VALUES (@utility_type_id, @name, @rate_per_unit, @effective_from, @effective_to)
      `);
    res.json({ message: 'Tariff added successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Update a tariff
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { utility_type_id, name, rate_per_unit, effective_from, effective_to } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, id)
      .input('utility_type_id', sql.Int, utility_type_id)
      .input('name', sql.VarChar, name)
      .input('rate_per_unit', sql.Decimal(10,4), rate_per_unit)
      .input('effective_from', sql.Date, effective_from)
      .input('effective_to', sql.Date, effective_to)
      .query(`
        UPDATE tariff
        SET utility_type_id=@utility_type_id, name=@name, rate_per_unit=@rate_per_unit,
            effective_from=@effective_from, effective_to=@effective_to
        WHERE tariff_id=@id
      `);
    res.json({ message: 'Tariff updated successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Delete a tariff
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM tariff WHERE tariff_id=@id');
    res.json({ message: 'Tariff deleted successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
