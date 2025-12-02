import { conn, Product, Variant } from "../../../db";
import { getStoreProducts } from "../../../service/tiendaNube/products";
import { ProductTS } from "../../../interfaces/Product";

const createProduct = async (product: ProductTS) => {
  // Check values
  if (!product.name) throw new Error("missing parameter 'name'");
  if (!product.description) throw new Error("missing parameter 'description'");
  if (!product.stock) throw new Error("missing parameter 'stock'");
  if (!product.type) throw new Error("missing parameter 'type'");

  // Create product with the received type
  const newProduct = await Product.create({ ...product });

  // Return product created
  return newProduct;
};

const syncProducts = async () => {
  // Obtener productos de 'TiendaNube'
  const products = await getStoreProducts();
  if (!Array.isArray(products))
    throw new Error("Error product is not iterable");

  for (const product of products) {
    // Buscar si el producto ya existe en la base de datos
    let currentProduct = await Product.findOne({
      where: { storeId: product.id },
    });

    // Si el producto no existe, crearlo
    if (!currentProduct) {
      currentProduct = await Product.create({
        storeId: product.id,
        name: product.name?.es || "",
        description: product.description?.es || "",
        stock: product.variants?.length || 0,
        images: product.images,
        type: "Store",
      });
    }

    // Sincronizar variantes
    for (const variant of product.variants) {
      let currentVariant = await Variant.findOne({
        where: { sku: variant.sku },
      });

      if (!currentVariant) {
        await Variant.create({
          storeId: variant.id,
          sku: variant.sku,
          price: variant.price,
          storeStock: variant.stock,
          localStock: variant.stock,
          cost: variant.cost,
          ProductId: currentProduct.dataValues.id,
        });
      } else if (!currentVariant.dataValues.productId) {
        await currentVariant.update({
          productId: currentProduct.dataValues.id,
        });
      }
    }
  }
};

const updateProduct = async (product: Partial<ProductTS>) => {
  // Check values
  if (!product.name) throw new Error("missing parameter 'name'");
  if (!product.description) throw new Error("missing parameter 'description'");
  if (!product.stock) throw new Error("missing parameter 'stock'");

  // Get current product to update
  const currentProduct = await Product.findByPk(product.id);
  if (!currentProduct) throw new Error("Product not found");

  // Create product
  await currentProduct.update({ ...product });
};

const getProducts = async () => {
  return await Product.findAll({
    include: [Variant],
  });
};

const deleteProduct = async (productId: string) => {
  // Get product and variants
  const product = await Product.findByPk(productId, { include: [Variant] });
  if (!product) throw new Error("Product not found");

  // Create transaction to delete al data together
  const transaction = conn.transaction();

  // Add product deletion
  await product?.destroy();
};

export {
  createProduct,
  syncProducts,
  updateProduct,
  getProducts,
  deleteProduct,
};
