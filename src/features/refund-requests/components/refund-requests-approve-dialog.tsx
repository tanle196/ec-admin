'use client'

import { useState } from 'react'
import { t } from 'i18next'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type RefundRequestListItem } from '../data/schema'
import { useApproveRefundRequest } from '../hooks'

type RefundRequestsApproveDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: RefundRequestListItem
}

export function RefundRequestsApproveDialog({
  open,
  onOpenChange,
  currentRow,
}: RefundRequestsApproveDialogProps) {
  const [note, setNote] = useState('')
  const { mutate: approveRefundRequest, isPending } = useApproveRefundRequest()

  const handleApprove = () => {
    approveRefundRequest(
      {
        id: currentRow.id,
        orderId: currentRow.order_id,
        paymentId: currentRow.payment_id,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          toast.success(t('refundRequests.refundRequestApproved'))
          onOpenChange(false)
        },
        onError: () =>
          toast.error(t('refundRequests.failedToApproveRefundRequest')),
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
      handleConfirm={handleApprove}
      isLoading={isPending}
      title={t('refundRequests.approveRefundRequest')}
      desc={
        <div className='space-y-4'>
          <p>
            {t('refundRequests.thisWillCreateAndExecuteA')}{' '}
            <span className='font-mono text-xs'>{currentRow.order_id}</span>
            {t('refundRequests.thisActionCannotBeUndone')}
          </p>
          <Label className='block space-y-2'>
            <span>{t('refundRequests.adminNoteOptional')}</span>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('refundRequests.enterAnOptionalNote')}
            />
          </Label>
        </div>
      }
      confirmText={t('refundRequests.approve')}
    />
  )
}
