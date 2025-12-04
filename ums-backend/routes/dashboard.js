const express = require('express');
const router = express.Router();
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Dashboard summary
router.get('/summary', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);

    const customers = await pool.request().query("SELECT COUNT(*) AS total_customers FROM customer");
    const meters = await pool.request().query("SELECT COUNT(*) AS total_meters FROM meter");
    const bills = await pool.request().query("SELECT COUNT(*) AS total_bills, SUM(amount) AS total_amount FROM bill");
    const payments = await pool.request().query("SELECT SUM(amount) AS total_payments FROM payment");

    res.json({
      total_customers: customers.recordset[0].total_customers,
      total_meters: meters.recordset[0].total_meters,
      total_bills: bills.recordset[0].total_bills,
      total_billed_amount: bills.recordset[0].total_amount,
      total_payments: payments.recordset[0].total_payments
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
