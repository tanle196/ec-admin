'use client'

import { useEffect } from 'react'
import { z } from 'zod'
import { useForm, useWatch } from 'react-hook-form'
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
import { type Discount } from '../data/schema'
import { useCreateDiscount, useUpdateDiscount } from '../hooks'

const formSchema = z.object({
  code: z.string().min(1, t('discounts.discountCodeIsRequired')).toUpperCase(),
  type: z.enum(['percent', 'fixed']),
  value: z.coerce.number<number>().min(0, t('discounts.valueMustBePositive')),
  minOrderValue: z.coerce.number<number>().min(0).optional(),
  usageLimit: z.coerce.number<number>().int().min(1).optional(),
  isActive: z.boolean().optional(),
  startsAt: z.string().optional(),
  expiresAt: z.string().optional(),
})

type DiscountForm = z.infer<typeof formSchema>

type DiscountsActionDialogProps = {
  currentRow?: Discount
  open: boolean
  onOpenChange: (open: boolean) => void
}

const toDatetimeLocal = (v: unknown): string => {
  if (!v) return ''
  const d = v instanceof Date ? v : null
  if (!d || isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 16)
}

const toNumber = (v: unknown): number | undefined => {
  if (typeof v === 'number') return v
  return undefined
}

export function DiscountsActionDialog({
  currentRow,
  open,
  onOpenChange,
}: DiscountsActionDialogProps) {
  const isEdit = !!currentRow
  const { mutate: createDiscount, isPending: isCreating } = useCreateDiscount()
  const { mutate: updateDiscount, isPending: isUpdating } = useUpdateDiscount()
  const isPending = isCreating || isUpdating

  const defaultValues = (): DiscountForm => ({
    code: currentRow?.code ?? '',
    type: currentRow?.type ?? 'percent',
    value: currentRow?.value ?? 0,
    minOrderValue: toNumber(currentRow?.minOrderValue),
    usageLimit: toNumber(currentRow?.usageLimit),
    isActive: currentRow?.isActive ?? true,
    startsAt: toDatetimeLocal(currentRow?.startsAt),
    expiresAt: toDatetimeLocal(currentRow?.expiresAt),
  })

  const form = useForm<DiscountForm>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues(),
  })
  const discountType = useWatch({ control: form.control, name: 'type' })

  useEffect(() => {
    if (open) form.reset(defaultValues())
  }, [open, currentRow]) // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = (values: DiscountForm) => {
    const body = {
      code: values.code,
      type: values.type,
      value: values.value,
      ...(values.minOrderValue != null && {
        minOrderValue: values.minOrderValue,
      }),
      ...(values.usageLimit != null && { usageLimit: values.usageLimit }),
      isActive: values.isActive,
      ...(values.startsAt && { startsAt: new Date(values.startsAt) }),
      ...(values.expiresAt && { expiresAt: new Date(values.expiresAt) }),
    }

    if (isEdit) {
      updateDiscount(
        { id: currentRow.id, body },
        {
          onSuccess: () => {
            toast.success(t('discounts.discountUpdatedSuccessfully'))
            onOpenChange(false)
          },
          onError: () => toast.error(t('discounts.failedToUpdateDiscount')),
        }
      )
    } else {
      createDiscount(body, {
        onSuccess: () => {
          toast.success(t('discounts.discountCreatedSuccessfully'))
          onOpenChange(false)
        },
        onError: () => toast.error(t('discounts.failedToCreateDiscount')),
      })
    }
  }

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
            {isEdit
              ? t('discounts.editDiscount')
              : t('discounts.addNewDiscount')}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? t('discounts.updateTheDiscountHere')
              : t('discounts.createANewDiscountCodeHere')}{' '}
            {t('discounts.clickSaveWhenYouReDone')}
          </DialogDescription>
        </DialogHeader>
        <div className='max-h-[60vh] w-[calc(100%+0.75rem)] overflow-y-auto py-1 pe-3'>
          <Form {...form}>
            <form
              id='discount-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-4 px-0.5'
            >
              <FormField
                control={form.control}
                name='code'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('discounts.code')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder='SUMMER20'
                        className='col-span-4 font-mono uppercase'
                        autoComplete='off'
                        {...field}
                        onChange={(e) =>
                          field.onChange(e.target.value.toUpperCase())
                        }
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='type'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('discounts.type')}
                    </FormLabel>
                    <SelectDropdown
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      placeholder={t('discounts.selectType')}
                      className='col-span-4'
                      items={[
                        { label: t('discounts.percent'), value: 'percent' },
                        { label: t('discounts.fixedVnd'), value: 'fixed' },
                      ]}
                    />
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='value'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('discounts.value')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        min={0}
                        placeholder={
                          discountType === 'percent'
                            ? '0–100'
                            : t('discounts.amountInVnd')
                        }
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
                name='minOrderValue'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('discounts.minOrder')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        min={0}
                        placeholder={t('discounts.minimumOrderValueVnd')}
                        className='col-span-4'
                        value={field.value ?? ''}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === '' ? undefined : e.target.value
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='usageLimit'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('discounts.usageLimit')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        min={1}
                        placeholder={t('discounts.unlimitedIfEmpty')}
                        className='col-span-4'
                        value={field.value ?? ''}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === '' ? undefined : e.target.value
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='startsAt'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('discounts.startsAt')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='datetime-local'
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
                name='expiresAt'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('discounts.expiresAt')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='datetime-local'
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
                name='isActive'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {t('discounts.active')}
                    </FormLabel>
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
        </div>
        <DialogFooter>
          <Button type='submit' form='discount-form' disabled={isPending}>
            {isPending ? t('discounts.saving') : t('discounts.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
