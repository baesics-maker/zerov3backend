import { OrderTS } from "../../interfaces/Order";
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

const getOrders = async (): Promise<OrderTS[]> => {
  try {
    const response = await axios.get<OrderTS[]>(BASE_API, {
      headers: BASE_HEADER,
    });

    return response.data.map(
      (order: any): OrderTS => ({
        id: order.id,
        status: order.status,
        number: order.number,
        created_at: order.created_at,
        payment_status: order.payment_status,
        shipping_status: order.shipping_status,
        total: order.total,
        notes: order.note,
        products: order.products.map((product: any) => ({
          storeId: product.product_id,
          name: product.name || "",
          description: "",
          stock: 0,
          images: [product.image],
          type: "Store",
          Variants: [
            {
              storeId: product.id,
              sku: product.sku,
              price: product.price,
              name: product.name?.es || "",
              storeStock: 0,
              localStock: 0,
              cost: product.cost,
              ProductId: product.product_id,
            },
          ],
        })),
      })
    );
  } catch (error: any) {
    console.error(
      "Error al obtener las órdenes:",
      error.response?.data || error.message
    );
    throw new Error("Error al obtener las órdenes");
  }
};

const closeOrder = async (orderId: string) => {
  await axios.put(`${BASE_API}/${orderId}, pack`, { headers: BASE_HEADER });
};

const reopenOrder = async (orderId: string) => {
  await axios.put(`${BASE_API}/${orderId}, open`, { headers: BASE_HEADER });
};

const cancelOrder = async (orderId: string) => {
  await axios.put(`${BASE_API}/${orderId}, cancel`, { headers: BASE_HEADER });
};

export { getOrders, closeOrder, reopenOrder, cancelOrder };
