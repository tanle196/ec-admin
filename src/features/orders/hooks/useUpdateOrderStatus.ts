import { useMutation, useQueryClient } from '@tanstack/react-query'
import { orderService } from '../api/orderService'
import { shipmentService } from '../api/shipmentService'
import { type OrderStatus, type ShipmentStatus } from '../data/schema'
import { orderKeys } from '../queryKeys'

type UpdateStatusParams = {
  id: string
  from: OrderStatus
  status: OrderStatus
  /** Who delivers it; needed to move from `processing` to `shipped`. */
  shipment?: { carrier: string; trackingNumber?: string }
}

// The shipment steps that bring an order to a status. A parcel that failed
// delivery has to be on its way back before it can be back.
const SHIPMENT_STEPS: Partial<Record<OrderStatus, ShipmentStatus[]>> = {
  shipped: ['in_transit'],
  delivered: ['delivered'],
  delivery_failed: ['delivery_failed'],
  returned_to_sender: ['returning', 'returned'],
}

async function updateStatus({
  id,
  from,
  status,
  shipment,
}: UpdateStatusParams): Promise<unknown> {
  if (from === 'processing' && status === 'shipped' && shipment) {
    return shipmentService.handOver({ orderId: id, body: shipment })
  }
  const steps = SHIPMENT_STEPS[status]
  if (!steps) {
    return orderService.updateStatus({ path: { id }, body: { status } })
  }
  const shipments = await shipmentService.findForOrder({ orderId: id })
  const active = shipments.find(
    (s) => s.status !== 'delivered' && s.status !== 'returned'
  )
  if (!active) throw new Error('Order has no shipment on its way')
  for (const step of steps) {
    if (step === active.status) continue
    await shipmentService.recordEvent({ shipmentId: active.id, status: step })
  }
}

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateStatus,
    // Also after an error: the order may have changed since it was loaded
    onSettled: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  })
}
