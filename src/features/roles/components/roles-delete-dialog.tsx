'use client'

import { useState } from 'react'
import { t } from 'i18next'
import { AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type Role } from '../data/schema'
import { useDeleteRole } from '../hooks'

type RolesDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: Role
}

export function RolesDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: RolesDeleteDialogProps) {
  const [value, setValue] = useState('')
  const { mutate: deleteRole, isPending } = useDeleteRole()

  const handleDelete = () => {
    if (value.trim() !== currentRow.name) return
    deleteRole(currentRow.id, {
      onSuccess: () => {
        toast.success(t('roles.roleDeletedSuccessfully'))
        onOpenChange(false)
      },
      onError: () => toast.error(t('roles.failedToDeleteRole')),
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(state) => {
        if (!state) setValue('')
        onOpenChange(state)
      }}
      form='roles-delete-form'
      disabled={value.trim() !== currentRow.name}
      isLoading={isPending}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          {t('roles.deleteRole')}
        </span>
      }
      desc={
        <form
          id='roles-delete-form'
          onSubmit={(e) => {
            e.preventDefault()
            handleDelete()
          }}
          className='space-y-4'
        >
          <p className='mb-2'>
            {t('roles.areYouSureYouWantTo')}{' '}
            <span className='font-bold'>{currentRow.name}</span>?
            <br />
            {t('roles.thisActionCannotBeUndone')}
          </p>

          <Label className='my-2'>
            {t('roles.roleName')}
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={t('roles.enterRoleNameToConfirmDeletion')}
              autoFocus
            />
          </Label>

          <Alert variant='destructive'>
            <AlertTitle>{t('roles.warning')}</AlertTitle>
            <AlertDescription>
              {t('roles.pleaseBeCarefulThisOperationCannot')}
            </AlertDescription>
          </Alert>
        </form>
      }
      confirmText={t('roles.delete')}
      destructive
    />
  )
}
