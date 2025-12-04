const express = require('express');
const router = express.Router();
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Get all payments
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
      SELECT p.payment_id, p.bill_id, b.bill_number, c.name AS customer_name,
             p.payment_date, p.amount, p.method, p.reference, p.received_by
      FROM payment p
      JOIN bill b ON p.bill_id = b.bill_id
      JOIN meter m ON b.meter_id = m.meter_id
      JOIN customer c ON m.customer_id = c.customer_id
      ORDER BY p.payment_date DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Get payments by bill
router.get('/bill/:billId', async (req, res) => {
  const { billId } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input('billId', sql.Int, billId)
      .query(`
        SELECT payment_id, payment_date, amount, method, reference, received_by
        FROM payment
        WHERE bill_id = @billId
        ORDER BY payment_date DESC
      `);
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Add a payment
router.post('/', async (req, res) => {
  const { bill_id, payment_date, amount, method, reference, received_by } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('bill_id', sql.Int, bill_id)
      .input('payment_date', sql.Date, payment_date)
      .input('amount', sql.Decimal(12,2), amount)
      .input('method', sql.VarChar, method)
      .input('reference', sql.VarChar, reference)
      .input('received_by', sql.VarChar, received_by)
      .query(`
        INSERT INTO payment (bill_id, payment_date, amount, method, reference, received_by)
        VALUES (@bill_id, @payment_date, @amount, @method, @reference, @received_by)
      `);

    // Update bill outstanding amount
    await pool.request()
      .input('bill_id', sql.Int, bill_id)
      .query(`
        UPDATE bill
        SET outstanding = outstanding - @amount,
            status = CASE 
                        WHEN outstanding - @amount <= 0 THEN 'Paid'
                        WHEN outstanding - @amount < amount THEN 'Partially Paid'
                        ELSE 'Unpaid'
                     END
        WHERE bill_id = @bill_id
      `);

    res.json({ message: 'Payment recorded successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Update a payment
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { payment_date, amount, method, reference, received_by } = req.body;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, id)
      .input('payment_date', sql.Date, payment_date)
      .input('amount', sql.Decimal(12,2), amount)
      .input('method', sql.VarChar, method)
      .input('reference', sql.VarChar, reference)
      .input('received_by', sql.VarChar, received_by)
      .query(`
        UPDATE payment
        SET payment_date=@payment_date, amount=@amount, method=@method, reference=@reference, received_by=@received_by
        WHERE payment_id=@id
      `);
    res.json({ message: 'Payment updated successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Delete a payment
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await sql.connect(dbConfig);
    await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM payment WHERE payment_id=@id');
    res.json({ message: 'Payment deleted successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
