import { format } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { t } from 'i18next'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import { type OrderListItem, type OrderStatus } from '../data/schema'
import { orderStatusLabel, orderStatusVariant } from '../data/status'
import { DataTableRowActions } from './data-table-row-actions'

export const ordersColumns: ColumnDef<OrderListItem>[] = [
  {
    accessorKey: 'orderNumber',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('orders.order')} />
    ),
    cell: ({ row }) => (
      <span className='font-mono text-xs font-medium'>
        {row.getValue('orderNumber')}
      </span>
    ),
    enableHiding: false,
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('orders.status')} />
    ),
    cell: ({ row }) => {
      const status = row.getValue('status') as OrderStatus
      return (
        <Badge variant={orderStatusVariant[status]}>
          {orderStatusLabel[status]}
        </Badge>
      )
    },
    meta: { className: 'w-32' },
  },
  {
    accessorKey: 'total',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('orders.total')} />
    ),
    cell: ({ row }) => {
      const total = row.getValue('total') as number
      return (
        <span className='text-sm font-medium'>
          {new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
          }).format(total)}
        </span>
      )
    },
    meta: { className: 'w-36' },
  },
  {
    accessorKey: 'user_id',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('orders.userId')} />
    ),
    cell: ({ row }) => (
      <span className='font-mono text-xs text-muted-foreground'>
        {row.getValue('user_id')}
      </span>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('orders.createdAt')} />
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
