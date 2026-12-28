import { type ColumnDef } from '@tanstack/react-table'
import { t } from 'i18next'
import { DataTableColumnHeader } from '@/components/data-table'
import { LongText } from '@/components/long-text'
import { type Tag } from '../data/schema'
import { DataTableRowActions } from './data-table-row-actions'

export const tagsColumns: ColumnDef<Tag>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('tags.name')} />
    ),
    cell: ({ row }) => (
      <LongText className='max-w-48 font-medium'>
        {row.getValue('name')}
      </LongText>
    ),
    enableHiding: false,
  },
  {
    accessorKey: 'slug',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title={t('tags.slug')} />
    ),
    cell: ({ row }) => (
      <LongText className='max-w-48 font-mono text-xs text-muted-foreground'>
        {row.getValue('slug')}
      </LongText>
    ),
  },
  {
    id: 'actions',
    cell: DataTableRowActions,
  },
]
