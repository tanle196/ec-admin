'use client'

import { useEffect } from 'react'
import { z } from 'zod'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { t } from 'i18next'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/utils'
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
  FormDescription,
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
import { MANUAL_CARRIER } from '../api/shipmentService'
import {
  NEXT_ORDER_STATUSES,
  ORDER_STATUSES,
  type OrderListItem,
} from '../data/schema'
import { orderStatusLabel } from '../data/status'
import { useUpdateOrderStatus } from '../hooks'

const formSchema = z
  .object({
    status: z.enum(ORDER_STATUSES),
    carrier: z.string().trim().max(50),
    trackingNumber: z.string().trim().max(100),
  })
  .refine((v) => v.status !== 'shipped' || !v.carrier || v.trackingNumber, {
    message: t('orders.enterTrackingNumber'),
    path: ['trackingNumber'],
  })

type StatusForm = z.infer<typeof formSchema>

const defaultValues = (order: OrderListItem): StatusForm => ({
  status: NEXT_ORDER_STATUSES[order.status][0] ?? order.status,
  carrier: order.status === 'processing' ? 'GHN' : '',
  trackingNumber: '',
})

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
    defaultValues: defaultValues(currentRow),
  })
  const status = useWatch({ control: form.control, name: 'status' })
  // Handing the parcel over; a second delivery attempt keeps its carrier
  const isHandOver = currentRow.status === 'processing' && status === 'shipped'

  useEffect(() => {
    if (open) {
      form.reset(defaultValues(currentRow))
    }
  }, [open, currentRow, form])

  const onSubmit = (values: StatusForm) => {
    updateStatus(
      {
        id: currentRow.id,
        from: currentRow.status,
        status: values.status,
        shipment: isHandOver
          ? values.carrier
            ? { carrier: values.carrier, trackingNumber: values.trackingNumber }
            : { carrier: MANUAL_CARRIER }
          : undefined,
      },
      {
        onSuccess: () => {
          toast.success(t('orders.orderStatusUpdatedSuccessfully'))
          onOpenChange(false)
        },
        onError: (error) =>
          toast.error(
            getErrorMessage(error, t('orders.failedToUpdateOrderStatus'))
          ),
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
                      {NEXT_ORDER_STATUSES[currentRow.status].map((s) => (
                        <SelectItem key={s} value={s}>
                          {orderStatusLabel[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isHandOver && (
              <>
                <FormField
                  control={form.control}
                  name='carrier'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('orders.carrier')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormDescription>
                        {t('orders.carrierHint')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='trackingNumber'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('orders.trackingNumber')}</FormLabel>
                      <FormControl>
                        <Input autoComplete='off' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}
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
