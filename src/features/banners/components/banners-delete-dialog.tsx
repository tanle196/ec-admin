'use client'

import { t } from 'i18next'
import { AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type Banner } from '../data/schema'
import { useDeleteBanner } from '../hooks'

type BannersDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: Banner
}

export function BannersDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: BannersDeleteDialogProps) {
  const { mutate: deleteBanner, isPending } = useDeleteBanner()

  const handleDelete = () => {
    deleteBanner(currentRow.id, {
      onSuccess: () => {
        toast.success(t('banners.bannerDeletedSuccessfully'))
        onOpenChange(false)
      },
      onError: () => toast.error(t('banners.failedToDeleteBanner')),
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      handleConfirm={handleDelete}
      isLoading={isPending}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          {t('banners.deleteBanner')}
        </span>
      }
      desc={
        <p>
          {t('banners.areYouSureYouWantTo')}{' '}
          <span className='font-bold'>{currentRow.title}</span>?
          <br />
          {t('banners.itsImagesWillAlsoBeRemoved')}
        </p>
      }
      confirmText={t('banners.delete')}
      destructive
    />
  )
}
