import { Router } from "express";
import { getVariant, updateVariantStock } from "./controllers/variant";
import authMiddleware from "../middleware/auth";

const router = Router();

// Apply authentication to all variant routes
router.use(authMiddleware);

router.get("/", async (req, res) => {
  try {
    const products = await getVariant();
    res.status(200).json(products);
  } catch (error) {
    console.error("Error al obtener las variantes:", error);
    res.status(500).json({ message: "Error al obtener las variantes" });
  }
});

router.put("/update-stock", async (req, res) => {
  try {
    const { sku, productId, variantId, newStock } = req.body;

    // Validaciones de los parámetros
    if (!sku || typeof sku !== "string") {
      return res
        .status(400)
        .json({ error: "SKU is required and must be a string" });
    }

    if (!productId || typeof productId !== "number") {
      return res
        .status(400)
        .json({ error: "Product ID is required and must be a number" });
    }

    if (!variantId || typeof variantId !== "number") {
      return res
        .status(400)
        .json({ error: "Variant ID is required and must be a number" });
    }

    if (
      newStock === undefined ||
      typeof newStock !== "number" ||
      newStock < 0
    ) {
      return res.status(400).json({
        error:
          "New stock is required, must be a number, and cannot be negative",
      });
    }

    // Llamar a la función para actualizar el stock
    const result = await updateVariantStock(
      sku,
      productId,
      variantId,
      newStock
    );

    res.status(200).json(result);
  } catch (error: any) {
    console.error("Error updating stock:", error);

    if (error.response) {
      // Errores de la API de TiendaNube
      return res.status(error.response.status).json({
        error: "TiendaNube API Error",
        details: error.response.data,
      });
    }

    // Otros errores internos
    res.status(500).json({
      error: "Internal Server Error",
      details: error.message || "An unknown error occurred",
    });
  }
});

export default router;
