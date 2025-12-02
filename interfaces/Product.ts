import { VariantTS } from "./Variant";

export interface ProductTS {
  id: string;
  storeId: number;
  name: string;
  description: string;
  stock: number;
  type: "Store" | "Local";
  images: Array<{
    id: number;
    alt: string;
    src: string;
    width: number;
    height: number;
    position: string;
    created_at: string;
    product_id: number;
    updated_at: string;
    thumbnails_generated: number;
  }>;
  Variants: VariantTS[];
}
