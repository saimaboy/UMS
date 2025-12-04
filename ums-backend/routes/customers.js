const express = require('express');
const router = express.Router();
const sql = require('mssql');
const dbConfig = require('../dbConfig'); // MSSQL config

// Get all customers
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .query(`
        SELECT customer_id, account_number, name, type, address, phone, email, active, created_at
        FROM customer ORDER BY created_at DESC
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Get single customer
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("id", sql.Int, id)
      .query(`SELECT * FROM customer WHERE customer_id=@id`);
    res.json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Add new customer
router.post('/', async (req, res) => {
  const { account_number, name, type, address, phone, email } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input("account_number", sql.VarChar, account_number)
      .input("name", sql.VarChar, name)
      .input("type", sql.VarChar, type)
      .input("address", sql.VarChar, address)
      .input("phone", sql.VarChar, phone)
      .input("email", sql.VarChar, email)
      .query(`
        INSERT INTO customer (account_number, name, type, address, phone, email)
        VALUES (@account_number, @name, @type, @address, @phone, @email)
      `);
    res.json({ message: "Customer added successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Update customer
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { account_number, name, type, address, phone, email, active } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input("id", sql.Int, id)
      .input("account_number", sql.VarChar, account_number)
      .input("name", sql.VarChar, name)
      .input("type", sql.VarChar, type)
      .input("address", sql.VarChar, address)
      .input("phone", sql.VarChar, phone)
      .input("email", sql.VarChar, email)
      .input("active", sql.Bit, active)
      .query(`
        UPDATE customer
        SET account_number=@account_number, name=@name, type=@type,
            address=@address, phone=@phone, email=@email, active=@active
        WHERE customer_id=@id
      `);
    res.json({ message: "Customer updated successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Delete customer
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input("id", sql.Int, id)
      .query("DELETE FROM customer WHERE customer_id=@id");
    res.json({ message: "Customer deleted successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
