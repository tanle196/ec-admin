import { t } from 'i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { type Review } from '../data/schema'
import { useApproveReview } from '../hooks'

type ReviewsApproveDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: Review
}

export function ReviewsApproveDialog({
  open,
  onOpenChange,
  currentRow,
}: ReviewsApproveDialogProps) {
  const { mutate: approve, isPending } = useApproveReview()

  const handleApprove = () => {
    approve(currentRow.id, {
      onSuccess: () => {
        toast.success(t('reviews.reviewApprovedSuccessfully'))
        onOpenChange(false)
      },
      onError: () => toast.error(t('reviews.failedToApproveReview')),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader className='text-start'>
          <DialogTitle>{t('reviews.approveReview')}</DialogTitle>
          <DialogDescription>
            {t('reviews.approveThisReviewSoItBecomes')}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            {t('reviews.cancel')}
          </Button>
          <Button onClick={handleApprove} disabled={isPending}>
            {isPending ? t('reviews.approving') : t('reviews.approve')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
