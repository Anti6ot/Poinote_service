const router = require("express").Router();
const { createWorkspace, getWorkspaces } = require("./workspace.controller");
const authMiddleware = require("../auth/auth.middleware");

router.post("/", authMiddleware, createWorkspace);
router.get("/", authMiddleware, getWorkspaces);

module.exports = router;
