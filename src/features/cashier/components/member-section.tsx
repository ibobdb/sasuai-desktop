import { useState, useEffect, memo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { X, Ticket, Check, Phone, CreditCard, Trash } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Member, MemberSectionProps, Discount, EnhancedDiscount } from '@/types/cashier'
import { MemberSearch } from './member-search'
import { Card } from '@/components/ui/card'
import { getTierBadgeVariant } from '@/features/member/components/member-columns'
import { isDiscountValid } from '../utils/cashier-utils'

export function MemberSection({
  onMemberSelect,
  onMemberDiscountSelect,
  selectedDiscount,
  member
}: MemberSectionProps) {
  const { t } = useTranslation(['cashier', 'member'])
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)

  useEffect(() => {
    setSelectedMember(member)
  }, [member])

  const handleMemberSelect = useCallback(
    (member: Member | null) => {
      onMemberSelect?.(member)
    },
    [onMemberSelect]
  )

  const clearMember = useCallback(() => {
    setSelectedMember(null)
    onMemberSelect?.(null)
    onMemberDiscountSelect?.(null)
  }, [onMemberSelect, onMemberDiscountSelect])

  const formatDiscount = useCallback((discount: Discount) => {
    if (discount.type === 'PERCENTAGE') {
      return `${discount.value}%`
    }
    return `Rp ${discount.value.toLocaleString()}`
  }, [])

  // Get all available discounts from both member and tier (with basic validation)
  const getAllAvailableDiscounts = (): EnhancedDiscount[] => {
    if (!selectedMember) return []

    const allDiscounts: EnhancedDiscount[] = []

    // Add member personal discounts (filter only expired/usage limit)
    if (selectedMember.discounts) {
      const memberDiscounts = selectedMember.discounts
        .filter((discount) => isDiscountValid(discount, false))
        .map((discount) => ({
          ...discount,
          source: 'member' as const
        }))
      allDiscounts.push(...memberDiscounts)
    }

    // Add tier discounts (filter only expired/usage limit)
    if (selectedMember.tier?.discounts) {
      const tierDiscounts = selectedMember.tier.discounts
        .filter((discount) => isDiscountValid(discount, false))
        .map((discount) => ({
          ...discount,
          source: 'tier' as const
        }))
      allDiscounts.push(...tierDiscounts)
    }

    return allDiscounts
  }

  // Get source label for discount
  const getSourceLabel = (discount: EnhancedDiscount) => {
    return discount.source === 'member'
      ? t('cashier.memberSection.personalDiscount')
      : `${t('cashier.memberSection.tierDiscount')} (${selectedMember?.tier?.name})`
  }

  const availableDiscounts = getAllAvailableDiscounts()
  const hasAvailableDiscounts = availableDiscounts.length > 0

  return (
    <div className="space-y-2">
      <MemberSearch onMemberSelect={handleMemberSelect} />
      {selectedMember && (
        <Card className="overflow-hidden">
          {/* Member info */}
          <div className="space-y-2 bg-primary/5 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Avatar className="h-10 w-10 shrink-0 border">
                  <AvatarFallback className="bg-primary text-primary-foreground text-base font-medium">
                    {selectedMember.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <h4 className="min-w-0 font-medium line-clamp-1">{selectedMember.name}</h4>
              </div>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={clearMember}
                className="h-7 shrink-0 px-2"
              >
                <Trash className="h-3 w-3" />
              </Button>
            </div>

            <div className="flex items-center justify-between gap-2 text-sm">
              <Badge className={getTierBadgeVariant(selectedMember.tier?.name)}>
                {selectedMember.tier?.name || t('cashier.tiers.regular')}
              </Badge>
              <span className="font-medium text-amber-500 dark:text-amber-400">
                {selectedMember.totalPoints} {t('cashier.memberSection.points')}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
              {selectedMember.cardId && (
                <div className="flex items-center gap-2 font-semibold">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <span>ID: {selectedMember.cardId}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{selectedMember.phone}</span>
              </div>
            </div>
          </div>

          {/* Discount */}
          {hasAvailableDiscounts ? (
            <div className="border-t bg-primary/5 p-3">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div className="flex items-center gap-1">
                  <Ticket className="h-4 w-4 text-green-600 dark:text-green-500" />
                  <span className="font-medium">
                    {t('cashier.memberSection.availableDiscounts')}
                  </span>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className={
                        selectedDiscount
                          ? 'h-8 w-full min-w-0 border-green-200 text-sm text-green-600 hover:bg-green-50 dark:border-green-900 dark:text-green-500 dark:hover:bg-green-950/50 sm:w-auto sm:max-w-[60%]'
                          : 'h-8 w-full text-sm sm:w-auto'
                      }
                    >
                      <span className="truncate">
                        {selectedDiscount
                          ? `${selectedDiscount.name} (${formatDiscount(selectedDiscount)})`
                          : t('cashier.memberSection.selectDiscount')}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[280px] sm:w-auto">
                    {availableDiscounts.map((discount) => {
                      const sourceLabel = getSourceLabel(discount)

                      return (
                        <DropdownMenuItem
                          key={`${discount.source}-${discount.id}`}
                          onClick={() => onMemberDiscountSelect?.(discount)}
                          className={selectedDiscount?.id === discount.id ? 'bg-accent' : ''}
                        >
                          <div className="flex w-full flex-col gap-1">
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex min-w-0 flex-col">
                                <span className="truncate font-medium">{discount.name}</span>
                                <span className="text-xs text-muted-foreground">{sourceLabel}</span>
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                {selectedDiscount?.id === discount.id && (
                                  <Check className="h-3 w-3 text-green-600" />
                                )}
                                <span className="text-xs font-medium">
                                  {formatDiscount(discount)}
                                </span>
                              </div>
                            </div>
                            {discount.minPurchase > 0 && (
                              <div className="text-xs text-muted-foreground">
                                Min. purchase: Rp {discount.minPurchase.toLocaleString()}
                              </div>
                            )}
                          </div>
                        </DropdownMenuItem>
                      )
                    })}

                    {selectedDiscount && (
                      <>
                        <div className="my-1 border-t" />
                        <DropdownMenuItem
                          onClick={() => onMemberDiscountSelect?.(null)}
                          className="font-medium text-red-500 hover:bg-red-50 hover:text-red-600 focus:bg-red-50 focus:text-red-600 dark:hover:bg-red-950/50 dark:focus:bg-red-950/50"
                        >
                          <X className="mr-1.5 h-4 w-4" />
                          {t('cashier.memberSection.removeDiscount')}
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-1 border-t bg-muted/10 p-3">
              <Ticket className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm uppercase text-muted-foreground">
                {t('cashier.memberSection.noDiscountsAvailable')}
              </span>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}

export default memo(MemberSection)
