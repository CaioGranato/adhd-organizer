'use client'

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { 
  Calendar, 
  Clock, 
  CheckSquare, 
  Target, 
  TrendingUp, 
  Flame,
  Plus,
  Play,
  Award
} from 'lucide-react'
import MainLayout from '@/components/layout/MainLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import PomodoroTimer from '@/components/adhd/PomodoroTimer'
import TaskList from '@/components/adhd/TaskList'
import GamificationPanel from '@/components/adhd/GamificationPanel'
import ThoughtAnalyzer from '@/components/adhd/ThoughtAnalyzer'
import { useAppStore } from '@/store'
import { useMockData } from '@/hooks/useMockData'
import { cn } from '@/utils/cn'

export default function Dashboard() {
  const { 
    tasks, 
    setTasks, 
    gameStats, 
    setGameStats,
    pomodoroHistory,
    setPomodoroHistory 
  } = useAppStore()
  
  const [todayStats, setTodayStats] = useState({
    completed: 0,
    totalTime: 0,
    averageSession: 0
  })
  
  // Initialize mock data
  useMockData()
  
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Update today stats when tasks or pomodoro history changes
    const today = format(new Date(), 'yyyy-MM-dd')
    const todayPomodoros = pomodoroHistory.filter(session => {
      return format(new Date(session.start_time), 'yyyy-MM-dd') === today && 
             session.completed && 
             session.session_type === 'work'
    })
    
    const totalTime = todayPomodoros.reduce((acc, session) => acc + session.duration, 0)
    const averageSession = todayPomodoros.length > 0 ? totalTime / todayPomodoros.length : 0
    
    setTodayStats({
      completed: todayPomodoros.length,
      totalTime,
      averageSession
    })
  }, [pomodoroHistory])

  // Calculate today's metrics
  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')
  
  const todayTasks = tasks.filter(task => 
    format(new Date(task.created_at), 'yyyy-MM-dd') === todayStr
  )
  
  const completedToday = todayTasks.filter(task => task.completed).length
  const totalToday = todayTasks.length
  const completionRate = totalToday > 0 ? (completedToday / totalToday) * 100 : 0
  
  const upcomingTasks = tasks
    .filter(task => !task.completed && task.due_date)
    .sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime())
    .slice(0, 5)

  const priorityTasks = tasks
    .filter(task => !task.completed && (task.priority === 'alta' || task.priority === 'urgente'))
    .slice(0, 3)

  const weeklyGoal = 35 // 5 tasks per day × 7 days
  const weeklyProgress = (gameStats?.points || 0) % 1000 / 10 // Approximation

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
            <p className="text-gray-600">Carregando seu dashboard...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900">
            Olá! 👋
          </h1>
          <p className="text-xl text-gray-600">
            {format(today, "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
          <p className="text-lg text-gray-500">
            Como está se sentindo hoje? Vamos organizar suas ideias!
          </p>
        </div>

        {/* Thought Analyzer */}
        <ThoughtAnalyzer />

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card variant="elevated" className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Tarefas Hoje</p>
                  <p className="text-2xl font-bold">{completedToday}/{totalToday}</p>
                </div>
                <CheckSquare className="w-8 h-8 text-blue-200" />
              </div>
              <ProgressBar
                value={completionRate}
                max={100}
                size="sm"
                className="mt-3 [&_.bg-gray-200]:bg-blue-400/30"
                variant="success"
              />
            </CardContent>
          </Card>

          <Card variant="elevated" className="bg-gradient-to-br from-red-500 to-red-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100 text-sm">Pomodoros</p>
                  <p className="text-2xl font-bold">{todayStats.completed}</p>
                </div>
                <Clock className="w-8 h-8 text-red-200" />
              </div>
              <p className="text-red-100 text-xs mt-2">
                {todayStats.totalTime}min de foco total
              </p>
            </CardContent>
          </Card>

          <Card variant="elevated" className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Sequência</p>
                  <p className="text-2xl font-bold">{gameStats?.streak_days || 0}</p>
                </div>
                <Flame className="w-8 h-8 text-green-200" />
              </div>
              <p className="text-green-100 text-xs mt-2">
                dias consecutivos
              </p>
            </CardContent>
          </Card>

          <Card variant="elevated" className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Nível</p>
                  <p className="text-2xl font-bold">{gameStats?.level || 1}</p>
                </div>
                <Award className="w-8 h-8 text-purple-200" />
              </div>
              <p className="text-purple-100 text-xs mt-2">
                {gameStats?.points || 0} pontos
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Tasks and Pomodoro */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Ações Rápidas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Button
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center gap-2"
                  >
                    <Plus className="w-6 h-6" />
                    <span className="text-sm">Nova Tarefa</span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center gap-2"
                  >
                    <Play className="w-6 h-6" />
                    <span className="text-sm">Iniciar Pomodoro</span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center gap-2"
                  >
                    <Calendar className="w-6 h-6" />
                    <span className="text-sm">Ver Calendário</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Priority Tasks */}
            {priorityTasks.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    🚨 Tarefas Prioritárias
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {priorityTasks.map(task => (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-lg"
                    >
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        task.priority === 'urgente' ? 'bg-red-500' : 'bg-orange-500'
                      )} />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{task.title}</p>
                        {task.due_date && (
                          <p className="text-sm text-gray-600">
                            Prazo: {format(new Date(task.due_date), 'dd/MM HH:mm')}
                          </p>
                        )}
                      </div>
                      <Button size="sm" variant="outline">
                        Fazer Agora
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Today's Tasks Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <CheckSquare className="w-5 h-5" />
                    Tarefas de Hoje
                  </span>
                  <Button variant="outline" size="sm">
                    Ver Todas
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {todayTasks.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p>Nenhuma tarefa para hoje ainda.</p>
                    <Button variant="primary" size="sm" className="mt-4">
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Primeira Tarefa
                    </Button>
                  </div>
                ) : (
                  <TaskList className="max-h-96 overflow-y-auto" />
                )}
              </CardContent>
            </Card>

            {/* Pomodoro Timer */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Timer Pomodoro
                </CardTitle>
              </CardHeader>
              <CardContent>
                <PomodoroTimer />
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Gamification and Upcoming */}
          <div className="space-y-6">
            {/* Gamification Panel */}
            <GamificationPanel />

            {/* Upcoming Tasks */}
            {upcomingTasks.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Próximos Prazos
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {upcomingTasks.map(task => (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">
                          {task.title}
                        </p>
                        <p className="text-xs text-gray-600">
                          {format(new Date(task.due_date!), "dd MMM 'às' HH:mm", { locale: ptBR })}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Weekly Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Progresso Semanal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Meta da Semana</span>
                    <span className="text-sm text-gray-600">
                      {Math.round(weeklyProgress)}%
                    </span>
                  </div>
                  <ProgressBar
                    value={weeklyProgress}
                    max={100}
                    variant={weeklyProgress >= 100 ? 'success' : 'default'}
                  />
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {Math.round(weeklyProgress)}/100
                  </div>
                  <div className="text-sm text-gray-600">
                    pontos esta semana
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
