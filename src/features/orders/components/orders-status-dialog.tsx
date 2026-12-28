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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ORDER_STATUSES,
  type OrderListItem,
  type OrderStatus,
} from '../data/schema'
import { useUpdateOrderStatus } from '../hooks'

const formSchema = z.object({
  status: z.enum(ORDER_STATUSES),
})

type StatusForm = z.infer<typeof formSchema>

const statusLabel: Record<OrderStatus, string> = {
  pending: t('orders.pending'),
  confirmed: t('orders.confirmed'),
  processing: t('orders.processing'),
  shipped: t('orders.shipped'),
  delivered: t('orders.delivered'),
  cancelled: t('orders.cancelled'),
  partially_refunded: t('orders.partiallyRefunded'),
  refunded: t('orders.refunded'),
}

type OrdersStatusDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: OrderListItem
}

export function OrdersStatusDialog({
  open,
  onOpenChange,
  currentRow,
}: OrdersStatusDialogProps) {
  const { mutate: updateStatus, isPending } = useUpdateOrderStatus()

  const form = useForm<StatusForm>({
    resolver: zodResolver(formSchema),
    defaultValues: { status: currentRow.status },
  })

  useEffect(() => {
    if (open) {
      form.reset({ status: currentRow.status })
    }
  }, [open, currentRow, form])

  const onSubmit = (values: StatusForm) => {
    updateStatus(
      { id: currentRow.id, status: values.status },
      {
        onSuccess: () => {
          toast.success(t('orders.orderStatusUpdatedSuccessfully'))
          onOpenChange(false)
        },
        onError: () => toast.error(t('orders.failedToUpdateOrderStatus')),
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
          <DialogTitle>{t('orders.updateOrderStatus')}</DialogTitle>
          <DialogDescription>
            {t('orders.order2', { orderNumber: currentRow.orderNumber })}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='order-status-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='status'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('orders.status')}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('orders.selectStatus')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ORDER_STATUSES.map((s) => (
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
          </form>
        </Form>
        <DialogFooter>
          <Button type='submit' form='order-status-form' disabled={isPending}>
            {isPending ? t('orders.saving') : t('orders.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
