import { format } from 'date-fns'
import { type ColumnDef } from '@tanstack/react-table'
import { t } from 'i18next'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table'
import { type Review } from '../data/schema'
import { DataTableRowActions } from './data-table-row-actions'
import { StarRating } from './star-rating'

export const reviewsColumns: ColumnDef<Review>[] = [
  {
    accessorKey: 'user_id',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('reviews.userId')} />
    ),
    cell: ({ row }) => (
      <span className='font-mono text-xs text-muted-foreground'>
        {row.getValue('user_id')}
      </span>
    ),
  },
  {
    accessorKey: 'product_id',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('reviews.productId')} />
    ),
    cell: ({ row }) => (
      <span className='font-mono text-xs text-muted-foreground'>
        {row.getValue('product_id')}
      </span>
    ),
  },
  {
    accessorKey: 'rating',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('reviews.rating')} />
    ),
    cell: ({ row }) => <StarRating rating={row.getValue('rating')} />,
    meta: { className: 'w-36' },
  },
  {
    accessorKey: 'title',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('reviews.title')} />
    ),
    cell: ({ row }) => {
      const title = row.getValue('title')
      const text = title ? String(title) : '—'
      return <span className='text-sm'>{text}</span>
    },
  },
  {
    accessorKey: 'isApproved',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('reviews.approved')} />
    ),
    cell: ({ row }) => {
      const approved = row.getValue('isApproved') as boolean
      return (
        <Badge variant={approved ? 'default' : 'secondary'}>
          {approved ? t('reviews.approved') : t('reviews.pending')}
        </Badge>
      )
    },
    meta: { className: 'w-28' },
  },
  {
    accessorKey: 'isVerified',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('reviews.verified')} />
    ),
    cell: ({ row }) => {
      const verified = row.getValue('isVerified') as boolean
      return (
        <Badge variant={verified ? 'outline' : 'secondary'}>
          {verified ? t('reviews.verified') : t('reviews.unverified')}
        </Badge>
      )
    },
    meta: { className: 'w-28' },
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('reviews.createdAt')} />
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
