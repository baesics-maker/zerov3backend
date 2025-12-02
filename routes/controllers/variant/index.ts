import axios from "axios";
import { Variant } from "../../../db";

const TIENDANUBE_API = process.env.TIENDANUBE_API;
const TIENDANUBE_ID = process.env.TIENDANUBE_ID;
const TIENDANUBE_TOKEN = process.env.TIENDANUBE_TOKEN;

if (!TIENDANUBE_API) throw new Error("TIENDANUBE_API not found");
if (!TIENDANUBE_ID) throw new Error("TIENDANUBE_ID not found");
if (!TIENDANUBE_TOKEN) throw new Error("TIENDANUBE_TOKEN not found");

const BASE_API = `${TIENDANUBE_API}/${TIENDANUBE_ID}/products`;

const updateVariantStock = async (
  sku: string,
  productId: number,
  variantId: number,
  newStock: number
) => {
  // Actualizar el stock en la base de datos
  await Variant.update(
    { storeStock: newStock, localStock: newStock },
    { where: { sku } }
  );

  // Construcción de la URL para TiendaNube
  const url = `${BASE_API}/${productId}/variants/${variantId}`;

  // Sincronizar el stock con la API de TiendaNube
  const response = await axios.put(
    url,
    { stock: newStock },
    {
      headers: {
        Authentication: `bearer ${TIENDANUBE_TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );

  return {
    message: "Stock updated successfully",
    newStock,
    tiendaNubeResponse: response.data,
  };
};

const getVariant = async () => {
    return await Variant.findAll(); 
  };

export {getVariant, updateVariantStock}