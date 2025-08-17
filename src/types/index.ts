export interface User {
  id: string;
  email: string;
  name?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  pomodoro_duration: number;
  break_duration: number;
  long_break_duration: number;
  notifications_enabled: boolean;
  gamification_enabled: boolean;
  focus_sounds_enabled: boolean;
  language: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'baixa' | 'media' | 'alta' | 'urgente';
  estimated_duration?: number;
  actual_duration?: number;
  due_date?: string;
  project_id?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  user_id: string;
  position: number;
  subtasks: SubTask[];
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  task_id: string;
  position: number;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  tasks: Task[];
}

export interface PomodoroSession {
  id: string;
  user_id: string;
  task_id?: string;
  start_time: string;
  end_time?: string;
  duration: number;
  session_type: 'work' | 'short_break' | 'long_break';
  completed: boolean;
  notes?: string;
}

export interface GameStats {
  id: string;
  user_id: string;
  points: number;
  level: number;
  streak_days: number;
  tasks_completed_today: number;
  pomodoros_completed_today: number;
  achievements: Achievement[];
  updated_at: string;
  last_activity_date?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  unlocked: boolean;
  unlocked_at?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  all_day: boolean;
  calendar_id: string;
  user_id: string;
  task_id?: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationConfig {
  id: string;
  user_id: string;
  type: 'task_reminder' | 'pomodoro_break' | 'achievement' | 'streak';
  enabled: boolean;
  timing: number;
  message_template: string;
}

export interface FocusMode {
  active: boolean;
  start_time?: string;
  end_time?: string;
  blocked_sites: string[];
  current_task?: Task;
}