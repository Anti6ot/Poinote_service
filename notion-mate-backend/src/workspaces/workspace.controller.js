const { poolPromise } = require("../db");

async function createWorkspace(req, res) {
  const { name } = req.body;
  const userId = req.user.id;
  const pool = await poolPromise;
  await pool.request()
    .input("name", name)
    .input("ownerId", userId)
    .query("INSERT INTO workspaces (name, owner_id) VALUES (@name, @ownerId)");
  res.json({ message: "Workspace created" });
}

async function getWorkspaces(req, res) {
  const userId = req.user.id;
  const pool = await poolPromise;
  const result = await pool.request()
    .input("userId", userId)
    .query(`
      SELECT w.* FROM workspaces w
      JOIN workspace_members wm ON w.id = wm.workspace_id
      WHERE wm.user_id = @userId
    `);
  res.json(result.recordset);
}

module.exports = { createWorkspace, getWorkspaces };
