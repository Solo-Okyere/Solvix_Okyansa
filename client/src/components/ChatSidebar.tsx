import { useChatStore } from '../stores/chatStore'

export function ChatSidebar() {
  const { sessions, activeSessionId, setActiveSession, createSession, deleteSession } = useChatStore()

  return (
    <div className="w-64 border-r border-gray-200 dark:border-gray-700 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={createSession}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          New Chat
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {sessions.map((session) => (
          <div
            key={session.id}
            className={`p-3 cursor-pointer border-b border-gray-100 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 ${
              session.id === activeSessionId ? 'bg-blue-50 dark:bg-blue-900/20' : ''
            }`}
          >
            <div
              className="flex-1 min-w-0"
              onClick={() => setActiveSession(session.id)}
            >
              <p className="text-sm font-medium truncate">{session.title}</p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation()
                deleteSession(session.id)
              }}
              className="ml-2 text-gray-400 hover:text-red-500"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}