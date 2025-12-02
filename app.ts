import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import morgan from "morgan";

// Import Routes
import login from "./routes/login";
import product from "./routes/products";
import variant from "./routes/variant";
import order from "./routes/orders";
import users from "./routes/users";
// Ceate app
const app = express();

// Cors options
const corsOptions = {
  origin: "*",
  credentials: true,
  methods: "GET, PATCH, POST, OPTIONS, PUT, DELETE",
  allowedHeaders:
    "Origin, X-Requested-With, Content-Type, Accept, authorization",
};

// app config
app.options("*", cors(corsOptions));
app.use(cors(corsOptions));
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));
app.use(bodyParser.json({ limit: "50mb" }));
app.use(morgan("dev"));

app.use("/login", login);
app.use("/products", product);
app.use("/variant", variant);
app.use("/order", order);
app.use("/users", users);

// Implementar un protocolo de HTTPS de Security
// Error catching endware.
app.use((err: any, req: any, res: any, next: any) => {
  // eslint-disable-line no-unused-vars
  const status = err.status || 500;
  const message = err.message || err;
  console.error(err);
  res.status(status).send(message);
});

module.exports = app;
