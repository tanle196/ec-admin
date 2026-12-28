import { format } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { t } from 'i18next'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import {
  type RefundRequestListItem,
  type RefundRequestStatus,
} from '../data/schema'
import { DataTableRowActions } from './data-table-row-actions'

const statusVariant: Record<
  RefundRequestStatus,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  pending: 'secondary',
  approved: 'default',
  rejected: 'destructive',
}

const statusLabel: Record<RefundRequestStatus, string> = {
  pending: t('refundRequests.pending'),
  approved: t('refundRequests.approved'),
  rejected: t('refundRequests.rejected'),
}

const formatVND = (amount: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
    amount
  )

export const refundRequestsColumns: ColumnDef<RefundRequestListItem>[] = [
  {
    accessorKey: 'id',
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title={t('refundRequests.requestId')}
      />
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
      <DataTableColumnHeader
        column={column}
        title={t('refundRequests.orderId')}
      />
    ),
    cell: ({ row }) => (
      <span className='font-mono text-xs text-muted-foreground'>
        {row.getValue('order_id')}
      </span>
    ),
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title={t('refundRequests.status')}
      />
    ),
    cell: ({ row }) => {
      const status = row.getValue('status') as RefundRequestStatus
      return (
        <Badge variant={statusVariant[status]}>{statusLabel[status]}</Badge>
      )
    },
    meta: { className: 'w-28' },
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title={t('refundRequests.amount')}
      />
    ),
    cell: ({ row }) => (
      <span className='text-sm font-medium'>
        {formatVND(row.getValue('amount'))}
      </span>
    ),
    meta: { className: 'w-36' },
  },
  {
    accessorKey: 'reason',
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title={t('refundRequests.reason')}
      />
    ),
    cell: ({ row }) => (
      <span className='block max-w-64 truncate text-sm'>
        {row.getValue('reason')}
      </span>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title={t('refundRequests.requestedAt')}
      />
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
