export interface PomodoroConfig {
  workDuration: number // em minutos
  shortBreakDuration: number
  longBreakDuration: number
  sessionsBeforeLongBreak: number
  autoStart: boolean
  soundEnabled: boolean
}

export const DEFAULT_POMODORO_CONFIG: PomodoroConfig = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
  autoStart: false,
  soundEnabled: true
}

export const ADHD_ADAPTATIONS = {
  SHORT_SESSIONS: { workDuration: 15, shortBreakDuration: 5 },
  MICRO_SESSIONS: { workDuration: 5, shortBreakDuration: 2 },
  EXTENDED_SESSIONS: { workDuration: 45, shortBreakDuration: 10 },
  FLEXIBLE_BREAKS: { workDuration: 25, shortBreakDuration: 10 }
}

export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function calculateNextSessionType(
  completedSessions: number,
  sessionsBeforeLongBreak: number = 4
): 'work' | 'short_break' | 'long_break' {
  if (completedSessions % (sessionsBeforeLongBreak * 2) === sessionsBeforeLongBreak * 2 - 1) {
    return 'long_break'
  }
  return completedSessions % 2 === 0 ? 'work' : 'short_break'
}

export function getSessionDuration(
  sessionType: 'work' | 'short_break' | 'long_break',
  config: PomodoroConfig
): number {
  switch (sessionType) {
    case 'work':
      return config.workDuration * 60
    case 'short_break':
      return config.shortBreakDuration * 60
    case 'long_break':
      return config.longBreakDuration * 60
    default:
      return config.workDuration * 60
  }
}

export function getSessionLabel(sessionType: 'work' | 'short_break' | 'long_break'): string {
  switch (sessionType) {
    case 'work':
      return 'Foco'
    case 'short_break':
      return 'Pausa Curta'
    case 'long_break':
      return 'Pausa Longa'
    default:
      return 'Sessão'
  }
}

export function getMotivationalMessage(sessionType: 'work' | 'short_break' | 'long_break'): string {
  const workMessages = [
    "Hora de focar! Você consegue! 🎯",
    "Sua mente está afiada, vamos lá! 🧠",
    "Pequenos passos levam a grandes conquistas! 👣",
    "Este é o seu momento de brilhar! ✨",
    "Concentre-se no que importa agora! 🎪"
  ]

  const breakMessages = [
    "Hora de recarregar as energias! ⚡",
    "Você merece esta pausa! 🌿",
    "Respire fundo e relaxe! 🌬️",
    "Parabéns pelo foco! Continue assim! 🎉",
    "Aproveite este momento para si! 💆‍♀️"
  ]

  const messages = sessionType === 'work' ? workMessages : breakMessages
  return messages[Math.floor(Math.random() * messages.length)]
}

export function playNotificationSound(type: 'start' | 'end' | 'warning') {
  if (typeof window === 'undefined' || typeof window.Audio === 'undefined') return

  // Usando Web Audio API para criar sons simples
  const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const audioContext = new AudioContextClass()
  
  const playTone = (frequency: number, duration: number, delay: number = 0) => {
    setTimeout(() => {
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.value = frequency
      oscillator.type = 'sine'
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + duration)
    }, delay)
  }

  switch (type) {
    case 'start':
      playTone(800, 0.3)
      playTone(1000, 0.3, 300)
      break
    case 'end':
      playTone(1000, 0.3)
      playTone(800, 0.3, 300)
      playTone(600, 0.5, 600)
      break
    case 'warning':
      playTone(600, 0.2)
      break
  }
}