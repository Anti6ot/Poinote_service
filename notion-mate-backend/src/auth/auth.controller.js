const { poolPromise } = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

async function register(req, res) {
  const { name, email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email and password required" });

  const pool = await poolPromise;

  const existing = await pool
    .request()
    .input("email", email)
    .query("SELECT * FROM users WHERE email = @email");

  if (existing.recordset.length > 0)
    return res.status(400).json({ message: "User already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool
    .request()
    .input("user_name", name)
    .input("email", email)
    .input("password", hashedPassword).query(`
      INSERT INTO users (user_name, email, password_hash)
      OUTPUT INSERTED.id
      VALUES (@user_name, @email, @password)
    `);

  const userId = result.recordset[0].id;

  const token = jwt.sign({ id: userId, email }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.json({ token });
}

async function login(req, res) {
  const { name, email, password } = req.body;
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input("email", email)
    .query("SELECT * FROM users WHERE email = @email");

  if (result.recordset.length === 0)
    return res.status(400).json({ message: "Invalid credentials" });

  const user = result.recordset[0];
  const user_name = user.user_name;
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({ token, email, user_name });
}

module.exports = { register, login };
