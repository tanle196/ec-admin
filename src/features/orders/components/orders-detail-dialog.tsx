import { format } from 'date-fns'
import { t } from 'i18next'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { MANUAL_CARRIER } from '../api/shipmentService'
import { type OrderListItem } from '../data/schema'
import { orderStatusLabel, orderStatusVariant } from '../data/status'
import { useOrder, useOrderShipments } from '../hooks'

const formatVND = (amount: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
    amount
  )

type OrdersDetailDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: OrderListItem
}

export function OrdersDetailDialog({
  open,
  onOpenChange,
  currentRow,
}: OrdersDetailDialogProps) {
  const { data: order, isLoading } = useOrder(open ? currentRow.id : null)
  const { data: shipments } = useOrderShipments(open ? currentRow.id : null)
  const address = order?.shippingAddress

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>
            {t('orders.order2', { orderNumber: currentRow.orderNumber })}
          </DialogTitle>
        </DialogHeader>

        {isLoading && (
          <div className='flex h-24 items-center justify-center text-muted-foreground'>
            {t('orders.loadingOrderDetails')}
          </div>
        )}

        {order && (
          <div className='max-h-[70vh] space-y-4 overflow-y-auto pe-1'>
            <div className='grid grid-cols-2 gap-3 text-sm'>
              <div>
                <p className='text-muted-foreground'>{t('orders.status')}</p>
                <Badge
                  variant={orderStatusVariant[order.status]}
                  className='mt-1'
                >
                  {orderStatusLabel[order.status]}
                </Badge>
              </div>
              <div>
                <p className='text-muted-foreground'>{t('orders.created')}</p>
                <p className='mt-1 font-medium'>
                  {format(order.createdAt, 'dd/MM/yyyy HH:mm')}
                </p>
              </div>
              <div>
                <p className='text-muted-foreground'>{t('orders.userId')}</p>
                <p className='mt-1 font-mono text-xs'>{order.user_id}</p>
              </div>
              {address && (
                <div className='col-span-2'>
                  <p className='text-muted-foreground'>
                    {t('orders.deliverTo')}
                  </p>
                  <p className='mt-1 font-medium'>
                    {address.fullName} · {address.phone}
                  </p>
                  <p>
                    {[
                      address.addressLine1,
                      address.addressLine2,
                      address.city,
                      address.province,
                      address.country,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
              )}
              {shipments?.map((shipment) => (
                <div key={shipment.id} className='col-span-2'>
                  <p className='text-muted-foreground'>
                    {t('orders.shipment')}
                  </p>
                  <p className='mt-1'>
                    {shipment.carrier === MANUAL_CARRIER
                      ? t('orders.ownDelivery')
                      : shipment.carrier}
                    {shipment.trackingNumber && (
                      <span className='font-mono text-xs'>
                        {' '}
                        · {shipment.trackingNumber}
                      </span>
                    )}
                  </p>
                </div>
              ))}
              {order.notes && (
                <div>
                  <p className='text-muted-foreground'>{t('orders.notes')}</p>
                  <p className='mt-1'>{String(order.notes)}</p>
                </div>
              )}
            </div>

            <div>
              <h4 className='mb-2 text-sm font-semibold'>
                {t('orders.items')}
              </h4>
              <div className='rounded-md border'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('orders.product')}</TableHead>
                      <TableHead className='w-20 text-right'>
                        {t('orders.qty')}
                      </TableHead>
                      <TableHead className='w-32 text-right'>
                        {t('orders.unitPrice')}
                      </TableHead>
                      <TableHead className='w-32 text-right'>
                        {t('orders.total')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <p className='font-medium'>{item.productName}</p>
                          {item.variantName && (
                            <p className='text-xs text-muted-foreground'>
                              {String(item.variantName)}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className='text-right'>
                          {item.quantity}
                        </TableCell>
                        <TableCell className='text-right'>
                          {formatVND(item.unitPrice)}
                        </TableCell>
                        <TableCell className='text-right'>
                          {formatVND(item.total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {order.discounts.length > 0 && (
              <div>
                <h4 className='mb-2 text-sm font-semibold'>
                  {t('orders.appliedDiscounts')}
                </h4>
                <div className='space-y-1'>
                  {order.discounts.map((d) => (
                    <div
                      key={d.id}
                      className='flex items-center justify-between rounded-md bg-green-50 px-3 py-1.5 text-sm text-green-700 dark:bg-green-950 dark:text-green-300'
                    >
                      <span className='font-mono font-medium'>{d.code}</span>
                      <span>
                        {d.type === 'percent'
                          ? `${d.value}% off`
                          : `-${formatVND(d.value)}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className='space-y-1 border-t pt-3 text-sm'>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>
                  {t('orders.subtotal')}
                </span>
                <span>{formatVND(order.subtotal)}</span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>
                  {t('orders.shippingFee')}
                </span>
                <span>{formatVND(order.shippingFee)}</span>
              </div>
              {order.discount > 0 && (
                <div className='flex justify-between text-green-600'>
                  <span>{t('orders.discount')}</span>
                  <span>-{formatVND(order.discount)}</span>
                </div>
              )}
              <div className='flex justify-between border-t pt-1 font-semibold'>
                <span>{t('orders.total')}</span>
                <span>{formatVND(order.total)}</span>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
