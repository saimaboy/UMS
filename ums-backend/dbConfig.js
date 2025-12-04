const sql = require('mssql');

const connectionString = "Server=DESKTOP-QT104GF\\SQLEXPRESS;Database=ums_db;User Id=DESKTOP-QT104GF\\DELL;Encrypt=false;TrustServerCertificate=true;";

const dbConfig = {
  connectionString: connectionString,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

module.exports = dbConfig;
