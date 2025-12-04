const express = require('express');
const cors = require('cors');
const sql = require('mssql');
const dbConfig = require('./dbConfig'); // MSSQL config

// Import routes
const customerRoutes = require('./routes/customers');
const meterRoutes = require('./routes/meters');
const dashboardRoutes = require('./routes/dashboard');
const meterReadingsRoutes = require('./routes/meterReadings');
const paymentsRoutes = require('./routes/payments');
const reportsRoutes = require('./routes/reports');
const tariffsRoutes = require('./routes/tariffs');
const systemUsersRoutes = require('./routes/systemUsers');
const tariffSlabsRoutes = require('./routes/tariffSlabs');
const billsRoutes = require('./routes/bills');






const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test database connection
app.get('/api/test-db', async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query('SELECT 1 AS test');
    res.json({ success: true, result: result.recordset });
  } catch (err) {
    console.error('DB Connection Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// API routes
app.use('/api/customers', customerRoutes);
app.use('/api/meters', meterRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/meter-readings', meterReadingsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/system-users', systemUsersRoutes);
app.use('/api/tariffSlabs', tariffSlabsRoutes);
app.use('/api/tariffs', tariffsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/bills', billsRoutes);




// Global error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
