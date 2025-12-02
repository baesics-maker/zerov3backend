import { Request, Response } from "express";
import { verificarToken } from "./controllers/verifications";
import { loginUser } from "./controllers/login";
import { Users } from "../db";
import { Router } from "express";
import { changePassword, setUsuario } from "./controllers/users";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const { correo, password } = req.body;

    // Validación básica de entrada
    if (!correo || !password) {
      return res
        .status(400)
        .json({ message: "Correo y contraseña son obligatorios" });
    }

    const result = await loginUser(correo, password);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Error en login:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Error desconocido";
    return res.status(500).json({ message: errorMessage });
  }
});

router.post("/token", verificarToken, async (req: Request, res: Response) => {
  try {
    const { user } = req.body;

    // Validación del usuario en el body
    if (!user || !user.userId) {
      return res.status(400).json({
        message: "Parámetro 'user' o 'userId' faltante en la solicitud.",
      });
    }

    // Buscar usuario en la base de datos excluyendo la contraseña
    const userData = await Users.findByPk(user.userId, {
      attributes: { exclude: ["contraseña"] },
    });

    // Si no se encuentra el usuario, se devuelve un error
    if (!userData) {
      return res.status(404).json({ message: "Usuario no encontrado." });
    }

    // Respuesta con los datos del usuario
    res.status(200).json(userData);
  } catch (error) {
    console.error("Error al obtener usuario por token:", error);

    if (error instanceof Error) {
      return res
        .status(400)
        .json({ message: `Error de solicitud: ${error.message}` });
    } else {
      return res.status(500).json({ message: "Error interno del servidor." });
    }
  }
});

router.put("/recover-password", async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "Correo y nueva contraseña son requeridos.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Las contraseñas no coinciden.",
      });
    }

    const result = await changePassword(email, newPassword);

    if (!result) {
      return res.status(400).json({
        message:
          "No se pudo cambiar la contraseña. Verifique los datos ingresados.",
      });
    }

    return res
      .status(200)
      .json({ message: "Contraseña cambiada exitosamente." });
  } catch (error) {
    console.error("Error al cambiar contraseña:", error);

    return res.status(500).json({
      message: "Error interno del servidor al cambiar la contraseña." + error,
    });
  }
});

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Verificar si existen todos los campos requeridos
    const camposObligatorios = { name, email, password, role };
    const camposFaltantes = Object.entries(camposObligatorios)
      .filter(([_, value]) => !value)
      .map(([key]) => key);

    if (camposFaltantes.length > 0) {
      return res.status(400).json({
        message: `Faltan los siguientes campos obligatorios: ${camposFaltantes.join(
          ", "
        )}`,
      });
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res
        .status(400)
        .json({ message: "El email ingresado no es válido." });
    }

    // Validar password (mínimo 6 caracteres)
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "La contraseña debe tener al menos 6 caracteres." });
    }

    // Crear el usuario
    const nuevoUsuario = await setUsuario({ name, email, password, role });

    return res.status(201).json(nuevoUsuario);
  } catch (error: any) {
    console.error("Error al crear usuario:", {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });

    let statusCode = 500;
    let errorMessage = "Error inesperado en el servidor.";

    // Manejo de errores específicos
    if (error.name === "SequelizeUniqueConstraintError") {
      statusCode = 409;
      errorMessage = "El email ingresado ya está registrado.";
    } else if (error.name === "ValidationError") {
      statusCode = 400;
      errorMessage = "Datos inválidos en la solicitud.";
    }

    return res.status(statusCode).json({
      message: errorMessage,
      details: error.message,
    });
  }
});

export default router;
