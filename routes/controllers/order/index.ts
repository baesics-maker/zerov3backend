import { conn, Product } from "../../../db";
import axios from "axios";

const TIENDANUBE_API = process.env.TIENDANUBE_API;
const TIENDANUBE_ID = process.env.TIENDANUBE_ID;
const TIENDANUBE_TOKEN = process.env.TIENDANUBE_TOKEN;

if (!TIENDANUBE_API) throw new Error("TIENDANUBE_API not found");
if (!TIENDANUBE_ID) throw new Error("TIENDANUBE_ID not found");
if (!TIENDANUBE_TOKEN) throw new Error("TIENDANUBE_TOKEN not found");

const BASE_API = `${TIENDANUBE_API}/${TIENDANUBE_ID}/orders`;
const BASE_HEADER = {
  Authentication: `bearer ${TIENDANUBE_TOKEN}`,
  "Content-Type": "application/json",
};

const updateOrderStatus = async (
  orderId: string,
  status: "closed" | "cancelled" | "open"
) => {
  // Validamos que el estado sea permitido
  if (!["closed", "cancelled", "open"].includes(status)) {
    throw new Error(
      "Estado no válido. Usa 'closed' para cerrar, 'cancelled' para cancelar o 'open' para reabrir."
    );
  }

  // Llamada a la API de Tiendanube para actualizar el estado de la orden
  const response = await axios.put(
    `${BASE_API}/${orderId}`,
    { status }, // Enviamos el estado en el body
    {
      headers: BASE_HEADER,
    }
  );

  return {
    message: `Orden ${orderId} actualizada a estado: ${status}`,
    data: response.data,
  };
};

const updateShippingStatus = async (
  orderId: string,
  storeId: number,
  quantity: number
) => {
  // Enviar solicitud a TiendaNube para actualizar el estado
  await axios.post(
    `${BASE_API}/${orderId}/pack`,
    {},
    {
      headers: BASE_HEADER,
    }
  );

  // Iniciar transacción
  const transaction = await conn.transaction();

  // Buscar el producto en la base de datos con storeId
  const product = await Product.findOne({ where: { storeId }, transaction });

  // Verificar si el producto existe
  if (!product) {
    throw new Error("Producto no encontrado");
  }

  // Convertir a instancia con tipado correcto
  const productInstance = product as unknown as { stock: number };

  // Verificar si hay suficiente stock
  if (productInstance.stock < quantity) {
    throw new Error("Stock insuficiente");
  }

  // Restar el stock y guardar en la base de datos
  productInstance.stock -= quantity;
  await product.save({ transaction });

  // Confirmar la transacción
  await transaction.commit();

  return { success: true, message: "Stock actualizado", product };
};

export { updateOrderStatus, updateShippingStatus };
