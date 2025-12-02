import axios from "axios";

const TIENDANUBE_API = process.env.TIENDANUBE_API;
const TIENDANUBE_ID = process.env.TIENDANUBE_ID;
const TIENDANUBE_TOKEN = process.env.TIENDANUBE_TOKEN;

if (!TIENDANUBE_API) throw new Error("TIENDANUBE_API not found");
if (!TIENDANUBE_ID) throw new Error("TIENDANUBE_ID not found");
if (!TIENDANUBE_TOKEN) throw new Error("TIENDANUBE_TOKEN not found");

const BASE_API = `${TIENDANUBE_API}/${TIENDANUBE_ID}/products`;

// Funcion para Traer los productos directamente de la api
const getStoreProducts = async () => {
  try {
    const { data } = await axios.get(BASE_API, {
      headers: {
        Authentication: `bearer ${TIENDANUBE_TOKEN}`,
        "Content-Type": "application/json",
      },
    });
    return data;
  } catch (error) {
    console.log(error);
  }
};

export { getStoreProducts };
