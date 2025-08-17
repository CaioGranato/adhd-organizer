'use client'

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, Clock, Target, Award, Calendar, Flame, Zap } from 'lucide-react'
import MainLayout from '@/components/layout/MainLayout'
import GamificationPanel from '@/components/adhd/GamificationPanel'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import ProgressBar from '@/components/ui/ProgressBar'
import { useAppStore } from '@/store'
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval, isWithinInterval } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/utils/cn'

export default function StatsPage() {
  const { tasks, pomodoroHistory, gameStats } = useAppStore()
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'all'>('week')

  // Calculate date ranges
  const today = new Date()
  const weekStart = startOfWeek(today, { weekStartsOn: 0 })
  const weekEnd = endOfWeek(today, { weekStartsOn: 0 })
  const monthStart = subDays(today, 30)
  
  const getRangeData = (range: 'week' | 'month' | 'all') => {
    const startDate = range === 'week' ? weekStart : range === 'month' ? monthStart : new Date(0)
    const endDate = today

    const rangeTasks = tasks.filter(task => {
      const taskDate = new Date(task.updated_at)
      return range === 'all' || isWithinInterval(taskDate, { start: startDate, end: endDate })
    })

    const rangePomodoros = pomodoroHistory.filter(session => {
      const sessionDate = new Date(session.start_time)
      return range === 'all' || isWithinInterval(sessionDate, { start: startDate, end: endDate })
    })

    return { rangeTasks, rangePomodoros }
  }

  const { rangeTasks, rangePomodoros } = getRangeData(timeRange)

  // Task statistics
  const taskStats = {
    total: rangeTasks.length,
    completed: rangeTasks.filter(t => t.completed).length,
    pending: rangeTasks.filter(t => !t.completed).length,
    overdue: rangeTasks.filter(t => !t.completed && t.due_date && new Date(t.due_date) < today).length,
    completionRate: rangeTasks.length > 0 ? (rangeTasks.filter(t => t.completed).length / rangeTasks.length) * 100 : 0,
    byPriority: {
      urgente: rangeTasks.filter(t => t.priority === 'urgente').length,
      alta: rangeTasks.filter(t => t.priority === 'alta').length,
      media: rangeTasks.filter(t => t.priority === 'media').length,
      baixa: rangeTasks.filter(t => t.priority === 'baixa').length,
    }
  }

  // Pomodoro statistics
  const pomodoroStats = {
    total: rangePomodoros.length,
    completed: rangePomodoros.filter(s => s.completed && s.session_type === 'work').length,
    totalTime: rangePomodoros
      .filter(s => s.completed && s.session_type === 'work')
      .reduce((acc, s) => acc + s.duration, 0),
    averageSession: 0,
    longestSession: 0,
    shortestSession: 0
  }

  const workSessions = rangePomodoros.filter(s => s.completed && s.session_type === 'work')
  if (workSessions.length > 0) {
    pomodoroStats.averageSession = pomodoroStats.totalTime / workSessions.length
    pomodoroStats.longestSession = Math.max(...workSessions.map(s => s.duration))
    pomodoroStats.shortestSession = Math.min(...workSessions.map(s => s.duration))
  }

  // Daily activity for the week
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })
  const dailyActivity = weekDays.map(day => {
    const dayTasks = tasks.filter(task => {
      if (!task.completed) return false
      const taskDate = new Date(task.updated_at)
      return format(taskDate, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
    })

    const dayPomodoros = pomodoroHistory.filter(session => {
      if (!session.completed || session.session_type !== 'work') return false
      const sessionDate = new Date(session.start_time)
      return format(sessionDate, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
    })

    return {
      date: day,
      tasks: dayTasks.length,
      pomodoros: dayPomodoros.length,
      minutes: dayPomodoros.reduce((acc, s) => acc + s.duration, 0)
    }
  })

  // Productivity insights
  const insights = {
    mostProductiveDay: dailyActivity.reduce((max, day) => 
      day.tasks + day.pomodoros > max.tasks + max.pomodoros ? day : max, 
      dailyActivity[0] || { date: today, tasks: 0, pomodoros: 0, minutes: 0 }
    ),
    averageTasksPerDay: dailyActivity.reduce((sum, day) => sum + day.tasks, 0) / dailyActivity.length,
    averagePomodorosPerDay: dailyActivity.reduce((sum, day) => sum + day.pomodoros, 0) / dailyActivity.length,
    currentStreak: gameStats?.streak_days || 0
  }

  const getRangeLabel = (range: 'week' | 'month' | 'all') => {
    switch (range) {
      case 'week': return 'Esta Semana'
      case 'month': return 'Últimos 30 Dias'
      case 'all': return 'Todos os Tempos'
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">📊 Estatísticas</h1>
            <p className="text-gray-600 mt-1">
              Acompanhe seu progresso e insights de produtividade
            </p>
          </div>

          {/* Time Range Selector */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['week', 'month', 'all'] as const).map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={cn(
                  'px-3 py-1 rounded-md text-sm font-medium transition-colors',
                  timeRange === range 
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                {getRangeLabel(range)}
              </button>
            ))}
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card variant="elevated" className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Tarefas Concluídas</p>
                  <p className="text-3xl font-bold">{taskStats.completed}</p>
                  <p className="text-blue-100 text-xs">
                    {taskStats.completionRate.toFixed(0)}% de {taskStats.total} total
                  </p>
                </div>
                <Target className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated" className="bg-gradient-to-br from-red-500 to-red-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100 text-sm">Pomodoros</p>
                  <p className="text-3xl font-bold">{pomodoroStats.completed}</p>
                  <p className="text-red-100 text-xs">
                    {pomodoroStats.totalTime}min de foco
                  </p>
                </div>
                <Clock className="w-8 h-8 text-red-200" />
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated" className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Sequência</p>
                  <p className="text-3xl font-bold">{insights.currentStreak}</p>
                  <p className="text-green-100 text-xs">dias consecutivos</p>
                </div>
                <Flame className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated" className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Pontos</p>
                  <p className="text-3xl font-bold">{gameStats?.points || 0}</p>
                  <p className="text-purple-100 text-xs">Nível {gameStats?.level || 1}</p>
                </div>
                <Award className="w-8 h-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Stats Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Daily Activity Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Atividade Semanal
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dailyActivity.map((day, index) => {
                    const maxTasks = Math.max(...dailyActivity.map(d => d.tasks), 1)
                    const maxPomodoros = Math.max(...dailyActivity.map(d => d.pomodoros), 1)
                    
                    return (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">
                            {format(day.date, 'EEE d', { locale: ptBR })}
                          </span>
                          <span className="text-xs text-gray-600">
                            {day.tasks} tarefas, {day.pomodoros} pomodoros
                          </span>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs w-16 text-blue-600">Tarefas</span>
                            <ProgressBar
                              value={day.tasks}
                              max={maxTasks}
                              variant="default"
                              size="sm"
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs w-16 text-red-600">Pomodoros</span>
                            <ProgressBar
                              value={day.pomodoros}
                              max={maxPomodoros}
                              variant="danger"
                              size="sm"
                              className="flex-1"
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Task Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Análise de Tarefas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Priority Distribution */}
                <div>
                  <h4 className="font-medium mb-3">Distribuição por Prioridade</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-red-500"></div>
                        Urgente
                      </span>
                      <span className="text-sm font-medium">{taskStats.byPriority.urgente}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-orange-500"></div>
                        Alta
                      </span>
                      <span className="text-sm font-medium">{taskStats.byPriority.alta}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-yellow-500"></div>
                        Média
                      </span>
                      <span className="text-sm font-medium">{taskStats.byPriority.media}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-blue-500"></div>
                        Baixa
                      </span>
                      <span className="text-sm font-medium">{taskStats.byPriority.baixa}</span>
                    </div>
                  </div>
                </div>

                {/* Completion Rate */}
                <div>
                  <h4 className="font-medium mb-3">Taxa de Conclusão</h4>
                  <ProgressBar
                    value={taskStats.completionRate}
                    max={100}
                    variant={taskStats.completionRate >= 70 ? 'success' : taskStats.completionRate >= 50 ? 'warning' : 'danger'}
                    showValue
                    label={`${taskStats.completed} de ${taskStats.total} tarefas concluídas`}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Pomodoro Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Análise de Foco</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-red-600">
                      {pomodoroStats.completed}
                    </div>
                    <div className="text-sm text-gray-600">Sessões</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">
                      {Math.round(pomodoroStats.averageSession)}
                    </div>
                    <div className="text-sm text-gray-600">Min/Sessão</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {pomodoroStats.longestSession}
                    </div>
                    <div className="text-sm text-gray-600">Maior</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600">
                      {Math.round(pomodoroStats.totalTime / 60)}
                    </div>
                    <div className="text-sm text-gray-600">Horas Total</div>
                  </div>
                </div>

                {pomodoroStats.completed > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h5 className="font-medium text-blue-900 mb-2">💡 Insights</h5>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Sua sessão média é de {Math.round(pomodoroStats.averageSession)} minutos</li>
                      <li>• Você mantém {insights.averagePomodorosPerDay.toFixed(1)} pomodoros por dia</li>
                      {pomodoroStats.averageSession < 20 && (
                        <li>• Considere sessões mais longas para deep work</li>
                      )}
                      {pomodoroStats.averageSession > 35 && (
                        <li>• Ótimo! Você consegue manter foco prolongado</li>
                      )}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Gamification Panel */}
            <GamificationPanel />

            {/* Productivity Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <h5 className="font-medium text-green-900 mb-1">Dia Mais Produtivo</h5>
                  <p className="text-sm text-green-800">
                    {format(insights.mostProductiveDay.date, "EEEE, d 'de' MMMM", { locale: ptBR })}
                  </p>
                  <p className="text-xs text-green-700 mt-1">
                    {insights.mostProductiveDay.tasks} tarefas, {insights.mostProductiveDay.pomodoros} pomodoros
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Média de tarefas/dia</span>
                    <span className="font-medium">{insights.averageTasksPerDay.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Média de pomodoros/dia</span>
                    <span className="font-medium">{insights.averagePomodorosPerDay.toFixed(1)}</span>
                  </div>
                </div>

                {insights.currentStreak >= 7 && (
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                    <h5 className="font-medium text-orange-900">🔥 Sequência Impressionante!</h5>
                    <p className="text-sm text-orange-800">
                      Você está em uma sequência de {insights.currentStreak} dias. Continue assim!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Goals Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  Metas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Meta Semanal de Tarefas</span>
                    <span className="text-sm text-gray-600">
                      {taskStats.completed}/20
                    </span>
                  </div>
                  <ProgressBar
                    value={taskStats.completed}
                    max={20}
                    variant={taskStats.completed >= 20 ? 'success' : 'default'}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Meta Semanal de Pomodoros</span>
                    <span className="text-sm text-gray-600">
                      {pomodoroStats.completed}/15
                    </span>
                  </div>
                  <ProgressBar
                    value={pomodoroStats.completed}
                    max={15}
                    variant={pomodoroStats.completed >= 15 ? 'success' : 'default'}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}