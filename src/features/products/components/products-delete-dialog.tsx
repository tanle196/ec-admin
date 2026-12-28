'use client'

import { useState } from 'react'
import { t } from 'i18next'
import { AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type Product } from '../data/schema'
import { useDeleteProduct } from '../hooks'

type ProductsDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: Product
}

export function ProductsDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: ProductsDeleteDialogProps) {
  const [value, setValue] = useState('')
  const { mutate: deleteProduct, isPending } = useDeleteProduct()

  const handleDelete = () => {
    if (value.trim() !== currentRow.name) return
    deleteProduct(currentRow.id, {
      onSuccess: () => {
        toast.success(t('products.productDeletedSuccessfully'))
        onOpenChange(false)
      },
      onError: () => toast.error(t('products.failedToDeleteProduct')),
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(state) => {
        if (!state) setValue('')
        onOpenChange(state)
      }}
      form='products-delete-form'
      disabled={value.trim() !== currentRow.name}
      isLoading={isPending}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          {t('products.deleteProduct')}
        </span>
      }
      desc={
        <form
          id='products-delete-form'
          onSubmit={(e) => {
            e.preventDefault()
            handleDelete()
          }}
          className='space-y-4'
        >
          <p className='mb-2'>
            {t('products.areYouSureYouWantTo')}{' '}
            <span className='font-bold'>{currentRow.name}</span>?
            <br />
            {t('products.thisActionCannotBeUndone')}
          </p>

          <Label className='my-2'>
            {t('products.productName')}
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t('products.enterProductNameToConfirmDeletion')}
              autoFocus
            />
          </Label>
        </form>
      }
      confirmText={t('products.delete')}
      destructive
    />
  )
}
