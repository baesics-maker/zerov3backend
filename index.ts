import { conn } from "./db";
require("./db");

const app = require("./app");
const bcrypt = require("bcrypt");

const PORT = process.env.PORT || 3001;

conn.sync({ force: false }).then(async () => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening in port ${PORT}`);
  });
});
