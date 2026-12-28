'use client'

import { useEffect } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { t as i18nT } from 'i18next'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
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
import { Textarea } from '@/components/ui/textarea'
import { SelectDropdown } from '@/components/select-dropdown'
import { useCategories } from '@/features/categories/hooks'
import { useTags } from '@/features/tags/hooks'
import { type Product } from '../data/schema'
import { useCreateProduct, useUpdateProduct } from '../hooks'

const statusOptions = [
  { label: i18nT('products.draft'), value: 'draft' },
  { label: i18nT('products.published'), value: 'published' },
  { label: i18nT('products.archived'), value: 'archived' },
]

const formSchema = z.object({
  name: z.string().min(1, i18nT('products.productNameIsRequired')),
  slug: z.string().optional(),
  category_id: z.string().min(1, i18nT('products.categoryIsRequired')),
  description: z.string().optional(),
  basePrice: z.coerce
    .number<number>()
    .min(0, i18nT('products.priceMustBeANonNegative')),
  sku: z.string().min(1, i18nT('products.skuIsRequired')),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  isFeatured: z.boolean().optional(),
  tagIds: z.array(z.string()).optional(),
})

type ProductForm = z.infer<typeof formSchema>

type ProductsActionDialogProps = {
  currentRow?: Product
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ProductsActionDialog({
  currentRow,
  open,
  onOpenChange,
}: ProductsActionDialogProps) {
  const isEdit = !!currentRow
  const { mutate: createProduct, isPending: isCreating } = useCreateProduct()
  const { mutate: updateProduct, isPending: isUpdating } = useUpdateProduct()
  const isPending = isCreating || isUpdating

  const { data: categoriesData } = useCategories()
  const categoryOptions = (categoriesData?.data ?? []).map((c) => ({
    label: c.name,
    value: c.id,
  }))

  const { data: tagsData } = useTags()
  const allTags = tagsData ?? []

  const form = useForm<ProductForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: currentRow?.name ?? '',
      slug: currentRow?.slug ?? '',
      category_id: currentRow?.category_id ?? '',
      description: '',
      basePrice: currentRow?.basePrice ?? 0,
      sku: currentRow?.sku ?? '',
      status: currentRow?.status ?? 'draft',
      isFeatured: currentRow?.isFeatured ?? false,
      tagIds: currentRow?.tags?.map((t) => t.id) ?? [],
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: currentRow?.name ?? '',
        slug: currentRow?.slug ?? '',
        category_id: currentRow?.category_id ?? '',
        description: '',
        basePrice: currentRow?.basePrice ?? 0,
        sku: currentRow?.sku ?? '',
        status: currentRow?.status ?? 'draft',
        isFeatured: currentRow?.isFeatured ?? false,
        tagIds: currentRow?.tags?.map((t) => t.id) ?? [],
      })
    }
  }, [open, currentRow, form])

  const onSubmit = (values: ProductForm) => {
    const body = {
      name: values.name,
      category_id: values.category_id,
      basePrice: values.basePrice,
      sku: values.sku,
      ...(values.slug && { slug: values.slug }),
      ...(values.description && { description: values.description }),
      status: values.status,
      isFeatured: values.isFeatured,
      tagIds: values.tagIds ?? [],
    }

    if (isEdit) {
      updateProduct(
        { id: currentRow.id, body },
        {
          onSuccess: () => {
            toast.success(i18nT('products.productUpdatedSuccessfully'))
            onOpenChange(false)
          },
          onError: () => toast.error(i18nT('products.failedToUpdateProduct')),
        }
      )
    } else {
      createProduct(body, {
        onSuccess: () => {
          toast.success(i18nT('products.productCreatedSuccessfully'))
          onOpenChange(false)
        },
        onError: () => toast.error(i18nT('products.failedToCreateProduct')),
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
              ? i18nT('products.editProduct')
              : i18nT('products.addNewProduct')}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? i18nT('products.updateTheProductHere')
              : i18nT('products.createNewProductHere')}
            {' '}
            {i18nT('products.clickSaveWhenYouReDone')}
          </DialogDescription>
        </DialogHeader>
        <div className='max-h-[60vh] w-[calc(100%+0.75rem)] overflow-y-auto py-1 pe-3'>
          <Form {...form}>
            <form
              id='product-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-4 px-0.5'
            >
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {i18nT('products.name')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={i18nT('products.iphone15Pro')}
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
                name='sku'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>SKU</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={i18nT('products.iph15Pro')}
                        className='col-span-4 font-mono text-sm'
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
                name='slug'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {i18nT('products.slug')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={i18nT('products.iphone15ProAutoGenerated')}
                        className='col-span-4 font-mono text-sm'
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
                name='category_id'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {i18nT('products.category')}
                    </FormLabel>
                    <SelectDropdown
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      placeholder={i18nT('products.selectCategory')}
                      className='col-span-4'
                      items={categoryOptions}
                    />
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='basePrice'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {i18nT('products.basePrice')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        min={0}
                        step='0.01'
                        placeholder='0'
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
                name='status'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {i18nT('products.status')}
                    </FormLabel>
                    <SelectDropdown
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                      placeholder={i18nT('products.selectStatus')}
                      className='col-span-4'
                      items={statusOptions}
                    />
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='description'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-start space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 pt-2 text-end'>
                      {i18nT('products.description')}
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={i18nT('products.optionalDescription')}
                        className='col-span-4 resize-none'
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='col-span-4 col-start-3' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='tagIds'
                render={({ field }) => {
                  const selectedIds: string[] = field.value ?? []
                  const toggle = (id: string) => {
                    field.onChange(
                      selectedIds.includes(id)
                        ? selectedIds.filter((x) => x !== id)
                        : [...selectedIds, id]
                    )
                  }
                  return (
                    <FormItem className='grid grid-cols-6 items-start space-y-0 gap-x-4 gap-y-1'>
                      <FormLabel className='col-span-2 pt-1.5 text-end'>
                        {i18nT('products.tags')}
                      </FormLabel>
                      <div className='col-span-4 flex flex-wrap gap-1.5'>
                        {allTags.length === 0 && (
                          <span className='text-xs text-muted-foreground'>
                            {i18nT('products.noTagsAvailable')}
                          </span>
                        )}
                        {allTags.map((tag) => {
                          const selected = selectedIds.includes(tag.id)
                          return (
                            <Badge
                              key={tag.id}
                              variant={selected ? 'default' : 'outline'}
                              className='cursor-pointer gap-1 select-none'
                              onClick={() => toggle(tag.id)}
                            >
                              {tag.name}
                              {selected && <X size={10} />}
                            </Badge>
                          )
                        })}
                      </div>
                      <FormMessage className='col-span-4 col-start-3' />
                    </FormItem>
                  )
                }}
              />
              <FormField
                control={form.control}
                name='isFeatured'
                render={({ field }) => (
                  <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                    <FormLabel className='col-span-2 text-end'>
                      {i18nT('products.featured')}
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
          <Button type='submit' form='product-form' disabled={isPending}>
            {isPending
              ? i18nT('products.saving')
              : i18nT('products.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
