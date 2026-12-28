'use client'

import { useState } from 'react'
import { t } from 'i18next'
import { AlertTriangle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type User } from '../data/schema'
import { useDeleteUser } from '../hooks'

type UserDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: User
}

export function UsersDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: UserDeleteDialogProps) {
  const [value, setValue] = useState('')
  const { mutate: deleteUser, isPending } = useDeleteUser()

  const handleDelete = () => {
    if (value.trim() !== currentRow.fullName) return
    onOpenChange(false)
    deleteUser(currentRow.id)
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      form='users-delete-form'
      disabled={value.trim() !== currentRow.fullName}
      isLoading={isPending}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          {t('users.deleteUser')}
        </span>
      }
      desc={
        <form
          id='users-delete-form'
          onSubmit={(e) => {
            e.preventDefault()
            handleDelete()
          }}
          className='space-y-4'
        >
          <p className='mb-2'>
            {t('users.areYouSureYouWantTo')}{' '}
            <span className='font-bold'>{currentRow.fullName}</span>?
            <br />
            {t('users.thisActionWillPermanentlyRemoveThe')}{' '}
            <span className='font-bold'>
              {currentRow.roles[0]?.name.toUpperCase()}
            </span>{' '}
            {t('users.fromTheSystemThisCannotBe')}
          </p>

          <Label className='my-2'>
            {t('users.username2')}
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t('users.enterUsernameToConfirmDeletion')}
              autoFocus
            />
          </Label>

          <Alert variant='destructive'>
            <AlertTitle>{t('users.warning')}</AlertTitle>
            <AlertDescription>
              {t('users.pleaseBeCarefulThisOperationCan')}
            </AlertDescription>
          </Alert>
        </form>
      }
      confirmText={t('users.delete')}
      destructive
    />
  )
}
