import { Router, Request, Response } from "express";
import { getOrders } from "../service/tiendaNube/orders";
import { updateOrderStatus, updateShippingStatus } from "./controllers/order";
import authMiddleware from "../middleware/auth";

const router = Router();

// Apply authentication to all order routes
router.use(authMiddleware);

router.get("/", async (req, res) => {
  try {
    const orders = await getOrders();

    if (!orders.length) {
      return res.status(404).json({ message: "No se encontraron órdenes." });
    }

    return res.status(200).json(orders);
  } catch (error) {
    console.error("Error en la ruta GET /orders:", error);
    return res.status(500).json({ message: "Error al obtener las órdenes." });
  }
});

router.put("/status/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    // Validamos que el estado haya sido proporcionado en el body
    if (!status) {
      return res.status(400).json({
        message:
          "El campo 'status' es obligatorio y debe ser 'closed' o 'cancelled'.",
      });
    }

    // Llamamos la función para actualizar el estado de la orden
    const result = await updateOrderStatus(orderId, status);

    return res.status(200).json(result);
  } catch (error: any) {
    console.error(`Error al actualizar la orden ${req.params.orderId}:`, error);

    // Si el error proviene de una respuesta de la API de Tiendanube
    if (error.response) {
      return res.status(error.response.status || 500).json({
        message: "Error al comunicarse con Tiendanube.",
        details: error.response.data || "No se recibieron detalles del error.",
      });
    }

    // Errores personalizados (como estado inválido)
    if (error.message.includes("Estado no válido")) {
      return res.status(400).json({ message: error.message });
    }

    // Manejamos otros errores internos
    return res.status(500).json({
      message: "Error inesperado al actualizar la orden.",
      details: error.message,
    });
  }
});

router.post("/shipping/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;
    const { storeId, quantity } = req.body;

    const response = await updateShippingStatus(orderId, storeId, quantity);

    return res.status(200).json(response);
  } catch (error: any) {
    console.error("Error en la ruta /update-stock:", error);

    if (error.message === "Producto no encontrado") {
      return res.status(404).json({ message: error.message });
    }

    if (error.message === "Stock insuficiente") {
      return res.status(400).json({ message: error.message });
    }

    if (error.message === "Error al actualizar la orden en Tienda Nube") {
      return res.status(500).json({ message: error.message });
    }

    return res.status(500).json({ message: "Error interno del servidor" });
  }
});

export default router;
