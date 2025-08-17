import { useState, useEffect, useCallback, useRef } from 'react'
import { useAppStore } from '@/store'
import { 
  PomodoroConfig, 
  DEFAULT_POMODORO_CONFIG, 
  calculateNextSessionType, 
  getSessionDuration, 
  playNotificationSound 
} from '@/utils/pomodoro'
import { POINTS } from '@/utils/gamification'

type SessionType = 'work' | 'short_break' | 'long_break'
type PomodoroState = 'idle' | 'running' | 'paused' | 'completed'

export function usePomodoro(config: PomodoroConfig = DEFAULT_POMODORO_CONFIG) {
  const [state, setState] = useState<PomodoroState>('idle')
  const [currentSession, setCurrentSession] = useState<SessionType>('work')
  const [timeRemaining, setTimeRemaining] = useState(getSessionDuration('work', config))
  const [completedSessions, setCompletedSessions] = useState(0)
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<Date | null>(null)
  
  const { 
    currentPomodoro, 
    setCurrentPomodoro, 
    updatePoints, 
    gameStats,
    user 
  } = useAppStore()

  const resetTimer = useCallback(() => {
    setState('idle')
    setTimeRemaining(getSessionDuration(currentSession, config))
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [currentSession, config])

  const startSession = useCallback(async (taskId?: string) => {
    if (state === 'running') return

    setState('running')
    startTimeRef.current = new Date()
    
    // Create pomodoro session record
    const session = {
      id: crypto.randomUUID(),
      user_id: user?.id || '',
      task_id: taskId,
      start_time: new Date().toISOString(),
      duration: getSessionDuration(currentSession, config) / 60, // em minutos
      session_type: currentSession,
      completed: false
    }
    
    setCurrentPomodoro(session)
    
    if (config.soundEnabled) {
      playNotificationSound('start')
    }

    // Show notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`Sessão ${currentSession === 'work' ? 'de Foco' : 'de Pausa'} Iniciada!`, {
        body: `${getSessionDuration(currentSession, config) / 60} minutos`,
        icon: '/icon-192x192.png'
      })
    }
  }, [state, currentSession, config, user, setCurrentPomodoro])

  const pauseSession = useCallback(() => {
    if (state !== 'running') return
    
    setState('paused')
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [state])

  const resumeSession = useCallback(() => {
    if (state !== 'paused') return
    setState('running')
  }, [state])

  const completeSession = useCallback(async () => {
    setState('completed')
    
    if (currentPomodoro) {
      // Update session as completed
      const updatedSession = {
        ...currentPomodoro,
        end_time: new Date().toISOString(),
        completed: true
      }
      
      setCurrentPomodoro(updatedSession)
      
      // Award points
      if (currentSession === 'work') {
        updatePoints(POINTS.POMODORO_COMPLETED)
      }
    }

    // Play completion sound
    if (config.soundEnabled) {
      playNotificationSound('end')
    }

    // Show completion notification
    if ('Notification' in window && Notification.permission === 'granted') {
      const message = currentSession === 'work' 
        ? 'Sessão de foco concluída! Hora da pausa! 🎉'
        : 'Pausa concluída! Pronto para focar? 💪'
      
      new Notification('Pomodoro Concluído!', {
        body: message,
        icon: '/icon-192x192.png'
      })
    }

    setCompletedSessions(prev => prev + 1)
    
    // Auto-start next session if enabled
    if (config.autoStart) {
      setTimeout(() => {
        const nextSession = calculateNextSessionType(completedSessions + 1, config.sessionsBeforeLongBreak)
        setCurrentSession(nextSession)
        setTimeRemaining(getSessionDuration(nextSession, config))
        setState('idle')
      }, 3000) // 3 seconds delay
    } else {
      const nextSession = calculateNextSessionType(completedSessions + 1, config.sessionsBeforeLongBreak)
      setCurrentSession(nextSession)
      setTimeRemaining(getSessionDuration(nextSession, config))
      setState('idle')
    }
  }, [currentPomodoro, currentSession, config, updatePoints, setCurrentPomodoro, completedSessions])

  const skipSession = useCallback(() => {
    completeSession()
  }, [completeSession])

  const resetPomodoro = useCallback(() => {
    setState('idle')
    setCurrentSession('work')
    setTimeRemaining(getSessionDuration('work', config))
    setCompletedSessions(0)
    setCurrentPomodoro(null)
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [config, setCurrentPomodoro])

  // Timer effect
  useEffect(() => {
    if (state === 'running') {
      intervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            completeSession()
            return 0
          }
          
          // Warning sound at 1 minute remaining
          if (prev === 60 && config.soundEnabled) {
            playNotificationSound('warning')
          }
          
          return prev - 1
        })
      }, 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [state, completeSession, config.soundEnabled])

  // Update timer when session type changes
  useEffect(() => {
    if (state === 'idle') {
      setTimeRemaining(getSessionDuration(currentSession, config))
    }
  }, [currentSession, config, state])

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  const progress = 1 - (timeRemaining / getSessionDuration(currentSession, config))

  return {
    // State
    state,
    currentSession,
    timeRemaining,
    completedSessions,
    progress,
    
    // Actions
    startSession,
    pauseSession,
    resumeSession,
    completeSession,
    skipSession,
    resetPomodoro,
    resetTimer,
    
    // Session info
    isRunning: state === 'running',
    isPaused: state === 'paused',
    isCompleted: state === 'completed',
    isIdle: state === 'idle',
    
    // Config
    config
  }
}