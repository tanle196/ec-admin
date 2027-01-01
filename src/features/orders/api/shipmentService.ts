import { type Client } from '@/api/main/client'
import { mainService } from '@/lib/api/client'
import { type Shipment, type ShipmentStatus } from '../data/schema'

/** The API's name for a delivery the shop makes itself. */
export const MANUAL_CARRIER = 'manual'

// Not in the generated SDK yet; replace with the adminShipmentsController*
// functions once `npm run gen:api` is run against the current API.
type Options<T> = T & { client?: Client }

const findForOrder = ({ client, orderId }: Options<{ orderId: string }>) =>
  client!.get<{ 200: Shipment[] }>({
    url: `/admin/orders/${orderId}/shipments`,
  })

const handOver = ({
  client,
  orderId,
  body,
}: Options<{
  orderId: string
  body: { carrier: string; trackingNumber?: string }
}>) =>
  client!.post<{ 201: Shipment }>({
    url: `/admin/orders/${orderId}/shipments`,
    body,
    headers: { 'Content-Type': 'application/json' },
  })

const recordEvent = ({
  client,
  shipmentId,
  status,
}: Options<{ shipmentId: string; status: ShipmentStatus }>) =>
  client!.post<{ 200: Shipment }>({
    url: `/admin/shipments/${shipmentId}/events`,
    body: { status },
    headers: { 'Content-Type': 'application/json' },
  })

export const shipmentService = {
  findForOrder: mainService.request(findForOrder),
  handOver: mainService.request(handOver),
  recordEvent: mainService.request(recordEvent),
}
