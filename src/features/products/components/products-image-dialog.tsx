'use client'

import { useRef, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { t } from 'i18next'
import { ImageIcon, Pencil, Trash2, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { type Product } from '../data/schema'
import {
  useProduct,
  useAddProductImage,
  useUploadProductImage,
  useRemoveProductImage,
} from '../hooks'

const urlSchema = z.object({
  url: z
    .string()
    .url(t('products.mustBeAValidUrl'))
    .min(1, t('products.imageUrlIsRequired')),
  alt: z.string().optional(),
})

const uploadSchema = z.object({
  alt: z.string().optional(),
})

type UrlForm = z.infer<typeof urlSchema>
type UploadForm = z.infer<typeof uploadSchema>

type ProductsImageDialogProps = {
  currentRow: Product
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ProductsImageDialog({
  currentRow,
  open,
  onOpenChange,
}: ProductsImageDialogProps) {
  const { data: product, isLoading } = useProduct(currentRow.id)
  const { mutate: addImage, isPending: isAdding } = useAddProductImage()
  const { mutate: uploadImage, isPending: isUploading } =
    useUploadProductImage()
  const { mutate: removeImage, isPending: isRemoving } = useRemoveProductImage()
  const [showForm, setShowForm] = useState(false)

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const urlForm = useForm<UrlForm>({
    resolver: zodResolver(urlSchema),
    defaultValues: { url: '', alt: '' },
  })

  const uploadForm = useForm<UploadForm>({
    resolver: zodResolver(uploadSchema),
    defaultValues: { alt: '' },
  })

  // The base product only ever has a single image; variant-specific images are
  // managed separately in the variants dialog.
  const currentImage =
    (product?.images ?? []).find((img) => !img.variant_id) ?? null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleClearFile = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const replacePreviousImage = () => {
    if (currentImage) {
      removeImage({ id: currentRow.id, imageId: currentImage.id })
    }
  }

  const onSubmitUrl = (values: UrlForm) => {
    addImage(
      {
        id: currentRow.id,
        body: {
          url: values.url,
          ...(values.alt && { alt: values.alt }),
          isPrimary: true,
        },
      },
      {
        onSuccess: () => {
          toast.success(t('products.imageAddedSuccessfully'))
          replacePreviousImage()
          urlForm.reset({ url: '', alt: '' })
          setShowForm(false)
        },
        onError: () => toast.error(t('products.failedToAddImage')),
      }
    )
  }

  const onSubmitUpload = (values: UploadForm) => {
    if (!imageFile) {
      toast.error(t('products.pleaseSelectAFile'))
      return
    }
    uploadImage(
      {
        id: currentRow.id,
        file: imageFile,
        ...(values.alt && { alt: values.alt }),
        isPrimary: true,
      },
      {
        onSuccess: () => {
          toast.success(t('products.imageUploadedSuccessfully'))
          replacePreviousImage()
          uploadForm.reset({ alt: '' })
          handleClearFile()
          setShowForm(false)
        },
        onError: () => toast.error(t('products.failedToUploadImage')),
      }
    )
  }

  const handleRemove = () => {
    if (!currentImage) return
    removeImage(
      { id: currentRow.id, imageId: currentImage.id },
      {
        onSuccess: () => toast.success(t('products.imageRemoved')),
        onError: () => toast.error(t('products.failedToRemoveImage')),
      }
    )
  }

  const isBusy = isAdding || isUploading || isRemoving

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        if (!state) setShowForm(false)
        onOpenChange(state)
      }}
    >
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader className='text-start'>
          <DialogTitle>{t('products.manageImage')}</DialogTitle>
          <DialogDescription>
            {t('products.theBaseProductHasASingle', { name: currentRow.name })}
          </DialogDescription>
        </DialogHeader>

        <div className='max-h-[60vh] w-[calc(100%+0.75rem)] space-y-4 overflow-y-auto py-1 pe-3'>
          {isLoading && (
            <p className='text-sm text-muted-foreground'>
              {t('products.loadingImage')}
            </p>
          )}

          {!isLoading && currentImage && !showForm && (
            <div className='flex items-center gap-3 rounded-md border p-2'>
              <img
                src={currentImage.url}
                alt={
                  typeof currentImage.alt === 'string' ? currentImage.alt : ''
                }
                className='h-16 w-16 shrink-0 rounded bg-muted object-cover'
                onError={(e) => {
                  ;(e.currentTarget as HTMLImageElement).style.display = 'none'
                }}
              />
              <p className='min-w-0 flex-1 truncate text-sm'>
                {currentImage.url}
              </p>
              <Button
                variant='ghost'
                size='icon'
                className='h-8 w-8 shrink-0'
                disabled={isBusy}
                onClick={() => setShowForm(true)}
              >
                <Pencil size={16} />
              </Button>
              <Button
                variant='ghost'
                size='icon'
                className='h-8 w-8 shrink-0 text-destructive hover:text-destructive'
                disabled={isBusy}
                onClick={handleRemove}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          )}

          {!isLoading && (!currentImage || showForm) && (
            <div>
              <p className='mb-3 text-sm font-medium'>
                {currentImage
                  ? t('products.replaceImage')
                  : t('products.addImage')}
              </p>
              <Tabs defaultValue='upload'>
                <TabsList className='mb-3'>
                  <TabsTrigger value='upload'>
                    <UploadCloud size={14} className='mr-1.5' />
                    {t('products.uploadFile')}
                  </TabsTrigger>
                  <TabsTrigger value='url'>
                    <ImageIcon size={14} className='mr-1.5' />
                    {t('products.enterUrl')}
                  </TabsTrigger>
                </TabsList>

                {/* Upload file tab */}
                <TabsContent value='upload'>
                  <Form {...uploadForm}>
                    <form
                      onSubmit={(e) =>
                        uploadForm.handleSubmit(onSubmitUpload)(e)
                      }
                      className='space-y-3'
                    >
                      <div className='grid grid-cols-6 items-start gap-x-4 gap-y-1'>
                        <span className='col-span-2 pt-2 text-end text-sm font-medium'>
                          {t('products.file')}
                        </span>
                        <div className='col-span-4 space-y-2'>
                          {imagePreview ? (
                            <div className='relative w-fit'>
                              <img
                                src={imagePreview}
                                alt={t('products.preview')}
                                className='h-20 w-20 rounded-md border bg-muted object-cover'
                              />
                              <Button
                                type='button'
                                variant='destructive'
                                size='icon'
                                className='absolute -top-2 -right-2 h-6 w-6 rounded-full'
                                onClick={handleClearFile}
                              >
                                <Trash2 size={12} />
                              </Button>
                            </div>
                          ) : (
                            <div className='flex h-20 w-20 items-center justify-center rounded-md border border-dashed bg-muted text-muted-foreground'>
                              <ImageIcon size={24} />
                            </div>
                          )}
                          <input
                            ref={fileInputRef}
                            type='file'
                            accept='image/*'
                            className='hidden'
                            onChange={handleFileChange}
                          />
                          <Button
                            type='button'
                            variant='outline'
                            size='sm'
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <UploadCloud size={14} className='mr-1.5' />
                            {imageFile
                              ? t('products.changeFile')
                              : t('products.chooseFile')}
                          </Button>
                          {imageFile && (
                            <p className='max-w-40 truncate text-xs text-muted-foreground'>
                              {imageFile.name}
                            </p>
                          )}
                        </div>
                      </div>

                      <FormField
                        control={uploadForm.control}
                        name='alt'
                        render={({ field }) => (
                          <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                            <FormLabel className='col-span-2 text-end'>
                              {t('products.altText')}
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder={t('products.imageDescription')}
                                className='col-span-4'
                                autoComplete='off'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage className='col-span-4 col-start-3' />
                          </FormItem>
                        )}
                      />

                      <div className='flex justify-end gap-2 pt-1'>
                        {currentImage && (
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            disabled={isBusy}
                            onClick={() => {
                              handleClearFile()
                              setShowForm(false)
                            }}
                          >
                            {t('products.cancel')}
                          </Button>
                        )}
                        <Button
                          type='submit'
                          size='sm'
                          disabled={isUploading || !imageFile}
                        >
                          <UploadCloud size={16} className='mr-1' />
                          {isUploading
                            ? t('products.uploading')
                            : t('products.uploadImage')}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </TabsContent>

                {/* URL tab */}
                <TabsContent value='url'>
                  <Form {...urlForm}>
                    <form
                      onSubmit={urlForm.handleSubmit(onSubmitUrl)}
                      className='space-y-3'
                    >
                      <FormField
                        control={urlForm.control}
                        name='url'
                        render={({ field }) => (
                          <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                            <FormLabel className='col-span-2 text-end'>
                              URL
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder='https://example.com/image.jpg'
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
                        control={urlForm.control}
                        name='alt'
                        render={({ field }) => (
                          <FormItem className='grid grid-cols-6 items-center space-y-0 gap-x-4 gap-y-1'>
                            <FormLabel className='col-span-2 text-end'>
                              {t('products.altText')}
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder={t('products.imageDescription')}
                                className='col-span-4'
                                autoComplete='off'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage className='col-span-4 col-start-3' />
                          </FormItem>
                        )}
                      />
                      <div className='flex justify-end gap-2 pt-1'>
                        {currentImage && (
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            disabled={isBusy}
                            onClick={() => setShowForm(false)}
                          >
                            {t('products.cancel')}
                          </Button>
                        )}
                        <Button type='submit' size='sm' disabled={isAdding}>
                          <ImageIcon size={16} className='mr-1' />
                          {isAdding
                            ? t('products.adding')
                            : t('products.addImage')}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
