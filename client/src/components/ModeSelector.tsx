import { AIMode, AIModeConfig } from '../types'
import { useChatStore } from '../stores/chatStore'

const modes: AIModeConfig[] = [
  {
    id: 'coding',
    name: 'Coding Assistant',
    description: 'Expert programming help with code explanation, debugging, and best practices',
    systemPrompt: 'You are an expert coding assistant.',
  },
  {
    id: 'tutor',
    name: 'Study Tutor',
    description: 'Educational explanations with step-by-step breakdowns and quizzes',
    systemPrompt: 'You are a patient, knowledgeable tutor.',
  },
  {
    id: 'creative',
    name: 'Creative Writing',
    description: 'Creative storytelling, poetry, and imaginative content generation',
    systemPrompt: 'You are a creative writing assistant.',
  },
]

export function ModeSelector() {
  const { currentMode, setMode } = useChatStore()

  return (
    <div className="p-3 border-b border-gray-200 dark:border-gray-700">
      <select
        value={currentMode}
        onChange={(e) => setMode(e.target.value as AIMode)}
        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
      >
        {modes.map((mode) => (
          <option key={mode.id} value={mode.id}>
            {mode.name}
          </option>
        ))}
      </select>
    </div>
  )
}