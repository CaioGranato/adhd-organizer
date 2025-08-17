'use client'

import { useState, useEffect } from 'react'
import { Trophy, Star, Flame, Target, Award, TrendingUp } from 'lucide-react'
import { useAppStore } from '@/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import ProgressBar from '@/components/ui/ProgressBar'
import Button from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import { 
  ACHIEVEMENTS, 
  calculateLevel, 
  getPointsForNextLevel, 
  getRandomEncouragement,
  checkAchievements 
} from '@/utils/gamification'

interface GamificationPanelProps {
  className?: string
}

interface AchievementNotificationProps {
  achievement: {
    id: string
    name: string
    description: string
    icon: string
    points: number
  }
  onClose: () => void
}

function AchievementNotification({ achievement, onClose }: AchievementNotificationProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right-5 duration-300">
      <Card className="w-80 bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-2xl" variant="elevated">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{achievement.icon}</div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">Conquista Desbloqueada!</h3>
              <p className="text-yellow-100">{achievement.name}</p>
              <p className="text-sm text-yellow-200">{achievement.description}</p>
              <p className="text-sm font-semibold mt-1">+{achievement.points} pontos!</p>
            </div>
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
            >
              ×
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function GamificationPanel({ className }: GamificationPanelProps) {
  const { gameStats, tasks, pomodoroHistory } = useAppStore()
  const [newAchievements, setNewAchievements] = useState<typeof ACHIEVEMENTS>([])
  const [showEncouragement, setShowEncouragement] = useState(false)

  // Mock data se gameStats não existir
  const stats = gameStats || {
    id: '1',
    user_id: '1',
    points: 0,
    level: 1,
    streak_days: 0,
    tasks_completed_today: 0,
    pomodoros_completed_today: 0,
    achievements: [],
    updated_at: new Date().toISOString()
  }

  const currentLevel = calculateLevel(stats.points)
  const pointsForNextLevel = getPointsForNextLevel(stats.points)
  const levelProgress = ((stats.points % 1000) / 1000) * 100

  // Calculate recent activity for achievements
  const today = new Date().toDateString()
  const todayTasks = tasks.filter(task => 
    task.completed && new Date(task.updated_at).toDateString() === today
  )
  const todayPomodoros = pomodoroHistory.filter(session =>
    session.completed && new Date(session.start_time).toDateString() === today
  )

  const quickTasks = todayTasks.filter(task => 
    task.actual_duration && task.actual_duration <= 5
  ).length

  // Check for new achievements
  useEffect(() => {
    const recentActivity = {
      tasksCompleted: todayTasks.length,
      pomodorosCompleted: todayPomodoros.length,
      streakDays: stats.streak_days,
      quickTasks,
      focusSessions: 0 // Would be calculated from focus session data
    }

    const newAchievs = checkAchievements(stats, recentActivity)
    if (newAchievs.length > 0) {
      setNewAchievements(newAchievs)
    }
  }, [tasks, pomodoroHistory, stats])

  const dismissAchievement = (index: number) => {
    setNewAchievements(prev => prev.filter((_, i) => i !== index))
  }

  const weeklyGoalProgress = (todayTasks.length / 5) * 100 // Assuming 5 tasks per day goal

  return (
    <div className={cn('space-y-4', className)}>
      {/* Achievement Notifications */}
      {newAchievements.map((achievement, index) => (
        <AchievementNotification
          key={achievement.id}
          achievement={achievement}
          onClose={() => dismissAchievement(index)}
        />
      ))}

      {/* Level and Points */}
      <Card variant="elevated" className="bg-gradient-to-br from-purple-500 to-pink-600 text-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Trophy className="w-6 h-6" />
            Nível {currentLevel}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <div className="text-3xl font-bold mb-2">{stats.points.toLocaleString()} pontos</div>
            <p className="text-purple-100">
              {pointsForNextLevel > 0 
                ? `${pointsForNextLevel} pontos para o próximo nível`
                : 'Nível máximo atingido!'
              }
            </p>
          </div>
          
          <ProgressBar
            value={levelProgress}
            max={100}
            variant="rainbow"
            size="lg"
            animated
            className="[&_.bg-gray-200]:bg-white/30"
          />

          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">{stats.streak_days}</div>
              <div className="text-sm text-purple-200">Dias seguidos</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{todayTasks.length}</div>
              <div className="text-sm text-purple-200">Tarefas hoje</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{todayPomodoros.length}</div>
              <div className="text-sm text-purple-200">Pomodoros hoje</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Daily Goals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Metas Diárias
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Tasks Goal */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Tarefas Concluídas</span>
              <span className="text-sm text-gray-600">{todayTasks.length}/5</span>
            </div>
            <ProgressBar
              value={todayTasks.length}
              max={5}
              variant={todayTasks.length >= 5 ? 'success' : 'default'}
              size="sm"
            />
          </div>

          {/* Pomodoro Goal */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Sessões de Foco</span>
              <span className="text-sm text-gray-600">{todayPomodoros.length}/4</span>
            </div>
            <ProgressBar
              value={todayPomodoros.length}
              max={4}
              variant={todayPomodoros.length >= 4 ? 'success' : 'default'}
              size="sm"
            />
          </div>

          {/* Streak Goal */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Sequência Semanal</span>
              <span className="text-sm text-gray-600">{stats.streak_days % 7}/7</span>
            </div>
            <ProgressBar
              value={stats.streak_days % 7}
              max={7}
              variant={stats.streak_days >= 7 ? 'success' : 'warning'}
              size="sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Conquistas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {ACHIEVEMENTS.slice(0, 6).map(achievement => {
              const isUnlocked = stats.achievements.some(a => a.id === achievement.id && a.unlocked)
              
              return (
                <div
                  key={achievement.id}
                  className={cn(
                    'p-3 rounded-lg border transition-all duration-200',
                    isUnlocked 
                      ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200 shadow-sm' 
                      : 'bg-gray-50 border-gray-200 opacity-60'
                  )}
                >
                  <div className="text-center">
                    <div className="text-2xl mb-1">{achievement.icon}</div>
                    <div className="text-xs font-semibold text-gray-900">
                      {achievement.name}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {achievement.description}
                    </div>
                    {isUnlocked && (
                      <div className="text-xs text-yellow-600 font-medium mt-1">
                        +{achievement.points} pts
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          
          {ACHIEVEMENTS.length > 6 && (
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-4"
              onClick={() => {/* Navigate to full achievements page */}}
            >
              Ver Todas as Conquistas
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Weekly Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Estatísticas da Semana
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Meta Semanal</span>
            <span className="text-sm font-medium">
              {Math.round(weeklyGoalProgress)}% completa
            </span>
          </div>
          
          <ProgressBar
            value={weeklyGoalProgress}
            max={100}
            variant={weeklyGoalProgress >= 100 ? 'success' : 'default'}
            size="md"
          />

          <div className="grid grid-cols-2 gap-4 text-center text-sm">
            <div>
              <div className="font-semibold text-gray-900">{quickTasks}</div>
              <div className="text-gray-600">Tarefas rápidas</div>
            </div>
            <div>
              <div className="font-semibold text-gray-900">
                {Math.max(0, stats.streak_days)}
              </div>
              <div className="text-gray-600">Melhor sequência</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Encouragement */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="p-4 text-center">
          <div className="text-2xl mb-2">💪</div>
          <p className="text-sm font-medium text-gray-700 mb-3">
            {getRandomEncouragement()}
          </p>
          <Button
            onClick={() => setShowEncouragement(!showEncouragement)}
            variant="outline"
            size="sm"
          >
            Nova Motivação
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}