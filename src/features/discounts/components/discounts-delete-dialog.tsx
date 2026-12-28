'use client'

import { useState } from 'react'
import { t } from 'i18next'
import { AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type Discount } from '../data/schema'
import { useDeleteDiscount } from '../hooks'

type DiscountsDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: Discount
}

export function DiscountsDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: DiscountsDeleteDialogProps) {
  const [value, setValue] = useState('')
  const { mutate: deleteDiscount, isPending } = useDeleteDiscount()

  const handleDelete = () => {
    if (value.trim().toUpperCase() !== currentRow.code.toUpperCase()) return
    deleteDiscount(currentRow.id, {
      onSuccess: () => {
        toast.success(t('discounts.discountDeletedSuccessfully'))
        onOpenChange(false)
      },
      onError: () => toast.error(t('discounts.failedToDeleteDiscount')),
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(state) => {
        if (!state) setValue('')
        onOpenChange(state)
      }}
      form='discounts-delete-form'
      disabled={value.trim().toUpperCase() !== currentRow.code.toUpperCase()}
      isLoading={isPending}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          {t('discounts.deleteDiscount')}
        </span>
      }
      desc={
        <form
          id='discounts-delete-form'
          onSubmit={(e) => {
            e.preventDefault()
            handleDelete()
          }}
          className='space-y-4'
        >
          <p className='mb-2'>
            {t('discounts.areYouSureYouWantTo')}{' '}
            <span className='font-mono font-bold'>{currentRow.code}</span>?
            <br />
            {t('discounts.thisActionCannotBeUndone')}
          </p>
          <Label className='my-2'>
            {t('discounts.discountCode')}
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t('discounts.enterDiscountCodeToConfirmDeletion')}
              className='font-mono uppercase'
              autoFocus
            />
          </Label>
        </form>
      }
      confirmText={t('discounts.delete')}
      destructive
    />
  )
}
