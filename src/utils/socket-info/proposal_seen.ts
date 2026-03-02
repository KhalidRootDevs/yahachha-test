import socket from './socket'
export function proposal_seen(proposalId: string) {
  try {
    socket.emit('proposal_seen', { proposalId })
  } catch (error: any) {}
}
