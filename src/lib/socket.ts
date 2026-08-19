import { io, type Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getRealtimeSocket() {
  if (!socket) {
    socket = io(`${import.meta.env.VITE_WS_URL ?? 'http://localhost:3001'}/realtime`, {
      withCredentials: true,
      transports: ['websocket'],
    })
  }
  return socket
}
