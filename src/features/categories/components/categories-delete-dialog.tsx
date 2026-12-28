'use client'

import { useState } from 'react'
import { t } from 'i18next'
import { AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type Category } from '../data/schema'
import { useDeleteCategory } from '../hooks'

type CategoriesDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: Category
}

export function CategoriesDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: CategoriesDeleteDialogProps) {
  const [value, setValue] = useState('')
  const { mutate: deleteCategory, isPending } = useDeleteCategory()

  const handleDelete = () => {
    if (value.trim() !== currentRow.name) return
    deleteCategory(currentRow.id, {
      onSuccess: () => {
        toast.success(t('categories.categoryDeletedSuccessfully'))
        onOpenChange(false)
      },
      onError: () =>
        toast.error(t('categories.failedToDeleteCategoryMakeSure')),
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(state) => {
        if (!state) setValue('')
        onOpenChange(state)
      }}
      form='categories-delete-form'
      disabled={value.trim() !== currentRow.name}
      isLoading={isPending}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          {t('categories.deleteCategory')}
        </span>
      }
      desc={
        <form
          id='categories-delete-form'
          onSubmit={(e) => {
            e.preventDefault()
            handleDelete()
          }}
          className='space-y-4'
        >
          <p className='mb-2'>
            {t('categories.areYouSureYouWantTo')}{' '}
            <span className='font-bold'>{currentRow.name}</span>?
            <br />
            {t('categories.thisActionCannotBeUndone')}
          </p>

          <Label className='my-2'>
            {t('categories.categoryName')}
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t('categories.enterCategoryNameToConfirmDeletion')}
              autoFocus
            />
          </Label>

          <Alert variant='destructive'>
            <AlertTitle>{t('categories.warning')}</AlertTitle>
            <AlertDescription>
              {t('categories.categoryMustHaveNoSubCategories')}
            </AlertDescription>
          </Alert>
        </form>
      }
      confirmText={t('categories.delete')}
      destructive
    />
  )
}
