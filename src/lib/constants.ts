import { Position } from './types'

export const POSITIONS: { value: Position; label: string; short: string }[] = [
  { value: 'GK', label: 'Goalkeeper', short: 'GK' },
  { value: 'DEF', label: 'Defender', short: 'DEF' },
  { value: 'MID', label: 'Midfielder', short: 'MID' },
  { value: 'FWD', label: 'Forward', short: 'FWD' },
]

export const POSITION_ORDER: Position[] = ['GK', 'DEF', 'MID', 'FWD']

export const POSITION_COLORS: Record<Position, string> = {
  GK: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  DEF: 'bg-blue-100 text-blue-800 border-blue-300',
  MID: 'bg-green-100 text-green-800 border-green-300',
  FWD: 'bg-red-100 text-red-800 border-red-300',
}

export const SKILL_MIN = 1
export const SKILL_MAX = 10
export const MIN_TEAMS = 2
export const MAX_TEAMS = 6
