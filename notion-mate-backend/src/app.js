require('dotenv').config();
const express = require("express");
const cors = require("cors");
const app = express();


app.use(cors({
    origin: process.env.REACT_APP_API_BASE_URL_SERVER, // фронтенд
    credentials: true,               // чтобы поддерживать cookies / авторизацию
  }));
app.use(express.json());

// роуты
app.use("/auth", require("./auth/auth.routes"));
app.use("/api/pages", require("./routes/pages.routes"));
app.use("/workspaces", require("./workspaces/workspace.routes"));

// app.use("/notes", require("./notes/notes.routes"));
// app.use("/attachments", require("./attachments/attachments.routes"));

app.listen(4000, () => console.log("Backend running on port 4000"));
