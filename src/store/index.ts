import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { Task, Project, PomodoroSession, GameStats, FocusMode, User } from '@/types'

interface AppState {
  // User State
  user: User | null
  setUser: (user: User | null) => void

  // Tasks State
  tasks: Task[]
  setTasks: (tasks: Task[]) => void
  addTask: (task: Task) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  reorderTasks: (startIndex: number, endIndex: number) => void

  // Projects State
  projects: Project[]
  setProjects: (projects: Project[]) => void
  addProject: (project: Project) => void
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void

  // Pomodoro State
  currentPomodoro: PomodoroSession | null
  setCurrentPomodoro: (session: PomodoroSession | null) => void
  pomodoroHistory: PomodoroSession[]
  setPomodoroHistory: (history: PomodoroSession[]) => void

  // Game Stats State
  gameStats: GameStats | null
  setGameStats: (stats: GameStats | null) => void
  updatePoints: (points: number) => void
  incrementStreak: () => void

  // Focus Mode State
  focusMode: FocusMode
  setFocusMode: (mode: Partial<FocusMode>) => void
  startFocusMode: (task?: Task) => void
  endFocusMode: () => void

  // UI State
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  activeView: 'tasks' | 'pomodoro' | 'calendar' | 'stats'
  setActiveView: (view: 'tasks' | 'pomodoro' | 'calendar' | 'stats') => void
  loading: boolean
  setLoading: (loading: boolean) => void
}

export const useAppStore = create<AppState>()(
  immer((set, get) => ({
    // User State
    user: null,
    setUser: (user) => set((state) => {
      state.user = user
    }),

    // Tasks State
    tasks: [],
    setTasks: (tasks) => set((state) => {
      state.tasks = tasks
    }),
    addTask: (task) => set((state) => {
      state.tasks.push(task)
    }),
    updateTask: (id, updates) => set((state) => {
      const taskIndex = state.tasks.findIndex(t => t.id === id)
      if (taskIndex !== -1) {
        Object.assign(state.tasks[taskIndex], updates)
      }
    }),
    deleteTask: (id) => set((state) => {
      state.tasks = state.tasks.filter(t => t.id !== id)
    }),
    reorderTasks: (startIndex, endIndex) => set((state) => {
      const [removed] = state.tasks.splice(startIndex, 1)
      state.tasks.splice(endIndex, 0, removed)
      
      // Update positions
      state.tasks.forEach((task, index) => {
        task.position = index
      })
    }),

    // Projects State
    projects: [],
    setProjects: (projects) => set((state) => {
      state.projects = projects
    }),
    addProject: (project) => set((state) => {
      state.projects.push(project)
    }),
    updateProject: (id, updates) => set((state) => {
      const projectIndex = state.projects.findIndex(p => p.id === id)
      if (projectIndex !== -1) {
        Object.assign(state.projects[projectIndex], updates)
      }
    }),
    deleteProject: (id) => set((state) => {
      state.projects = state.projects.filter(p => p.id !== id)
    }),

    // Pomodoro State
    currentPomodoro: null,
    setCurrentPomodoro: (session) => set((state) => {
      state.currentPomodoro = session
    }),
    pomodoroHistory: [],
    setPomodoroHistory: (history) => set((state) => {
      state.pomodoroHistory = history
    }),

    // Game Stats State
    gameStats: null,
    setGameStats: (stats) => set((state) => {
      state.gameStats = stats
    }),
    updatePoints: (points) => set((state) => {
      if (state.gameStats) {
        state.gameStats.points += points
        // Calculate level based on points
        state.gameStats.level = Math.floor(state.gameStats.points / 1000) + 1
      }
    }),
    incrementStreak: () => set((state) => {
      if (state.gameStats) {
        state.gameStats.streak_days += 1
      }
    }),

    // Focus Mode State
    focusMode: {
      active: false,
      blocked_sites: ['facebook.com', 'twitter.com', 'instagram.com', 'tiktok.com']
    },
    setFocusMode: (mode) => set((state) => {
      Object.assign(state.focusMode, mode)
    }),
    startFocusMode: (task) => set((state) => {
      state.focusMode.active = true
      state.focusMode.start_time = new Date().toISOString()
      state.focusMode.current_task = task
    }),
    endFocusMode: () => set((state) => {
      state.focusMode.active = false
      state.focusMode.end_time = new Date().toISOString()
      state.focusMode.current_task = undefined
    }),

    // UI State
    sidebarOpen: true,
    setSidebarOpen: (open) => set((state) => {
      state.sidebarOpen = open
    }),
    activeView: 'tasks',
    setActiveView: (view) => set((state) => {
      state.activeView = view
    }),
    loading: false,
    setLoading: (loading) => set((state) => {
      state.loading = loading
    }),
  }))
)