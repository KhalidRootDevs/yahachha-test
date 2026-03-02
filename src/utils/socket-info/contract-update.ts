'use client'
import socket from '@/utils/socket-info/socket'
import { useEffect } from 'react'
import { pathRevalidate } from '../revalidateActions'

interface ContractUpdateInterface {
  refetch?: () => void
  pathUrl?: string
}

export function useSocketContractUpdate(dataInfo: ContractUpdateInterface) {
  useEffect(() => {
    const handleContractUpdate = (data: string) => {
      if (dataInfo.refetch) {
        dataInfo.refetch()
      }
      if (dataInfo.pathUrl) {
        ;(async () => {
          try {
            //  await tagRevalidate('tagRevalidate');
            await pathRevalidate(dataInfo.pathUrl || '')
          } catch (err) {
            console.error('Revalidation failed:', err)
          }
        })()
      }
    }
    // subscribe
    socket.on('contract_update', handleContractUpdate)

    // cleanup only the listener (not the connection)
    return () => {
      socket.off('contract_update', handleContractUpdate)
    }
  }, [dataInfo])

  return
}
