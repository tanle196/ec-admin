'use client'

import { useEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  PAYMENT_STATUSES,
  type PaymentListItem,
  type PaymentStatus,
} from '../data/schema'
import { useUpdatePaymentStatus } from '../hooks'

const formSchema = z.object({
  status: z.enum(PAYMENT_STATUSES),
  transactionId: z.string().optional(),
})

type StatusForm = z.infer<typeof formSchema>

const statusLabel: Record<PaymentStatus, string> = {
  pending: t('payments.pending'),
  completed: t('payments.completed'),
  failed: t('payments.failed'),
  partially_refunded: t('payments.partiallyRefunded'),
  refunded: t('payments.refunded'),
}

type PaymentsStatusDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: PaymentListItem
}

export function PaymentsStatusDialog({
  open,
  onOpenChange,
  currentRow,
}: PaymentsStatusDialogProps) {
  const { mutate: updateStatus, isPending } = useUpdatePaymentStatus()

  const form = useForm<StatusForm>({
    resolver: zodResolver(formSchema),
    defaultValues: { status: currentRow.status, transactionId: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({ status: currentRow.status, transactionId: '' })
    }
  }, [open, currentRow, form])

  const onSubmit = (values: StatusForm) => {
    updateStatus(
      {
        id: currentRow.id,
        status: values.status,
        transactionId: values.transactionId || undefined,
      },
      {
        onSuccess: () => {
          toast.success(t('payments.paymentStatusUpdatedSuccessfully'))
          onOpenChange(false)
        },
        onError: () => toast.error(t('payments.failedToUpdatePaymentStatus')),
      }
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset()
        onOpenChange(state)
      }}
    >
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader className='text-start'>
          <DialogTitle>{t('payments.updatePaymentStatus')}</DialogTitle>
          <DialogDescription>
            {t('payments.paymentId2')}{' '}
            <span className='font-mono text-xs'>{currentRow.id}</span>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='payment-status-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='status'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('payments.status')}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('payments.selectStatus')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {PAYMENT_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {statusLabel[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='transactionId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t('payments.transactionId')}{' '}
                    <span className='text-muted-foreground'>
                      {t('payments.optional')}
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('payments.enterTransactionId')}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter>
          <Button type='submit' form='payment-status-form' disabled={isPending}>
            {isPending ? t('payments.saving') : t('payments.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
