const express = require('express');
const router = express.Router();
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Summary report: total consumption, bills, payments, outstanding per utility type
router.get('/summary', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT 
        u.name AS utility_type,
        COUNT(DISTINCT m.meter_id) AS total_meters,
        SUM(b.consumption) AS total_consumption,
        SUM(b.amount) AS total_billed,
        SUM(ISNULL(p.amount, 0)) AS total_paid,
        SUM(b.amount - ISNULL(p.amount,0)) AS total_outstanding
      FROM utility_type u
      LEFT JOIN meter m ON m.utility_type_id = u.utility_type_id
      LEFT JOIN bill b ON b.meter_id = m.meter_id
      LEFT JOIN (
        SELECT bill_id, SUM(amount) AS amount
        FROM payment
        GROUP BY bill_id
      ) p ON p.bill_id = b.bill_id
      GROUP BY u.name
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Customer-wise report
router.get('/customer/:customerId', async (req, res) => {
  const { customerId } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('customerId', sql.Int, customerId)
      .query(`
        SELECT c.name AS customer_name, u.name AS utility_type, m.meter_number,
               SUM(b.consumption) AS total_consumption,
               SUM(b.amount) AS total_billed,
               SUM(ISNULL(p.amount,0)) AS total_paid,
               SUM(b.amount - ISNULL(p.amount,0)) AS total_outstanding
        FROM customer c
        LEFT JOIN meter m ON m.customer_id = c.customer_id
        LEFT JOIN utility_type u ON m.utility_type_id = u.utility_type_id
        LEFT JOIN bill b ON b.meter_id = m.meter_id
        LEFT JOIN (
          SELECT bill_id, SUM(amount) AS amount
          FROM payment
          GROUP BY bill_id
        ) p ON p.bill_id = b.bill_id
        WHERE c.customer_id = @customerId
        GROUP BY c.name, u.name, m.meter_number
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
