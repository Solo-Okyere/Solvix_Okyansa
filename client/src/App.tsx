import { useEffect } from 'react'
import { useChatStore } from './stores/chatStore'
import { useAuthStore } from './stores/authStore'
import { ChatSidebar } from './components/ChatSidebar'
import { ChatMain } from './components/ChatMain'
import { ModeSelector } from './components/ModeSelector'
import { AuthForm } from './components/AuthForm'

function App() {
  const { sessions, activeSessionId, isDarkMode, loadSessions } = useChatStore()
  const { user, isLoading, isGuest, initialize, signOut } = useAuthStore()

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (user) {
      loadSessions()
    }
  }, [user, loadSessions])

  useEffect(() => {
    if (sessions.length === 0 && (user || isGuest)) {
      useChatStore.getState().createSession()
    }
  }, [sessions.length, user, isGuest])

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  const handleSignOut = async () => {
    await signOut()
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!user && !isGuest) {
    return (
      <div className="flex h-screen items-center justify-center bg-white dark:bg-gray-900">
        <AuthForm />
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <ChatSidebar />
      <div className="flex-1 flex flex-col">
        <div className="flex justify-between items-center p-2 border-b border-gray-200 dark:border-gray-700">
          {isGuest && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Guest Mode - Data saved locally
            </span>
          )}
          <button
            onClick={handleSignOut}
            className="ml-auto px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          >
            {isGuest ? 'Exit Guest' : 'Sign Out'}
          </button>
        </div>
        <ModeSelector />
        {activeSessionId && <ChatMain />}
      </div>
    </div>
  )
}

export default App