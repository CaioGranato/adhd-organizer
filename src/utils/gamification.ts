import { Achievement } from '@/types'

export const POINTS = {
  TASK_COMPLETED: 10,
  POMODORO_COMPLETED: 25,
  DAILY_STREAK: 50,
  WEEKLY_GOAL: 100,
  QUICK_TASK: 5, // Tarefas completadas em menos de 5 minutos
  FOCUS_SESSION: 30, // Sessão de foco sem distrações
} as const

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-task',
    name: 'Primeiro Passo',
    description: 'Complete sua primeira tarefa',
    icon: '🎯',
    points: 50,
    unlocked: false
  },
  {
    id: 'streak-7',
    name: 'Semana Produtiva',
    description: 'Mantenha uma sequência de 7 dias',
    icon: '🔥',
    points: 200,
    unlocked: false
  },
  {
    id: 'pomodoro-master',
    name: 'Mestre do Pomodoro',
    description: 'Complete 25 sessões de Pomodoro',
    icon: '🍅',
    points: 300,
    unlocked: false
  },
  {
    id: 'early-bird',
    name: 'Madrugador',
    description: 'Complete uma tarefa antes das 8h',
    icon: '🌅',
    points: 100,
    unlocked: false
  },
  {
    id: 'night-owl',
    name: 'Coruja Noturna',
    description: 'Complete uma tarefa depois das 22h',
    icon: '🦉',
    points: 100,
    unlocked: false
  },
  {
    id: 'speed-demon',
    name: 'Velocista',
    description: 'Complete 10 tarefas em menos de 5 minutos cada',
    icon: '⚡',
    points: 150,
    unlocked: false
  },
  {
    id: 'focused-mind',
    name: 'Mente Focada',
    description: 'Complete uma sessão de foco de 2 horas sem pausas',
    icon: '🧠',
    points: 250,
    unlocked: false
  },
  {
    id: 'task-crusher',
    name: 'Destruidor de Tarefas',
    description: 'Complete 100 tarefas',
    icon: '💪',
    points: 500,
    unlocked: false
  }
]

export function calculateLevel(points: number): number {
  return Math.floor(points / 1000) + 1
}

export function getPointsForNextLevel(currentPoints: number): number {
  const currentLevel = calculateLevel(currentPoints)
  const nextLevelThreshold = currentLevel * 1000
  return nextLevelThreshold - currentPoints
}

export function checkAchievements(
  stats: { achievements?: Achievement[] },
  recentActivity: {
    tasksCompleted: number
    pomodorosCompleted: number
    streakDays: number
    quickTasks: number
    focusSessions: number
  }
): Achievement[] {
  const newAchievements: Achievement[] = []

  ACHIEVEMENTS.forEach(achievement => {
    if (achievement.unlocked) return

    let shouldUnlock = false

    switch (achievement.id) {
      case 'first-task':
        shouldUnlock = recentActivity.tasksCompleted >= 1
        break
      case 'streak-7':
        shouldUnlock = recentActivity.streakDays >= 7
        break
      case 'pomodoro-master':
        shouldUnlock = recentActivity.pomodorosCompleted >= 25
        break
      case 'speed-demon':
        shouldUnlock = recentActivity.quickTasks >= 10
        break
      case 'focused-mind':
        shouldUnlock = recentActivity.focusSessions >= 1
        break
      case 'task-crusher':
        shouldUnlock = recentActivity.tasksCompleted >= 100
        break
    }

    if (shouldUnlock) {
      newAchievements.push({
        ...achievement,
        unlocked: true,
        unlocked_at: new Date().toISOString()
      })
    }
  })

  return newAchievements
}

export function getRandomEncouragement(): string {
  const encouragements = [
    "Você está indo muito bem! 🌟",
    "Cada pequeno passo conta! 👣",
    "Seu foco está ficando mais forte! 💪",
    "Continue assim, você é incrível! ✨",
    "Mais uma tarefa conquistada! 🎯",
    "Sua consistência é inspiradora! 🔥",
    "Você está construindo ótimos hábitos! 🏗️",
    "Seu progresso é notável! 📈",
    "Mantenha o ritmo, campeão! 🏆",
    "Cada momento de foco vale a pena! ⭐"
  ]
  
  return encouragements[Math.floor(Math.random() * encouragements.length)]
}