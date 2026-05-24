import type { AIMode } from '../../types'
import type { ModeConfig } from './coding'
import { codingMode } from './coding'
import { tutorMode } from './tutor'
import { creativeMode } from './creative'

const modeMap: Record<AIMode, ModeConfig> = {
  coding: codingMode,
  tutor: tutorMode,
  creative: creativeMode,
}

export const getModeConfig = (mode: AIMode | string): ModeConfig => {
  return modeMap[mode as AIMode] || codingMode
}

export const getAllModes = (): ModeConfig[] => {
  return [codingMode, tutorMode, creativeMode]
}

export type { ModeConfig }
export { codingMode, tutorMode, creativeMode }