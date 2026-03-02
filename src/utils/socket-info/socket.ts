import { io } from 'socket.io-client'

const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL!, {
  path: '/v2',
  withCredentials: true,
  autoConnect: false,
  transports: ['websocket', 'polling']
})

export default socket
