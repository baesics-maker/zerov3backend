import { Users } from "../db";
const bcrypt = require("bcrypt");

const createSuperuser = async () => {
  const args = process.argv.slice(2);

  const name = args[0];
  const email = args[1];
  const password = args[2];

  if (!name || !email || !password) {
    console.log("Error: name, email and password are required");
    process.exit(1);
  }

  Users.create({
    name,
    role: "Admin",
    email,
    password: await bcrypt.hash(password, 10),
  })
    .then(() => {
      console.log("User created");
      process.exit(0);
    })
    .catch((error: any) => {
      console.log("Error al crear el usuario");
      console.log(error);
      process.exit(1);
    });
};

createSuperuser();
