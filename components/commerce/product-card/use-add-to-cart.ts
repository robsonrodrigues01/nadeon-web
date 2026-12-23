"use client";

import { useState, type MouseEvent } from "react";
import type { Cart, CartProvider } from "@/lib/contracts/cart";
import { cartProvider as defaultCartProvider } from "@/lib/providers/client";
import { flyToCart } from "../fly-to-cart";
import type { ProductCardData } from "./product-card-data";

/** Adds the first variant. The button must sit inside the product's <article>. */
export function useAddToCart(
  product: Pick<ProductCardData, "name" | "variants">,
  cartProvider: CartProvider = defaultCartProvider,
  onSuccess?: (cart: Cart) => void
) {
  const [isAdding, setIsAdding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const addToCart = async (event: MouseEvent<HTMLElement>) => {
    const variant = product.variants[0];
    if (!variant) return;
    const card = event.currentTarget.closest("article");
    setIsAdding(true);
    setFeedback(null);
    try {
      const updatedCart = await cartProvider.addLines([
        { variantId: variant.id, quantity: 1 },
      ]);
      setFeedback(`Added ${product.name} to cart`);
      flyToCart(card);
      onSuccess?.(updatedCart);
      setTimeout(() => setFeedback(null), 3000);
    } catch {
      setFeedback("Failed to add to cart");
    } finally {
      setIsAdding(false);
    }
  };

  return { isAdding, feedback, addToCart };
}
