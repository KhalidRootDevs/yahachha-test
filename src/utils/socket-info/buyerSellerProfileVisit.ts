import socket from './socket'
export function buyer_viewed_seller(sellerId: string) {
  try {
    socket.emit('buyer_viewed_seller', { sellerId })
  } catch (error: any) {}
}
