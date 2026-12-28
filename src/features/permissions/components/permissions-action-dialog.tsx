'use client'

import { useEffect } from 'react'
import { z } from 'zod'
import { AxiosError } from 'axios'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { t } from 'i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { SelectDropdown } from '@/components/select-dropdown'
import { useCreatePermission, usePermissionMeta } from '../hooks'

const ACTION_OPTIONS = [
  { label: t('permissions.create'), value: 'create' },
  { label: t('permissions.read'), value: 'read' },
  { label: t('permissions.update'), value: 'update' },
  { label: t('permissions.delete'), value: 'delete' },
  { label: t('permissions.cancel'), value: 'cancel' },
  { label: t('permissions.publish'), value: 'publish' },
  { label: t('permissions.assignRole'), value: 'assign.role' },
] as const

const formSchema = z.object({
  module: z.string().min(1, t('permissions.moduleIsRequired')),
  action: z.enum([
    'create',
    'read',
    'update',
    'delete',
    'cancel',
    'publish',
    'assign.role',
  ]),
  description: z.string().optional(),
  isSystem: z.boolean(),
})

type PermissionForm = z.infer<typeof formSchema>

type PermissionsActionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PermissionsActionDialog({
  open,
  onOpenChange,
}: PermissionsActionDialogProps) {
  const { mutate: createPermission, isPending } = useCreatePermission()
  const { data: meta } = usePermissionMeta()

  const moduleOptions = (meta?.modules ?? []).map((m) => ({
    label: m,
    value: m,
  }))

  const form = useForm<PermissionForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      module: '',
      action: 'read',
      description: '',
      isSystem: false,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        module: '',
        action: 'read',
        description: '',
        isSystem: false,
      })
    }
  }, [open, form])

  const onSubmit = (values: PermissionForm) => {
    createPermission(values, {
      onSuccess: () => {
        toast.success(t('permissions.permissionCreatedSuccessfully'))
        onOpenChange(false)
      },
      onError: (error) => {
        if (error instanceof AxiosError && error.response?.status === 409) {
          toast.error(t('permissions.permissionAlreadyExistsForThisModule'))
        } else {
          toast.error(t('permissions.failedToCreatePermission'))
        }
      },
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset()
        onOpenChange(state)
      }}
    >
      <DialogContent className='sm:max-w-md'>
        <DialogHeader className='text-start'>
          <DialogTitle>{t('permissions.addNewPermission')}</DialogTitle>
          <DialogDescription>
            {t('permissions.createANewPermissionBySelecting')}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='permission-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='module'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('permissions.module')}</FormLabel>
                  {moduleOptions.length > 0 ? (
                    <SelectDropdown
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      placeholder={t('permissions.selectAModule')}
                      items={moduleOptions}
                    />
                  ) : (
                    <FormControl>
                      <Input
                        placeholder={t('permissions.eGUsers')}
                        {...field}
                      />
                    </FormControl>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='action'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('permissions.action')}</FormLabel>
                  <SelectDropdown
                    defaultValue={field.value}
                    onValueChange={field.onChange}
                    placeholder={t('permissions.selectAnAction')}
                    items={ACTION_OPTIONS.map(({ label, value }) => ({
                      label,
                      value,
                    }))}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='description'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('permissions.description')}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('permissions.optionalDescription')}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='isSystem'
              render={({ field }) => (
                <FormItem className='flex items-center justify-between'>
                  <FormLabel>{t('permissions.systemPermission')}</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter>
          <Button type='submit' form='permission-form' disabled={isPending}>
            {isPending
              ? t('permissions.creating')
              : t('permissions.createPermission')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
