const express = require("express");
const router = express.Router();
// const pagesController = require("../controllers/pages.controller");
const authMiddleware = require("../auth/auth.middleware");
const {
  getPages,
  createPage,
  updatePage,
  deletePage,
} = require("../controllers/pages.controller");

// Применяем middleware ко всем роутам
router.use(authMiddleware);
// CRUD для страниц
router.get("/:workspaceId", getPages);
router.post("/", createPage);
router.patch("/:id", updatePage);
router.delete("/:id", deletePage);

module.exports = router;
