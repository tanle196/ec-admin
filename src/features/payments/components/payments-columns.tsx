import { format } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { t } from 'i18next'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import {
  type PaymentListItem,
  type PaymentStatus,
  type PaymentMethod,
} from '../data/schema'
import { DataTableRowActions } from './data-table-row-actions'

const statusVariant: Record<
  PaymentStatus,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  pending: 'secondary',
  completed: 'default',
  failed: 'destructive',
  partially_refunded: 'outline',
  refunded: 'outline',
}

const statusLabel: Record<PaymentStatus, string> = {
  pending: t('payments.pending'),
  completed: t('payments.completed'),
  failed: t('payments.failed'),
  partially_refunded: t('payments.partiallyRefunded'),
  refunded: t('payments.refunded'),
}

const methodLabel: Record<PaymentMethod, string> = {
  cod: 'COD',
  vnpay: t('payments.vnpay'),
  momo: t('payments.momo'),
  zalopay: t('payments.zalopay'),
  stripe: t('payments.stripe'),
  bank_transfer: t('payments.bankTransfer'),
}

const formatVND = (amount: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
    amount
  )

export const paymentsColumns: ColumnDef<PaymentListItem>[] = [
  {
    accessorKey: 'id',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('payments.paymentId')} />
    ),
    cell: ({ row }) => (
      <span className='font-mono text-xs text-muted-foreground'>
        {row.getValue('id')}
      </span>
    ),
    enableHiding: false,
  },
  {
    accessorKey: 'order_id',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('payments.orderId')} />
    ),
    cell: ({ row }) => (
      <span className='font-mono text-xs text-muted-foreground'>
        {row.getValue('order_id')}
      </span>
    ),
  },
  {
    accessorKey: 'method',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('payments.method')} />
    ),
    cell: ({ row }) => {
      const method = row.getValue('method') as PaymentMethod
      return <span className='text-sm'>{methodLabel[method]}</span>
    },
    meta: { className: 'w-32' },
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('payments.status')} />
    ),
    cell: ({ row }) => {
      const status = row.getValue('status') as PaymentStatus
      return (
        <Badge variant={statusVariant[status]}>{statusLabel[status]}</Badge>
      )
    },
    meta: { className: 'w-28' },
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('payments.amount')} />
    ),
    cell: ({ row }) => (
      <span className='text-sm font-medium'>
        {formatVND(row.getValue('amount'))}
      </span>
    ),
    meta: { className: 'w-36' },
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('payments.createdAt')} />
    ),
    cell: ({ row }) => {
      const date = row.getValue('createdAt') as Date
      return (
        <span className='text-sm text-muted-foreground'>
          {format(date, 'dd/MM/yyyy HH:mm')}
        </span>
      )
    },
    meta: { className: 'w-40' },
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
