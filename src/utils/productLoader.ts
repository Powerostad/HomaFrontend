import type { Product } from "../types/product";
import { fetchProduct as fetchProductFromAPI } from '@/services/productService';
import { apiProductToProduct } from '@/types/apiProduct';

export async function getProductById(productId: string): Promise<Product | null> {
  try {
    const result = await fetchProductFromAPI(productId);
    if (result.success && result.data) return apiProductToProduct(result.data);
  } catch (error) {
    console.error('[productLoader] Failed to fetch product:', error);
  }
  return null;
}
