const { poolPromise } = require("../db");
const { validate: isUuid } = require("uuid");

// Получить все страницы workspace
async function getPages(req, res) {
  const { workspaceId } = req.params;

  if (!isUuid(workspaceId)) {
    return res.status(400).json({ message: "Invalid workspace ID" });
  }

  try {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("workspaceId", workspaceId)
      .query("SELECT * FROM pages WHERE workspace_id = @workspaceId");

    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
}

// Создать страницу
async function createPage(req, res) {
  const { title, workspace_id, parent_id } = req.body;
  const userId = req.user.id;

  // Проверка обязательного workspace_id
  if (!workspace_id || !isUuid(workspace_id)) {
    return res.status(400).json({ message: "Invalid workspace_id" });
  }

  // parent_id может быть null или валидным UUID
  if (parent_id && !isUuid(parent_id)) {
    return res.status(400).json({ message: "Invalid parent_id" });
  }

  try {
    const pool = await poolPromise;

    // Проверка существования workspace
    const workspaceCheck = await pool
      .request()
      .input("workspace_id", workspace_id)
      .query("SELECT id FROM workspaces WHERE id = @workspace_id");

    if (workspaceCheck.recordset.length === 0) {
      return res.status(400).json({ message: "Workspace does not exist" });
    }

    const result = await pool
      .request()
      .input("title", title || "Untitled Page")
      .input("workspace_id", workspace_id)
      .input("parent_id", parent_id || null)
      .input("created_by", userId)
      .query(`
        INSERT INTO pages (title, workspace_id, parent_id, created_by, created_at)
        OUTPUT INSERTED.*
        VALUES (@title, @workspace_id, @parent_id, @created_by, GETDATE())
      `);

    res.json(result.recordset[0]);
  } catch (err) {
    console.error("DB Insert Error:", err);
    res.status(500).json({ message: "Database error" });
  }
}

// Добавим заглушки для обновления и удаления
async function updatePage(req, res) {
  res.status(501).json({ message: "Not implemented" });
}

async function deletePage(req, res) {
  res.status(501).json({ message: "Not implemented" });
}

module.exports = { getPages, createPage, updatePage, deletePage };