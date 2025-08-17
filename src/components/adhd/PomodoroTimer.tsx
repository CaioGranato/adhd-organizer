'use client'

import { useState } from 'react'
import { Play, Pause, Square, RotateCcw, Settings, Volume2, VolumeX } from 'lucide-react'
import { usePomodoro } from '@/hooks/usePomodoro'
import { formatTime, getSessionLabel, getMotivationalMessage, PomodoroConfig, ADHD_ADAPTATIONS } from '@/utils/pomodoro'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import { cn } from '@/utils/cn'

interface PomodoroTimerProps {
  taskId?: string
  className?: string
}

export default function PomodoroTimer({ taskId, className }: PomodoroTimerProps) {
  const [config, setConfig] = useState<PomodoroConfig>({
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    sessionsBeforeLongBreak: 4,
    autoStart: false,
    soundEnabled: true
  })
  
  const [showSettings, setShowSettings] = useState(false)
  
  const {
    state,
    currentSession,
    timeRemaining,
    completedSessions,
    progress,
    startSession,
    pauseSession,
    resumeSession,
    skipSession,
    resetPomodoro,
    isRunning,
    isPaused,
    isCompleted
  } = usePomodoro(config)

  const sessionColors = {
    work: 'from-red-500 to-orange-500',
    short_break: 'from-green-500 to-teal-500',
    long_break: 'from-blue-500 to-purple-500'
  }

  const handleStart = () => {
    startSession(taskId)
  }

  const handleConfigChange = (key: keyof PomodoroConfig, value: string | number | boolean) => {
    setConfig(prev => ({ ...prev, [key]: value }))
  }

  const applyAdaptation = (adaptation: keyof typeof ADHD_ADAPTATIONS) => {
    setConfig(prev => ({ ...prev, ...ADHD_ADAPTATIONS[adaptation] }))
  }

  return (
    <Card className={cn('w-full max-w-md mx-auto', className)} variant="elevated">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <div className={cn(
            'w-3 h-3 rounded-full bg-gradient-to-r',
            sessionColors[currentSession]
          )} />
          {getSessionLabel(currentSession)}
        </CardTitle>
        
        {/* Session counter */}
        <div className="flex justify-center gap-2 mt-2">
          {Array.from({ length: config.sessionsBeforeLongBreak }).map((_, i) => (
            <div
              key={i}
              className={cn(
                'w-2 h-2 rounded-full',
                i < Math.floor(completedSessions / 2) ? 'bg-red-500' : 'bg-gray-300'
              )}
            />
          ))}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Timer Display */}
        <div className="text-center">
          <div className={cn(
            'text-6xl font-mono font-bold mb-2',
            currentSession === 'work' ? 'text-red-600' : 'text-green-600'
          )}>
            {formatTime(timeRemaining)}
          </div>
          
          {/* Progress Ring */}
          <div className="relative w-48 h-48 mx-auto mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="4"
              />
              {/* Progress circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${283} 283`}
                strokeDashoffset={283 - (progress * 283)}
                className={cn(
                  'transition-all duration-300',
                  currentSession === 'work' ? 'text-red-500' : 'text-green-500'
                )}
              />
            </svg>
            
            {/* Center content */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {Math.round(progress * 100)}%
                </div>
                <div className="text-sm text-gray-600">
                  Sessão {Math.floor(completedSessions / 2) + 1}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-3">
          {!isRunning && !isPaused && (
            <Button
              onClick={handleStart}
              variant="primary"
              size="lg"
              className="px-8"
            >
              <Play className="w-5 h-5 mr-2" />
              Iniciar
            </Button>
          )}
          
          {isRunning && (
            <Button
              onClick={pauseSession}
              variant="warning"
              size="lg"
            >
              <Pause className="w-5 h-5 mr-2" />
              Pausar
            </Button>
          )}
          
          {isPaused && (
            <Button
              onClick={resumeSession}
              variant="primary"
              size="lg"
            >
              <Play className="w-5 h-5 mr-2" />
              Continuar
            </Button>
          )}
          
          <Button
            onClick={skipSession}
            variant="outline"
            size="lg"
            disabled={!isRunning && !isPaused}
          >
            <Square className="w-5 h-5 mr-2" />
            Pular
          </Button>
          
          <Button
            onClick={resetPomodoro}
            variant="ghost"
            size="lg"
          >
            <RotateCcw className="w-5 h-5" />
          </Button>
        </div>

        {/* Motivational Message */}
        {(isRunning || isPaused) && (
          <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700">
              {getMotivationalMessage(currentSession)}
            </p>
          </div>
        )}

        {/* ADHD Adaptations */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-700">Adaptações ADHD:</h4>
          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={() => applyAdaptation('MICRO_SESSIONS')}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              Micro (5min)
            </Button>
            <Button
              onClick={() => applyAdaptation('SHORT_SESSIONS')}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              Curto (15min)
            </Button>
            <Button
              onClick={() => applyAdaptation('EXTENDED_SESSIONS')}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              Estendido (45min)
            </Button>
            <Button
              onClick={() => applyAdaptation('FLEXIBLE_BREAKS')}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              Pausa Flex
            </Button>
          </div>
        </div>

        {/* Settings Toggle */}
        <div className="flex justify-between items-center pt-4 border-t">
          <Button
            onClick={() => setShowSettings(!showSettings)}
            variant="ghost"
            size="sm"
          >
            <Settings className="w-4 h-4 mr-2" />
            Configurações
          </Button>
          
          <Button
            onClick={() => handleConfigChange('soundEnabled', !config.soundEnabled)}
            variant="ghost"
            size="sm"
          >
            {config.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Foco (min)
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={config.workDuration}
                  onChange={(e) => handleConfigChange('workDuration', parseInt(e.target.value))}
                  className="w-full px-3 py-1 border border-gray-300 rounded-md text-sm"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pausa (min)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={config.shortBreakDuration}
                  onChange={(e) => handleConfigChange('shortBreakDuration', parseInt(e.target.value))}
                  className="w-full px-3 py-1 border border-gray-300 rounded-md text-sm"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoStart"
                checked={config.autoStart}
                onChange={(e) => handleConfigChange('autoStart', e.target.checked)}
                className="rounded"
              />
              <label htmlFor="autoStart" className="text-sm text-gray-700">
                Iniciar próxima sessão automaticamente
              </label>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}