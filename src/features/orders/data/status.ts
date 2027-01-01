import { t } from 'i18next'
import { type OrderStatus } from './schema'

export const orderStatusLabel: Record<OrderStatus, string> = {
  pending: t('orders.pending'),
  confirmed: t('orders.confirmed'),
  processing: t('orders.processing'),
  shipped: t('orders.shipped'),
  delivered: t('orders.delivered'),
  delivery_failed: t('orders.deliveryFailed'),
  returned_to_sender: t('orders.returnedToSender'),
  completed: t('orders.completed'),
  cancelled: t('orders.cancelled'),
  partially_refunded: t('orders.partiallyRefunded'),
  refunded: t('orders.refunded'),
}

export const orderStatusVariant: Record<
  OrderStatus,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  pending: 'secondary',
  confirmed: 'default',
  processing: 'default',
  shipped: 'default',
  delivered: 'default',
  delivery_failed: 'destructive',
  returned_to_sender: 'destructive',
  completed: 'default',
  cancelled: 'destructive',
  partially_refunded: 'outline',
  refunded: 'outline',
}
