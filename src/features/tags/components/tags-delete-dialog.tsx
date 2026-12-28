'use client'

import { useState } from 'react'
import { t } from 'i18next'
import { AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type Tag } from '../data/schema'
import { useDeleteTag } from '../hooks'

type TagsDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: Tag
}

export function TagsDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: TagsDeleteDialogProps) {
  const [value, setValue] = useState('')
  const { mutate: deleteTag, isPending } = useDeleteTag()

  const handleDelete = () => {
    if (value.trim() !== currentRow.name) return
    deleteTag(currentRow.id, {
      onSuccess: () => {
        toast.success(t('tags.tagDeletedSuccessfully'))
        onOpenChange(false)
      },
      onError: () => toast.error(t('tags.failedToDeleteTag')),
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(state) => {
        if (!state) setValue('')
        onOpenChange(state)
      }}
      form='tags-delete-form'
      disabled={value.trim() !== currentRow.name}
      isLoading={isPending}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          {t('tags.deleteTag')}
        </span>
      }
      desc={
        <form
          id='tags-delete-form'
          onSubmit={(e) => {
            e.preventDefault()
            handleDelete()
          }}
          className='space-y-4'
        >
          <p className='mb-2'>
            {t('tags.areYouSureYouWantTo')}{' '}
            <span className='font-bold'>{currentRow.name}</span>?
            <br />
            {t('tags.thisActionCannotBeUndone')}
          </p>
          <Label className='my-2'>
            {t('tags.tagName')}
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t('tags.enterTagNameToConfirmDeletion')}
              autoFocus
            />
          </Label>
        </form>
      }
      confirmText={t('tags.delete')}
      destructive
    />
  )
}
