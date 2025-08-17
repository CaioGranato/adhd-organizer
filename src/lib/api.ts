import { createClient } from './supabase'
import { Task, Project, PomodoroSession, GameStats, CalendarEvent } from '@/types'

const supabase = createClient()

// Tasks API
export const tasksApi = {
  async getAll(userId?: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        subtasks:subtasks(*)
      `)
      .order('position')
    
    if (error) throw error
    return data || []
  },

  async create(task: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'subtasks'>): Promise<Task> {
    const { data, error } = await supabase
      .from('tasks')
      .insert(task)
      .select(`
        *,
        subtasks:subtasks(*)
      `)
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: Partial<Task>): Promise<Task> {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        subtasks:subtasks(*)
      `)
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  async reorder(taskIds: string[]): Promise<void> {
    const updates = taskIds.map((id, index) => ({
      id,
      position: index
    }))

    for (const update of updates) {
      const { error } = await supabase
        .from('tasks')
        .update({ position: update.position })
        .eq('id', update.id)
      
      if (error) throw error
    }
  }
}

// Projects API
export const projectsApi = {
  async getAll(): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        tasks:tasks(*)
      `)
      .order('created_at')
    
    if (error) throw error
    return data || []
  },

  async create(project: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'tasks'>): Promise<Project> {
    const { data, error } = await supabase
      .from('projects')
      .insert(project)
      .select(`
        *,
        tasks:tasks(*)
      `)
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: Partial<Project>): Promise<Project> {
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        tasks:tasks(*)
      `)
      .single()
    
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Pomodoro Sessions API
export const pomodoroApi = {
  async getHistory(limit = 50): Promise<PomodoroSession[]> {
    const { data, error } = await supabase
      .from('pomodoro_sessions')
      .select('*')
      .order('start_time', { ascending: false })
      .limit(limit)
    
    if (error) throw error
    return data || []
  },

  async create(session: Omit<PomodoroSession, 'id'>): Promise<PomodoroSession> {
    const { data, error } = await supabase
      .from('pomodoro_sessions')
      .insert(session)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async update(id: string, updates: Partial<PomodoroSession>): Promise<PomodoroSession> {
    const { data, error } = await supabase
      .from('pomodoro_sessions')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getTodayStats(): Promise<{
    completed: number
    totalTime: number
    averageSession: number
  }> {
    const today = new Date().toISOString().split('T')[0]
    
    const { data, error } = await supabase
      .from('pomodoro_sessions')
      .select('duration, completed')
      .gte('start_time', `${today}T00:00:00`)
      .lt('start_time', `${today}T23:59:59`)
      .eq('completed', true)
      .eq('session_type', 'work')
    
    if (error) throw error
    
    const completed = data?.length || 0
    const totalTime = data?.reduce((sum: number, session: { duration: number }) => sum + session.duration, 0) || 0
    const averageSession = completed > 0 ? totalTime / completed : 0
    
    return { completed, totalTime, averageSession }
  }
}

// Game Stats API
export const gameStatsApi = {
  async getCurrent(): Promise<GameStats | null> {
    const { data, error } = await supabase
      .from('game_stats')
      .select(`
        *,
        achievements:user_achievements(
          achievement_id,
          unlocked_at,
          achievement:achievements(*)
        )
      `)
      .single()
    
    if (error && error.code !== 'PGRST116') throw error
    return data
  },

  async updatePoints(points: number): Promise<GameStats> {
    const current = await this.getCurrent()
    const newPoints = (current?.points || 0) + points
    const newLevel = Math.floor(newPoints / 1000) + 1
    
    const { data, error } = await supabase
      .from('game_stats')
      .upsert({
        user_id: (await supabase.auth.getUser()).data.user?.id,
        points: newPoints,
        level: newLevel,
        updated_at: new Date().toISOString()
      })
      .select(`
        *,
        achievements:user_achievements(
          achievement_id,
          unlocked_at,
          achievement:achievements(*)
        )
      `)
      .single()
    
    if (error) throw error
    return data
  },

  async updateStreak(): Promise<GameStats> {
    const current = await this.getCurrent()
    const today = new Date().toISOString().split('T')[0]
    const lastActivity = current?.last_activity_date
    
    let newStreak = current?.streak_days || 0
    
    // Check if this is a consecutive day
    if (lastActivity) {
      const lastDate = new Date(lastActivity)
      const todayDate = new Date(today)
      const diffTime = todayDate.getTime() - lastDate.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      
      if (diffDays === 1) {
        newStreak += 1
      } else if (diffDays > 1) {
        newStreak = 1 // Reset streak
      }
    } else {
      newStreak = 1
    }
    
    const { data, error } = await supabase
      .from('game_stats')
      .upsert({
        user_id: (await supabase.auth.getUser()).data.user?.id,
        streak_days: newStreak,
        last_activity_date: today,
        updated_at: new Date().toISOString()
      })
      .select(`
        *,
        achievements:user_achievements(
          achievement_id,
          unlocked_at,
          achievement:achievements(*)
        )
      `)
      .single()
    
    if (error) throw error
    return data
  },

  async unlockAchievement(achievementId: string): Promise<void> {
    const { error } = await supabase
      .from('user_achievements')
      .upsert({
        user_id: (await supabase.auth.getUser()).data.user?.id,
        achievement_id: achievementId,
        unlocked_at: new Date().toISOString()
      })
    
    if (error) throw error
  }
}

// Calendar Events API
export const calendarApi = {
  async getEvents(startDate: string, endDate: string): Promise<CalendarEvent[]> {
    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .gte('start_time', startDate)
      .lte('start_time', endDate)
      .order('start_time')
    
    if (error) throw error
    return data || []
  },

  async createEvent(event: Omit<CalendarEvent, 'id' | 'created_at' | 'updated_at'>): Promise<CalendarEvent> {
    const { data, error } = await supabase
      .from('calendar_events')
      .insert(event)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async updateEvent(id: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent> {
    const { data, error } = await supabase
      .from('calendar_events')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteEvent(id: string): Promise<void> {
    const { error } = await supabase
      .from('calendar_events')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Real-time subscriptions
export const subscriptions = {
  subscribeTasks(callback: (payload: unknown) => void) {
    return supabase
      .channel('tasks-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'tasks'
      }, callback)
      .subscribe()
  },

  subscribeGameStats(callback: (payload: unknown) => void) {
    return supabase
      .channel('game-stats-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'game_stats'
      }, callback)
      .subscribe()
  },

  subscribePomodoroSessions(callback: (payload: unknown) => void) {
    return supabase
      .channel('pomodoro-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'pomodoro_sessions'
      }, callback)
      .subscribe()
  }
}

// Auth helpers
export const authApi = {
  async signUp(email: string, password: string, name?: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name || ''
        }
      }
    })
    
    if (error) throw error
    return data
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    
    if (error) throw error
    return data
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return user
  },

  async getCurrentProfile() {
    const user = await this.getCurrentUser()
    if (!user) return null
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    
    if (error) throw error
    return data
  }
}