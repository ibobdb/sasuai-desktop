import { useMemo } from 'react'
import { UseCartReturn } from '@/types/cashier'
import { useCartStore } from '@/stores/cartStore'

export function useCart(): UseCartReturn {
  const { cart, addToCart, updateQuantity, updateItemDiscount, removeItem, clearCart, cartId } =
    useCartStore()

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.subtotal, 0), [cart])
  const productDiscountsTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.discountAmount, 0),
    [cart]
  )
  const totalItems = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart])

  return {
    cart,
    addToCart,
    updateQuantity,
    updateItemDiscount,
    removeItem,
    clearCart,
    cartId,
    subtotal,
    productDiscountsTotal,
    totalItems
  }
}
