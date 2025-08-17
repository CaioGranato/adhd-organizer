'use client'

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react'
import { Clock, Play, Pause, Square, RotateCcw, Settings, BarChart3, Target } from 'lucide-react'
import MainLayout from '@/components/layout/MainLayout'
import PomodoroTimer from '@/components/adhd/PomodoroTimer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import { useAppStore } from '@/store'
import { usePomodoro } from '@/hooks/usePomodoro'
import { PomodoroConfig, DEFAULT_POMODORO_CONFIG, ADHD_ADAPTATIONS } from '@/utils/pomodoro'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/utils/cn'

export default function PomodoroPage() {
  const { tasks, pomodoroHistory } = useAppStore()
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [config, setConfig] = useState<PomodoroConfig>(DEFAULT_POMODORO_CONFIG)
  const [showSettings, setShowSettings] = useState(false)
  const [showStats, setShowStats] = useState(false)

  const availableTasks = tasks.filter(task => !task.completed)
  const selectedTask = selectedTaskId ? tasks.find(t => t.id === selectedTaskId) : null

  // Today's statistics
  const today = new Date().toDateString()
  const todaySessions = pomodoroHistory.filter(session => 
    new Date(session.start_time).toDateString() === today
  )
  
  const todayStats = {
    completed: todaySessions.filter(s => s.completed && s.session_type === 'work').length,
    totalTime: todaySessions
      .filter(s => s.completed && s.session_type === 'work')
      .reduce((acc, s) => acc + s.duration, 0),
    breaks: todaySessions.filter(s => s.completed && s.session_type !== 'work').length,
    average: 0
  }
  
  todayStats.average = todayStats.completed > 0 ? todayStats.totalTime / todayStats.completed : 0

  // Weekly goal progress (assuming 20 pomodoros per week)
  const weeklyGoal = 20
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - weekStart.getDay())
  
  const weeklySessions = pomodoroHistory.filter(session => {
    const sessionDate = new Date(session.start_time)
    return sessionDate >= weekStart && session.completed && session.session_type === 'work'
  })
  
  const weeklyProgress = (weeklySessions.length / weeklyGoal) * 100

  const handleConfigChange = (key: keyof PomodoroConfig, value: string | number | boolean) => {
    setConfig(prev => ({ ...prev, [key]: value }))
  }

  const applyAdaptation = (adaptation: keyof typeof ADHD_ADAPTATIONS) => {
    setConfig(prev => ({ ...prev, ...ADHD_ADAPTATIONS[adaptation] }))
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900">🍅 Pomodoro Timer</h1>
          <p className="text-xl text-gray-600">
            Mantenha o foco com sessões adaptadas para ADHD
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Timer Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Task Selection */}
            {availableTasks.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Selecionar Tarefa (Opcional)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        id="no-task"
                        name="task-selection"
                        checked={!selectedTaskId}
                        onChange={() => setSelectedTaskId(null)}
                        className="text-blue-600"
                      />
                      <label htmlFor="no-task" className="text-gray-700">
                        Sessão livre (sem tarefa específica)
                      </label>
                    </div>
                    
                    {availableTasks.slice(0, 5).map(task => (
                      <div key={task.id} className="flex items-center gap-2">
                        <input
                          type="radio"
                          id={`task-${task.id}`}
                          name="task-selection"
                          checked={selectedTaskId === task.id}
                          onChange={() => setSelectedTaskId(task.id)}
                          className="text-blue-600"
                        />
                        <label 
                          htmlFor={`task-${task.id}`} 
                          className="flex-1 text-gray-700 cursor-pointer"
                        >
                          <span className="font-medium">{task.title}</span>
                          {task.estimated_duration && (
                            <span className="text-sm text-gray-500 ml-2">
                              (~{task.estimated_duration}min)
                            </span>
                          )}
                        </label>
                      </div>
                    ))}
                    
                    {availableTasks.length > 5 && (
                      <p className="text-sm text-gray-500">
                        +{availableTasks.length - 5} outras tarefas disponíveis
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Current Task Display */}
            {selectedTask && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      'w-3 h-3 rounded-full mt-1',
                      selectedTask.priority === 'urgente' && 'bg-red-500',
                      selectedTask.priority === 'alta' && 'bg-orange-500',
                      selectedTask.priority === 'media' && 'bg-yellow-500',
                      selectedTask.priority === 'baixa' && 'bg-green-500'
                    )} />
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">
                        Trabalhando em: {selectedTask.title}
                      </h3>
                      {selectedTask.description && (
                        <p className="text-sm text-gray-600 mt-1">
                          {selectedTask.description}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Main Timer */}
            <PomodoroTimer taskId={selectedTaskId || undefined} />

            {/* ADHD Adaptations */}
            <Card>
              <CardHeader>
                <CardTitle>🧠 Adaptações ADHD</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Experimente diferentes durações para encontrar o que funciona melhor para você:
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={() => applyAdaptation('MICRO_SESSIONS')}
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center gap-2"
                  >
                    <span className="text-2xl">⚡</span>
                    <div className="text-center">
                      <div className="font-medium">Micro</div>
                      <div className="text-sm text-gray-600">5min foco</div>
                    </div>
                  </Button>
                  
                  <Button
                    onClick={() => applyAdaptation('SHORT_SESSIONS')}
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center gap-2"
                  >
                    <span className="text-2xl">🏃</span>
                    <div className="text-center">
                      <div className="font-medium">Curto</div>
                      <div className="text-sm text-gray-600">15min foco</div>
                    </div>
                  </Button>
                  
                  <Button
                    onClick={() => handleConfigChange('workDuration', 25)}
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center gap-2"
                  >
                    <span className="text-2xl">🍅</span>
                    <div className="text-center">
                      <div className="font-medium">Clássico</div>
                      <div className="text-sm text-gray-600">25min foco</div>
                    </div>
                  </Button>
                  
                  <Button
                    onClick={() => applyAdaptation('EXTENDED_SESSIONS')}
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center gap-2"
                  >
                    <span className="text-2xl">🎯</span>
                    <div className="text-center">
                      <div className="font-medium">Estendido</div>
                      <div className="text-sm text-gray-600">45min foco</div>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats Column */}
          <div className="space-y-6">
            {/* Today's Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Hoje
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-red-600">
                      {todayStats.completed}
                    </div>
                    <div className="text-sm text-gray-600">Pomodoros</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">
                      {todayStats.totalTime}
                    </div>
                    <div className="text-sm text-gray-600">Minutos</div>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">
                    {Math.round(todayStats.average)} min
                  </div>
                  <div className="text-sm text-gray-600">Média por sessão</div>
                </div>

                {todayStats.completed >= 4 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                    <div className="text-green-800 font-medium">🎉 Meta diária atingida!</div>
                    <div className="text-sm text-green-600">Parabéns pela consistência!</div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Weekly Progress */}
            <Card>
              <CardHeader>
                <CardTitle>Meta Semanal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Progresso</span>
                    <span className="text-sm text-gray-600">
                      {weeklySessions.length}/{weeklyGoal}
                    </span>
                  </div>
                  <ProgressBar
                    value={weeklyProgress}
                    max={100}
                    variant={weeklyProgress >= 100 ? 'success' : 'default'}
                    showValue
                  />
                </div>
                
                <div className="text-center">
                  <div className="text-sm text-gray-600">
                    {weeklyProgress >= 100 
                      ? 'Meta semanal concluída! 🎯' 
                      : `${Math.ceil(weeklyGoal - weeklySessions.length)} pomodoros restantes`
                    }
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Sessions */}
            <Card>
              <CardHeader>
                <CardTitle>Sessões Recentes</CardTitle>
              </CardHeader>
              <CardContent>
                {todaySessions.length === 0 ? (
                  <div className="text-center py-6 text-gray-500">
                    <Clock className="w-8 h-8 mx-auto mb-2" />
                    <p>Nenhuma sessão hoje ainda</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {todaySessions
                      .slice(0, 5)
                      .reverse()
                      .map((session, index) => (
                        <div
                          key={session.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div>
                            <div className="font-medium text-sm">
                              {session.session_type === 'work' ? '🍅 Foco' : 
                               session.session_type === 'short_break' ? '☕ Pausa' : '🛋️ Descanso'}
                            </div>
                            <div className="text-xs text-gray-600">
                              {format(new Date(session.start_time), 'HH:mm', { locale: ptBR })}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium">
                              {session.duration}min
                            </div>
                            <div className="text-xs text-gray-600">
                              {session.completed ? '✅ Completo' : '⏸️ Pausado'}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tips */}
            <Card className="bg-purple-50 border-purple-200">
              <CardHeader>
                <CardTitle className="text-purple-900">💡 Dicas ADHD</CardTitle>
              </CardHeader>
              <CardContent className="text-purple-800">
                <ul className="text-sm space-y-2">
                  <li>• Comece com sessões curtas e aumente gradualmente</li>
                  <li>• Use pausas para se mover ou fazer exercícios</li>
                  <li>• Mantenha água e lanches saudáveis por perto</li>
                  <li>• Elimine distrações do ambiente</li>
                  <li>• Celebre cada sessão completada! 🎉</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}