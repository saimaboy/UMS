const express = require('express');
const router = express.Router();
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Get all slabs
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT s.slab_id, s.tariff_id, t.name AS tariff_name, s.slab_min, s.slab_max, s.rate, s.slab_order
      FROM tariff_slab s
      JOIN tariff t ON s.tariff_id = t.tariff_id
      ORDER BY s.tariff_id, s.slab_order
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Add a slab
router.post('/', async (req, res) => {
  const { tariff_id, slab_min, slab_max, rate, slab_order } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('tariff_id', sql.Int, tariff_id)
      .input('slab_min', sql.Decimal(12,4), slab_min)
      .input('slab_max', sql.Decimal(12,4), slab_max)
      .input('rate', sql.Decimal(10,4), rate)
      .input('slab_order', sql.Int, slab_order)
      .query(`
        INSERT INTO tariff_slab (tariff_id, slab_min, slab_max, rate, slab_order)
        VALUES (@tariff_id, @slab_min, @slab_max, @rate, @slab_order)
      `);
    res.json({ message: 'Tariff slab added successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Update a slab
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { tariff_id, slab_min, slab_max, rate, slab_order } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, id)
      .input('tariff_id', sql.Int, tariff_id)
      .input('slab_min', sql.Decimal(12,4), slab_min)
      .input('slab_max', sql.Decimal(12,4), slab_max)
      .input('rate', sql.Decimal(10,4), rate)
      .input('slab_order', sql.Int, slab_order)
      .query(`
        UPDATE tariff_slab
        SET tariff_id=@tariff_id, slab_min=@slab_min, slab_max=@slab_max, rate=@rate, slab_order=@slab_order
        WHERE slab_id=@id
      `);
    res.json({ message: 'Tariff slab updated successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Delete a slab
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM tariff_slab WHERE slab_id=@id');
    res.json({ message: 'Tariff slab deleted successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
