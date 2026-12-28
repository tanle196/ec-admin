'use client'

import { AxiosError } from 'axios'
import { t } from 'i18next'
import { AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { type Permission } from '../data/schema'
import { useDeletePermission } from '../hooks'

type PermissionsDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentRow: Permission
}

export function PermissionsDeleteDialog({
  open,
  onOpenChange,
  currentRow,
}: PermissionsDeleteDialogProps) {
  const { mutate: deletePermission, isPending } = useDeletePermission()

  const handleDelete = () => {
    deletePermission(currentRow.id, {
      onSuccess: () => {
        toast.success(t('permissions.permissionDeletedSuccessfully'))
        onOpenChange(false)
      },
      onError: (error) => {
        if (error instanceof AxiosError && error.response?.status === 409) {
          toast.error(t('permissions.cannotDeleteThisPermissionIsAssigned'))
        } else {
          toast.error(t('permissions.failedToDeletePermission'))
        }
      },
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      form='permissions-delete-form'
      disabled={false}
      isLoading={isPending}
      title={
        <span className='text-destructive'>
          <AlertTriangle
            className='me-1 inline-block stroke-destructive'
            size={18}
          />{' '}
          {t('permissions.deletePermission')}
        </span>
      }
      desc={
        <form
          id='permissions-delete-form'
          onSubmit={(e) => {
            e.preventDefault()
            handleDelete()
          }}
          className='space-y-4'
        >
          <p className='mb-2'>
            {t('permissions.areYouSureYouWantTo')}{' '}
            <span className='font-bold'>
              {currentRow.module}:{currentRow.action}
            </span>
            ?
            <br />
            {t('permissions.thisActionCannotBeUndone')}
          </p>
          <Alert variant='destructive'>
            <AlertTitle>{t('permissions.warning')}</AlertTitle>
            <AlertDescription>
              {t('permissions.thisWillRemoveThePermissionFrom')}
            </AlertDescription>
          </Alert>
        </form>
      }
      confirmText={t('permissions.delete')}
      destructive
    />
  )
}
