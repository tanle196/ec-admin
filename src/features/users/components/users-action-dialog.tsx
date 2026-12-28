'use client'

import { useEffect } from 'react'
import { z } from 'zod'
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
import { PasswordInput } from '@/components/password-input'
import { SelectDropdown } from '@/components/select-dropdown'
import { useRoles } from '@/features/roles/hooks'
import { type User } from '../data/schema'
import { useAssignUserRoles } from '../hooks'

const formSchema = z
  .object({
    firstName: z.string().min(1, t('users.firstNameIsRequired')),
    lastName: z.string().min(1, t('users.lastNameIsRequired')),
    username: z.string().min(1, t('users.usernameIsRequired')),
    phoneNumber: z.string().min(1, t('users.phoneNumberIsRequired')),
    email: z.email({
      error: (iss) =>
        iss.input === '' ? t('users.emailIsRequired') : undefined,
    }),
    password: z.string().transform((pwd) => pwd.trim()),
    roleId: z.string().min(1, t('users.roleIsRequired')),
    confirmPassword: z.string().transform((pwd) => pwd.trim()),
    isEdit: z.boolean(),
  })
  .refine(
    (data) => {
      if (data.isEdit && !data.password) return true
      return data.password.length > 0
    },
    {
      message: t('users.passwordIsRequired'),
      path: ['password'],
    }
  )
  .refine(
    ({ isEdit, password }) => {
      if (isEdit && !password) return true
      return password.length >= 8
    },
    {
      message: t('users.passwordMustBeAtLeast8'),
      path: ['password'],
    }
  )
  .refine(
    ({ isEdit, password }) => {
      if (isEdit && !password) return true
      return /[a-z]/.test(password)
    },
    {
      message: t('users.passwordMustContainAtLeastOne'),
      path: ['password'],
    }
  )
  .refine(
    ({ isEdit, password }) => {
      if (isEdit && !password) return true
      return /\d/.test(password)
    },
    {
      message: t('users.passwordMustContainAtLeastOne2'),
      path: ['password'],
    }
  )
  .refine(
    ({ isEdit, password, confirmPassword }) => {
      if (isEdit && !password) return true
      return password === confirmPassword
    },
    {
      message: t('users.passwordsDonTMatch'),
      path: ['confirmPassword'],
    }
  )

type UserForm = z.infer<typeof formSchema>

type UserActionDialogProps = {
  currentRow?: User
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UsersActionDialog({
  currentRow,
  open,
  onOpenChange,
}: UserActionDialogProps) {
  const isEdit = !!currentRow
  const { data } = useRoles()
  const { mutate: assignRoles, isPending: isAssigning } = useAssignUserRoles()

  const roleOptions = (data?.data ?? []).map((r) => ({
    label: r.name,
    value: r.id,
  }))

  const currentRoleId = currentRow?.roles[0]?.id ?? ''

  const form = useForm<UserForm>({
    resolver: zodResolver(formSchema),
    defaultValues: isEdit
      ? {
          firstName: currentRow?.fullName?.split(' ')[0] ?? '',
          lastName: currentRow?.fullName?.split(' ').slice(1).join(' ') ?? '',
          username: currentRow?.email ?? '',
          email: currentRow?.email ?? '',
          phoneNumber: '',
          password: '',
          confirmPassword: '',
          roleId: currentRoleId,
          isEdit,
        }
      : {
          firstName: '',
          lastName: '',
          username: '',
          email: '',
          roleId: '',
          phoneNumber: '',
          password: '',
          confirmPassword: '',
          isEdit,
        },
  })

  useEffect(() => {
    if (open) {
      form.reset(
        isEdit
          ? {
              firstName: currentRow?.fullName?.split(' ')[0] ?? '',
              lastName:
                currentRow?.fullName?.split(' ').slice(1).join(' ') ?? '',
              username: currentRow?.email ?? '',
              email: currentRow?.email ?? '',
              phoneNumber: '',
              password: '',
              confirmPassword: '',
              roleId: currentRow?.roles[0]?.id ?? '',
              isEdit,
            }
          : {
              firstName: '',
              lastName: '',
              username: '',
              email: '',
              roleId: '',
              phoneNumber: '',
              password: '',
              confirmPassword: '',
              isEdit,
            }
      )
    }
  }, [open, currentRow, isEdit, form])

  const onSubmit = (values: UserForm) => {
    if (isEdit && currentRow) {
      assignRoles(
        { id: currentRow.id, roleIds: [values.roleId] },
        {
          onSuccess: () => {
            toast.success(t('users.userRolesUpdatedSuccessfully'))
            onOpenChange(false)
          },
          onError: () => toast.error(t('users.failedToUpdateUserRoles')),
        }
      )
    } else {
      // Create flow: placeholder until a create user API is available
      toast.info(t('users.userCreationViaApiNotYet'))
    }
  }

  const isPasswordTouched = !!form.formState.dirtyFields.password

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        form.reset()
        onOpenChange(state)
      }}
    >
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader className='text-start'>
          <DialogTitle>
            {isEdit ? t('users.editUser') : t('users.addNewUser')}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? t('users.updateTheUserHere')
              : t('users.createNewUserHere')}{' '}
            {t('users.clickSaveWhenYouReDone')}
          </DialogDescription>
        </DialogHeader>
        <div className='h-105 w-[calc(100%+0.75rem)] overflow-y-auto py-1 pe-3'>
          <Form {...form}>
            <form
              id='user-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-4 px-0.5'
            >
              <FormField
                control={form.control}
                name='firstName'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('users.firstName')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t('users.john')}
                        className='col-span-4'
                        autoComplete='off'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='lastName'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('users.lastName')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t('users.doe')}
                        className='col-span-4'
                        autoComplete='off'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='username'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('users.username')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='john_doe'
                        className='col-span-4'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('users.email')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='john.doe@gmail.com'
                        className='col-span-4'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='phoneNumber'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('users.phoneNumber')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='+123456789'
                        className='col-span-4'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='roleId'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('users.role')}
                    </FormLabel>
                    <SelectDropdown
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      placeholder={t('users.selectARole')}
                      className='col-span-4'
                      items={roleOptions}
                    />
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='password'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('users.password')}
                    </FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder={t('users.eGS3cur3pSsw0rd')}
                        className='col-span-4'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='confirmPassword'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('users.confirmPassword')}
                    </FormLabel>
                    <FormControl>
                      <PasswordInput
                        disabled={!isPasswordTouched}
                        placeholder={t('users.eGS3cur3pSsw0rd')}
                        className='col-span-4'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </div>
        <DialogFooter>
          <Button type='submit' form='user-form' disabled={isAssigning}>
            {isAssigning ? t('users.saving') : t('users.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
