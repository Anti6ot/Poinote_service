require('dotenv').config();
const sql = require("mssql");

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  port: 1433,
  options: {
    encrypt: false, // обязательно для Linux
    enableArithAbort: true,
  },
};

async function connectWithRetry(retries = 10, delay = 3000) {
  while (retries) {
    try {
      const pool = await sql.connect(config);
      console.log("Connected to MSSQL");
      return pool;
    } catch (err) {
      console.log(`DB not ready, retries left: ${retries}`);
      retries--;
      await new Promise(res => setTimeout(res, delay));
    }
  }
  throw new Error("Could not connect to MSSQL after retries");
}

const poolPromise = connectWithRetry();

module.exports = { sql, poolPromise };