import { useEffect } from 'react'
import { useAppStore } from '@/store'
import { Task, Project, PomodoroSession, GameStats } from '@/types'

export function useMockData() {
  const { 
    tasks, 
    setTasks, 
    projects, 
    setProjects, 
    setPomodoroHistory, 
    setGameStats,
    setUser 
  } = useAppStore()

  useEffect(() => {
    // Only initialize if no data exists
    if (tasks.length === 0 && projects.length === 0) {
      initializeMockData()
    }
  }, [])

  const initializeMockData = () => {
    // Mock user
    const mockUser = {
      id: 'user-1',
      email: 'usuario@exemplo.com',
      name: 'Usuário Demo',
      avatar_url: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      preferences: {
        theme: 'light' as const,
        pomodoro_duration: 25,
        break_duration: 5,
        long_break_duration: 15,
        notifications_enabled: true,
        gamification_enabled: true,
        focus_sounds_enabled: true,
        language: 'pt-BR'
      }
    }

    // Mock projects
    const mockProjects: Project[] = [
      {
        id: 'project-1',
        name: '📚 Estudos',
        description: 'Atividades relacionadas aos estudos e aprendizado',
        color: '#3B82F6',
        user_id: 'user-1',
        created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
        tasks: []
      },
      {
        id: 'project-2',
        name: '💼 Trabalho',
        description: 'Tarefas profissionais e projetos corporativos',
        color: '#10B981',
        user_id: 'user-1',
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
        tasks: []
      },
      {
        id: 'project-3',
        name: '🏠 Pessoal',
        description: 'Atividades pessoais e casa',
        color: '#F59E0B',
        user_id: 'user-1',
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
        tasks: []
      }
    ]

    // Mock tasks
    const mockTasks: Task[] = [
      {
        id: 'task-1',
        title: 'Revisar apresentação para reunião',
        description: 'Atualizar slides e preparar pontos principais para discussão com a equipe',
        completed: false,
        priority: 'alta',
        estimated_duration: 45,
        due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        project_id: 'project-2',
        tags: ['reunião', 'apresentação'],
        user_id: 'user-1',
        position: 0,
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
        subtasks: [
          {
            id: 'subtask-1',
            title: 'Revisar dados financeiros',
            completed: true,
            task_id: 'task-1',
            position: 0
          },
          {
            id: 'subtask-2',
            title: 'Atualizar gráficos',
            completed: false,
            task_id: 'task-1',
            position: 1
          }
        ]
      },
      {
        id: 'task-2',
        title: 'Estudar React Hooks avançados',
        description: 'Focar em useCallback, useMemo e custom hooks',
        completed: true,
        priority: 'media',
        estimated_duration: 60,
        project_id: 'project-1',
        tags: ['react', 'javascript', 'hooks'],
        user_id: 'user-1',
        position: 1,
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        actual_duration: 55,
        subtasks: []
      },
      {
        id: 'task-3',
        title: 'Organizar armário do quarto',
        description: 'Separar roupas para doação e reorganizar por categoria',
        completed: false,
        priority: 'baixa',
        estimated_duration: 30,
        project_id: 'project-3',
        tags: ['organização', 'casa'],
        user_id: 'user-1',
        position: 2,
        created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
        subtasks: []
      },
      {
        id: 'task-4',
        title: 'Preparar relatório mensal',
        description: 'Compilar métricas de performance e resultados do mês',
        completed: false,
        priority: 'urgente',
        estimated_duration: 90,
        due_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        project_id: 'project-2',
        tags: ['relatório', 'urgente'],
        user_id: 'user-1',
        position: 3,
        created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
        subtasks: [
          {
            id: 'subtask-3',
            title: 'Coletar dados de vendas',
            completed: false,
            task_id: 'task-4',
            position: 0
          },
          {
            id: 'subtask-4',
            title: 'Analisar métricas de marketing',
            completed: false,
            task_id: 'task-4',
            position: 1
          },
          {
            id: 'subtask-5',
            title: 'Escrever conclusões',
            completed: false,
            task_id: 'task-4',
            position: 2
          }
        ]
      },
      {
        id: 'task-5',
        title: 'Ler artigo sobre ADHD e produtividade',
        description: 'Artigo recomendado sobre técnicas de foco para pessoas neurodivergentes',
        completed: true,
        priority: 'media',
        estimated_duration: 20,
        project_id: 'project-1',
        tags: ['adhd', 'produtividade', 'leitura'],
        user_id: 'user-1',
        position: 4,
        created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        actual_duration: 25,
        subtasks: []
      },
      {
        id: 'task-6',
        title: 'Fazer exercícios matinais',
        description: '15 minutos de alongamento e respiração',
        completed: true,
        priority: 'media',
        estimated_duration: 15,
        project_id: 'project-3',
        tags: ['saúde', 'exercício', 'manhã'],
        user_id: 'user-1',
        position: 5,
        created_at: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        actual_duration: 18,
        subtasks: []
      }
    ]

    // Mock pomodoro sessions
    const mockPomodoroSessions: PomodoroSession[] = [
      {
        id: 'pomodoro-1',
        user_id: 'user-1',
        task_id: 'task-2',
        start_time: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        end_time: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(),
        duration: 25,
        session_type: 'work',
        completed: true,
        notes: 'Boa sessão de foco estudando hooks'
      },
      {
        id: 'pomodoro-2',
        user_id: 'user-1',
        task_id: 'task-2',
        start_time: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        end_time: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString(),
        duration: 25,
        session_type: 'work',
        completed: true
      },
      {
        id: 'pomodoro-3',
        user_id: 'user-1',
        task_id: 'task-5',
        start_time: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString(),
        end_time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        duration: 25,
        session_type: 'work',
        completed: true
      },
      {
        id: 'pomodoro-4',
        user_id: 'user-1',
        start_time: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        end_time: new Date(Date.now() - 0.75 * 60 * 60 * 1000).toISOString(),
        duration: 15,
        session_type: 'work',
        completed: true,
        notes: 'Sessão curta para organização rápida'
      }
    ]

    // Mock game stats
    const mockGameStats: GameStats = {
      id: 'stats-1',
      user_id: 'user-1',
      points: 1250,
      level: 2,
      streak_days: 3,
      tasks_completed_today: 3,
      pomodoros_completed_today: 2,
      updated_at: new Date().toISOString(),
      last_activity_date: new Date().toISOString().split('T')[0],
      achievements: [
        {
          id: 'first-task',
          name: 'Primeiro Passo',
          description: 'Complete sua primeira tarefa',
          icon: '🎯',
          points: 50,
          unlocked: true,
          unlocked_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'early-bird',
          name: 'Madrugador',
          description: 'Complete uma tarefa antes das 8h',
          icon: '🌅',
          points: 100,
          unlocked: true,
          unlocked_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    }

    // Set all mock data
    setUser(mockUser)
    setProjects(mockProjects)
    setTasks(mockTasks)
    setPomodoroHistory(mockPomodoroSessions)
    setGameStats(mockGameStats)
  }

  return { initializeMockData }
}