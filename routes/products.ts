import { Product, Variant } from "../db";
import { getOrders } from "../service/tiendaNube/orders";
import { Router } from "express";
import { Op } from "sequelize";
import {
  createProduct,
  deleteProduct,
  getProducts,
  syncProducts,
} from "./controllers/products";
import authMiddleware from "../middleware/auth";

const router = Router();

// Apply authentication to all product routes
router.use(authMiddleware);

router.post("/", async (req, res) => {
  try {
    // Get product data
    const data = req.body;

    // Create new product
    await createProduct(data);

    return res.status(200).json({ message: "Product created successfully" });
  } catch (error: any) {
    console.error(error);
    return res
      .status(500)
      .json({ error: error.message || "Error desconocido" });
  }
});

router.post("/sync", async (_, res) => {
  try {
    await syncProducts();

    return res
      .status(200)
      .json({ msg: "Productos sincronizados correctamente" });
  } catch (error: any) {
    console.error("Error al sincronizar productos:", error.message || error);
    return res.status(500).json({
      message: "Error interno del servidor al sincronizar productos.",
      error: error.message || "Error desconocido",
    });
  }
});

router.get("/", async (_, res) => {
  try {
    const products = await getProducts();

    return res.status(200).json(products);
  } catch (error: any) {
    console.error("Error al obtener productos:", error.message || error);
    return res.status(500).json({
      message: "Error interno del servidor al obtener productos.",
      error: error.message || "Error desconocido",
    });
  }
});

router.get("/byOrder/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;

    // 1. Obtener la orden de la API externa
    const orders = await getOrders();

    const order = orders.find((o) => o.id === parseInt(orderId));

    console.log("Buscando productos para la orden: ", orderId);

    if (!order) {
      return res.status(404).json({ error: "Orden no encontrada" });
    }

    console.log("Productos de la orden: ", order.products);

    // 2. Extraer IDs de productos y variantes de la orden
    const orderProducts = order.products || [];
    const externalProductIds = [
      ...new Set(orderProducts.map((p) => p.productId)),
    ];
    const externalVariantIds = [
      ...new Set(orderProducts.map((p) => p.variantId)),
    ];

    const products = await Product.findAll({
      where: {
        storeId: {
          [Op.in]: externalProductIds,
        },
      },
      include: [
        {
          model: Variant,
          where: {
            storeId: {
              [Op.in]: externalVariantIds,
            },
          },
        },
      ],
    });

    res.json(products);
  } catch (error: any) {
    res.status(500).json({ error });
  }
});

router.delete("/:productId", async (req, res) => {
  try {
    const { productId } = req.params;
    if (!productId) throw new Error("productId not found");

    await deleteProduct(productId as string);

    return res.status(200).json({ msg: "Delete successfully" });
  } catch (error: any) {
    console.error(error);
    return res.status(500).json({ error });
  }
});

export default router;
