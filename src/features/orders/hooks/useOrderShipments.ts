import { useQuery } from '@tanstack/react-query'
import { shipmentService } from '../api/shipmentService'
import { orderKeys } from '../queryKeys'

export const useOrderShipments = (orderId: string | null) => {
  return useQuery({
    queryKey: orderKeys.shipments(orderId ?? ''),
    queryFn: () => shipmentService.findForOrder({ orderId: orderId! }),
    enabled: !!orderId,
  })
}
