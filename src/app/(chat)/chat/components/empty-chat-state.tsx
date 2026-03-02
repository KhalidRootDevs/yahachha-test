import { MessageSquare } from 'lucide-react'

export default function EmptyChatState({
  title = 'Welcome to the Chat!',
  description = 'Select a conversation to view, or start a new one to begin chatting.',
  footer = 'Your conversations are private and secure.'
}: {
  title?: string
  description?: string
  footer?: string
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-6 text-center">
      <div className="bg-primary/10 animate-bounce rounded-full p-4">
        <MessageSquare className="text-primary h-10 w-10" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-gray-800">{title}</h3>
      <p className="mt-2 text-sm text-gray-500">{description}</p>
      <p className="mt-4 text-xs text-gray-400">{footer}</p>
    </div>
  )
}
