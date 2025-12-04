const express = require('express');
const router = express.Router();
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Get all system users
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT user_id, username, full_name, role, email, active, created_at
      FROM system_users
      ORDER BY created_at DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Add a new system user
router.post('/', async (req, res) => {
  const { username, full_name, role, email, active } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('username', sql.VarChar, username)
      .input('full_name', sql.VarChar, full_name)
      .input('role', sql.VarChar, role)
      .input('email', sql.VarChar, email)
      .input('active', sql.Bit, active)
      .query(`
        INSERT INTO system_users (username, full_name, role, email, active)
        VALUES (@username, @full_name, @role, @email, @active)
      `);
    res.json({ message: 'User added successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Update a system user
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { full_name, role, email, active } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, id)
      .input('full_name', sql.VarChar, full_name)
      .input('role', sql.VarChar, role)
      .input('email', sql.VarChar, email)
      .input('active', sql.Bit, active)
      .query(`
        UPDATE system_users
        SET full_name=@full_name, role=@role, email=@email, active=@active
        WHERE user_id=@id
      `);
    res.json({ message: 'User updated successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Delete a system user
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM system_users WHERE user_id=@id');
    res.json({ message: 'User deleted successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
