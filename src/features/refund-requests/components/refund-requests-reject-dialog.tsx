'use client'

import { useState } from 'react'
import { t } from 'i18next'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type RefundRequestListItem } from '../data/schema'
import { useRejectRefundRequest } from '../hooks'

type RefundRequestsRejectDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: RefundRequestListItem
}

export function RefundRequestsRejectDialog({
  open,
  onOpenChange,
  currentRow,
}: RefundRequestsRejectDialogProps) {
  const [note, setNote] = useState('')
  const { mutate: rejectRefundRequest, isPending } = useRejectRefundRequest()

  const handleReject = () => {
    if (!note.trim()) return
    rejectRefundRequest(
      { id: currentRow.id, note: note.trim() },
      {
        onSuccess: () => {
          toast.success(t('refundRequests.refundRequestRejected'))
          onOpenChange(false)
        },
        onError: () =>
          toast.error(t('refundRequests.failedToRejectRefundRequest')),
      }
    )
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(state) => {
        if (!state) setNote('')
        onOpenChange(state)
      }}
      handleConfirm={handleReject}
      disabled={!note.trim()}
      isLoading={isPending}
      title={
        <span className='text-destructive'>
          {t('refundRequests.rejectRefundRequest')}
        </span>
      }
      desc={
        <div className='space-y-4'>
          <p>{t('refundRequests.areYouSureYouWantTo')}</p>
          <Label className='block space-y-2'>
            <span>{t('refundRequests.reasonForRejection')}</span>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('refundRequests.enterAReason')}
              autoFocus
            />
          </Label>
        </div>
      }
      confirmText={t('refundRequests.reject')}
      destructive
    />
  )
}
