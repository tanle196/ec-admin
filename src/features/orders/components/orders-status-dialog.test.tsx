import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { type OrderStatus } from '../data/schema'
import { OrdersStatusDialog } from './orders-status-dialog'

const api = vi.hoisted(() => ({
  updateStatus: vi.fn(),
  handOver: vi.fn(),
  findForOrder: vi.fn(),
  recordEvent: vi.fn(),
}))

vi.mock('../api/orderService', () => ({
  orderService: { updateStatus: api.updateStatus },
}))
vi.mock('../api/shipmentService', () => ({
  MANUAL_CARRIER: 'manual',
  shipmentService: api,
}))

const onOpenChange = vi.fn()

const renderDialog = (status: OrderStatus) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <OrdersStatusDialog
        open
        onOpenChange={onOpenChange}
        currentRow={{
          id: 'order-1',
          user_id: 'user-1',
          orderNumber: 'ORD-1',
          status,
          total: 100000,
          createdAt: new Date('2026-01-01'),
        }}
      />
    </QueryClientProvider>
  )

describe('OrdersStatusDialog', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    Object.values(api).forEach((fn) => fn.mockResolvedValue({}))
  })

  it('offers only the next steps of the order', async () => {
    const { getByRole } = await renderDialog('pending')
    await userEvent.click(getByRole('combobox'))

    const options = getByRole('option').elements()
    expect(options.map((o) => o.textContent)).toEqual([
      'Confirmed',
      'Cancelled',
    ])
  })

  it('confirms an order', async () => {
    const { getByRole } = await renderDialog('pending')
    await userEvent.click(getByRole('button', { name: 'Save changes' }))

    await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(api.updateStatus).toHaveBeenCalledWith({
      path: { id: 'order-1' },
      body: { status: 'confirmed' },
    })
  })

  it('needs a tracking number to hand the parcel to a carrier', async () => {
    const { getByRole, getByLabelText, getByText } =
      await renderDialog('processing')
    await userEvent.click(getByRole('button', { name: 'Save changes' }))
    await expect
      .element(getByText('Enter the tracking number.'))
      .toBeInTheDocument()
    expect(api.handOver).not.toHaveBeenCalled()

    await userEvent.fill(getByLabelText('Tracking number'), 'GHN123')
    await userEvent.click(getByRole('button', { name: 'Save changes' }))

    await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(api.handOver).toHaveBeenCalledWith({
      orderId: 'order-1',
      body: { carrier: 'GHN', trackingNumber: 'GHN123' },
    })
  })

  it('needs no tracking number when the shop delivers', async () => {
    const { getByRole, getByLabelText } = await renderDialog('processing')
    await userEvent.clear(getByLabelText('Carrier'))
    await userEvent.click(getByRole('button', { name: 'Save changes' }))

    await vi.waitFor(() => expect(api.handOver).toHaveBeenCalled())
    expect(api.handOver).toHaveBeenCalledWith({
      orderId: 'order-1',
      body: { carrier: 'manual' },
    })
  })

  it('records that a failed parcel went back and arrived', async () => {
    api.findForOrder.mockResolvedValue([
      { id: 'shipment-1', status: 'delivery_failed', carrier: 'GHN' },
    ])
    const { getByRole } = await renderDialog('delivery_failed')
    await userEvent.click(getByRole('combobox'))
    await userEvent.click(getByRole('option', { name: 'Returned to Shop' }))
    await userEvent.click(getByRole('button', { name: 'Save changes' }))

    await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(api.recordEvent.mock.calls).toEqual([
      [{ shipmentId: 'shipment-1', status: 'returning' }],
      [{ shipmentId: 'shipment-1', status: 'returned' }],
    ])
  })
})
