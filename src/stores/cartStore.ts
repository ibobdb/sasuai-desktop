import { create } from 'zustand'
import { Product, CartItem, Discount, UseCartReturn } from '@/types/cashier'
import { toast } from 'sonner'
export const calculateDiscountAmount = (
  price: number,
  quantity: number,
  discount: Discount | null | undefined
) => {
  if (!discount) return 0
  const itemTotal = price * quantity
  if (discount.type === 'PERCENTAGE') return itemTotal * (discount.value / 100)
  return Math.min(discount.value, itemTotal)
}

interface CartStore {
  cart: CartItem[]
  addToCart: (product: Product, quantity?: number) => void
  updateQuantity: (id: string, quantity: number) => void
  updateItemDiscount: (id: string, discount: Discount | null) => void
  removeItem: (id: string) => void
  clearCart: () => void
  cartId: string
}
const generateCartId = () => crypto.randomUUID()
export const useCartStore = create<CartStore>()((set) => ({
  cart: [],
  cartId: generateCartId(),
  addToCart: (product, quantity = 1) => {
    const batch = product.batches?.find((b) => b.remainingQuantity > 0)

    toast(`${product.name}`, {
      position: 'top-right',
      duration: 3000,
      description: `Produk ditambahkan`
    })

    set((state) => {
      const existingItem = state.cart.find((item) => item.id === product.id)

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity
        const newSubtotal = newQuantity * existingItem.price
        const newDiscountAmount = calculateDiscountAmount(
          existingItem.price,
          newQuantity,
          existingItem.selectedDiscount
        )

        return {
          cart: state.cart.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  quantity: newQuantity,
                  subtotal: newSubtotal,
                  discountAmount: newDiscountAmount,
                  finalPrice: newSubtotal - newDiscountAmount
                }
              : item
          )
        }
      }

      const itemSubtotal = product.price * quantity

      return {
        cart: [
          ...state.cart,
          {
            ...product,
            quantity,
            subtotal: itemSubtotal,
            batchId: batch?.id,
            unitId: product.unitId || '',
            selectedDiscount: null,
            discountAmount: 0,
            finalPrice: itemSubtotal
          }
        ]
      }
    })
  },

  updateQuantity: (id, quantity) => {
    if (quantity < 1) return

    set((state) => ({
      cart: state.cart.map((item) => {
        if (item.id !== id) return item
        const subtotal = quantity * item.price
        const discountAmount = calculateDiscountAmount(item.price, quantity, item.selectedDiscount)
        return {
          ...item,
          quantity,
          subtotal,
          discountAmount,
          finalPrice: subtotal - discountAmount
        }
      })
    }))
  },

  updateItemDiscount: (id, discount) =>
    set((state) => ({
      cart: state.cart.map((item) => {
        if (item.id !== id) return item
        const discountAmount = calculateDiscountAmount(item.price, item.quantity, discount)
        return {
          ...item,
          selectedDiscount: discount,
          discountAmount,
          finalPrice: item.subtotal - discountAmount
        }
      })
    })),

  removeItem: (id) => set((state) => ({ cart: state.cart.filter((item) => item.id !== id) })),

  clearCart: () => set({ cart: [], cartId: generateCartId() })
}))
