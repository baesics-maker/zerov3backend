export interface OrderTS {
  id: number;
  number: number;
  status: string;
  payment_status: string;
  shipping_status: string;
  created_at: string;
  total: number;
  products: Array<{
    sku: string;
    productId: string;
    variantId: string;
    quantity: number;
  }>;
  notes: string;
}

declare global {
  namespace Express {
    interface Request {
      stock?: OrderTS;
    }
  }
}