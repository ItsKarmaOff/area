const express = require("express");
const app = express();

app.get("/", (req: any, res: any) => {
  res.send("Hello from Express 🚀");
});

app.listen(8080, () => {
  console.log("Server running on http://localhost:8080");
});
