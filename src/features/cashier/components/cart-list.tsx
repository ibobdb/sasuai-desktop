import { useState, useCallback, memo, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  AlertCircle,
  ChevronDown,
  Barcode,
  X
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu'
import { Discount, CartListProps } from '@/types/cashier'
import { isDiscountValid } from '../utils/cashier-utils'

function CartList({ items, onUpdateQuantity, onRemoveItem, onUpdateDiscount }: CartListProps) {
  const { t } = useTranslation(['cashier'])
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [editingQuantity, setEditingQuantity] = useState<string | null>(null)
  const [quantityInput, setQuantityInput] = useState<string>('')

  const totalItems = items.length

  const formatDiscount = useCallback((discount: Discount) => {
    return discount.type === 'PERCENTAGE'
      ? `${discount.value}%`
      : `Rp ${discount.value.toLocaleString()}`
  }, [])

  const handleSelectItem = useCallback(
    (id: string, checked: boolean) => {
      const newSelected = new Set(selectedItems)
      if (checked) {
        newSelected.add(id)
      } else {
        newSelected.delete(id)
      }
      setSelectedItems(newSelected)
    },
    [selectedItems]
  )

  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        const allIds = items.map((item) => item.id)
        setSelectedItems(new Set(allIds))
      } else {
        setSelectedItems(new Set())
      }
    },
    [items]
  )

  const handleRemoveSelected = useCallback(() => {
    selectedItems.forEach((id) => {
      onRemoveItem(id)
    })
    setSelectedItems(new Set())
  }, [selectedItems, onRemoveItem])

  const startEditingQuantity = useCallback((id: string, currentQuantity: number) => {
    setEditingQuantity(id)
    setQuantityInput(currentQuantity.toString())
  }, [])

  const finishEditingQuantity = useCallback(
    (id: string) => {
      const quantity = parseInt(quantityInput)
      if (!isNaN(quantity) && quantity > 0) {
        onUpdateQuantity(id, quantity)
      }
      setEditingQuantity(null)
    },
    [quantityInput, onUpdateQuantity]
  )

  const selectedCount = selectedItems.size

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end">
        {/* <h2 className="font-medium flex items-center uppercase">
          <ShoppingCart className="mr-1.5 h-4 w-4" />
          {t('cashier.cart.title')}
        </h2> */}
        {items.length > 0 && (
          <Badge variant="default" className="ml-2">
            {totalItems} item{totalItems !== 1 ? 's' : ''}
          </Badge>
        )}

        {selectedCount > 0 && (
          <Button variant="destructive" size="sm" onClick={handleRemoveSelected} className="h-7">
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            {t('cashier.cart.selectedItems', { count: selectedCount })}
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-10 border rounded-md bg-muted/20">
          <AlertCircle className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-muted-foreground">{t('cashier.cart.empty')}</p>
          <p className="text-xs text-muted-foreground mt-1">{t('cashier.cart.searchToAdd')}</p>
        </div>
      ) : (
        <>
          <div className="rounded-md border overflow-hidden">
            <div className="flex flex-col">
              {/* Fixed Header */}
              <div className="border-b bg-background">
                <Table className="table-fixed">
                  <TableHeader className="uppercase">
                    <TableRow>
                      <TableHead className="w-[40px] px-4">
                        <Checkbox
                          checked={selectedItems.size === items.length && items.length > 0}
                          onCheckedChange={handleSelectAll}
                          aria-label="Select all items"
                        />
                      </TableHead>
                      <TableHead className="w-[30%] font-semibold">
                        {t('cashier.cart.product')}
                      </TableHead>
                      <TableHead className="w-[15%] text-left font-semibold">
                        {t('cashier.cart.price')}
                      </TableHead>
                      <TableHead className="w-[15%] text-left font-semibold">
                        {t('cashier.cart.quantity')}
                      </TableHead>
                      <TableHead className="w-[20%] text-left font-semibold">
                        {t('cashier.cart.discount')}
                      </TableHead>
                      <TableHead className="w-[15%] text-left font-semibold">
                        {t('cashier.cart.subtotal')}
                      </TableHead>
                      <TableHead className="w-[50px] font-semibold"></TableHead>
                    </TableRow>
                  </TableHeader>
                </Table>
              </div>

              {/* Scrollable Body */}
              <div className="max-h-[58vh] overflow-auto">
                <Table className="table-fixed">
                  <TableBody>
                    {[...items].reverse().map((item, index) => {
                      const isLatestItem = index === 0
                      return (
                        <TableRow
                          key={item.id}
                          className={`
                      ${selectedItems.has(item.id) ? 'bg-accent/50' : ''}
                      ${isLatestItem ? 'bg-primary/5 border-l-2 border-l-primary' : ''}
                    `}
                        >
                          <TableCell className="w-[40px] px-4">
                            <Checkbox
                              checked={selectedItems.has(item.id)}
                              onCheckedChange={(checked) => handleSelectItem(item.id, !!checked)}
                              aria-label={`Select ${item.name}`}
                            />
                          </TableCell>
                          <TableCell className="w-[30%] font-medium">
                            <div className="flex flex-col min-w-0 break-words">
                              <span className="break-words whitespace-normal">{item.name}</span>
                              {item.barcode && (
                                <span className="text-xs text-muted-foreground flex items-center mt-1">
                                  <Barcode className="h-3 w-3 mr-1" />
                                  {item.barcode}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="w-[15%] text-right">
                            Rp {item.price.toLocaleString()}
                          </TableCell>
                          <TableCell className="w-[15%]">
                            {editingQuantity === item.id ? (
                              <div className="flex items-center justify-center">
                                <Input
                                  type="number"
                                  value={quantityInput}
                                  onChange={(e) => setQuantityInput(e.target.value)}
                                  className="w-16 h-8 text-center"
                                  min="1"
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') finishEditingQuantity(item.id)
                                    if (e.key === 'Escape') setEditingQuantity(null)
                                  }}
                                  onBlur={() => finishEditingQuantity(item.id)}
                                />
                              </div>
                            ) : (
                              <div className="flex items-center justify-center space-x-1">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                                  disabled={item.quantity <= 1}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                                <span
                                  className="w-8 text-center cursor-pointer hover:underline"
                                  onClick={() => startEditingQuantity(item.id, item.quantity)}
                                >
                                  {item.quantity}
                                </span>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="w-[20%] text-left">
                            {item.discounts && item.discounts.length > 0 ? (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className={
                                      item.selectedDiscount
                                        ? 'text-green-600 border-green-200 hover:bg-green-50'
                                        : ''
                                    }
                                  >
                                    {item.selectedDiscount
                                      ? `${item.selectedDiscount.name} (${formatDiscount(item.selectedDiscount)})`
                                      : t('cashier.cart.select')}{' '}
                                    <ChevronDown className="h-3 w-3 ml-1" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {item.discounts
                                    ?.filter((discount) => isDiscountValid(discount, false))
                                    .map((discount) => (
                                      <DropdownMenuItem
                                        key={discount.id}
                                        onClick={() => onUpdateDiscount(item.id, discount)}
                                        className={
                                          item.selectedDiscount?.id === discount.id
                                            ? 'bg-accent'
                                            : ''
                                        }
                                      >
                                        {discount.name} ({formatDiscount(discount)})
                                      </DropdownMenuItem>
                                    ))}
                                  {item.selectedDiscount && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        onClick={() => onUpdateDiscount(item.id, null)}
                                        className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 font-medium"
                                      >
                                        <X className="h-3.5 w-3.5 mr-1" />
                                        {t('cashier.memberSection.removeDiscount')}
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            ) : (
                              <span className="text-muted-foreground text-xm">
                                {/* {t('cashier.cart.noDiscount')} */}-
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="w-[15%] text-right">
                            <div>
                              {item.discountAmount > 0 && (
                                <div className="line-through text-muted-foreground text-xs">
                                  Rp {item.subtotal.toLocaleString()}
                                </div>
                              )}
                              <div
                                className={`font-medium ${
                                  item.discountAmount > 0 ? 'text-green-600' : ''
                                }`}
                              >
                                Rp {item.finalPrice.toLocaleString()}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="w-[50px]">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => onRemoveItem(item.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default memo(CartList)
