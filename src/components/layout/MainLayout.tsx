'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { 
  Menu, 
  X, 
  Home, 
  CheckSquare, 
  Clock, 
  Calendar, 
  BarChart3, 
  Settings, 
  User,
  LogOut,
  Brain,
  Zap
} from 'lucide-react'
import { useAppStore } from '@/store'
import { authApi } from '@/lib/api'
import Button from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { cn } from '@/utils/cn'

interface MainLayoutProps {
  children: React.ReactNode
}

interface NavigationItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  description: string
  color: string
}

const navigation: NavigationItem[] = [
  {
    name: 'Dashboard',
    href: '/',
    icon: Home,
    description: 'Visão geral do seu dia',
    color: 'text-blue-600'
  },
  {
    name: 'Tarefas',
    href: '/tasks',
    icon: CheckSquare,
    description: 'Organize suas atividades',
    color: 'text-green-600'
  },
  {
    name: 'Pomodoro',
    href: '/pomodoro',
    icon: Clock,
    description: 'Sessões de foco',
    color: 'text-red-600'
  },
  {
    name: 'Calendário',
    href: '/calendar',
    icon: Calendar,
    description: 'Eventos e prazos',
    color: 'text-purple-600'
  },
  {
    name: 'Estatísticas',
    href: '/stats',
    icon: BarChart3,
    description: 'Acompanhe seu progresso',
    color: 'text-orange-600'
  }
]

export default function MainLayout({ children }: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { user, setUser, focusMode } = useAppStore()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const loadUser = async () => {
      try {
        const { createClient } = await import('@/lib/supabase')
        const supabase = createClient()
        
        const { data: { user } } = await supabase.auth.getUser()
        
        if (user) {
          setUser({
            id: user.id,
            email: user.email || '',
            name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'Usuário',
            avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture,
            created_at: user.created_at,
            updated_at: user.updated_at,
            preferences: {
              theme: 'light',
              pomodoro_duration: 25,
              break_duration: 5,
              long_break_duration: 15,
              notifications_enabled: true,
              gamification_enabled: true,
              focus_sounds_enabled: true,
              language: 'pt-BR'
            }
          })
        } else {
          // Não há usuário autenticado, redirecionar para login
          router.push('/auth/signin')
        }
      } catch (error) {
        console.error('Error loading user:', error)
        router.push('/auth/signin')
      }
    }

    loadUser()

    // Listen for auth changes
    const { createClient } = require('@/lib/supabase')
    const supabase = createClient()
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT' || !session) {
          setUser(null)
          router.push('/auth/signin')
        } else if (event === 'SIGNED_IN' && session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Usuário',
            avatar_url: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture,
            created_at: session.user.created_at,
            updated_at: session.user.updated_at,
            preferences: {
              theme: 'light',
              pomodoro_duration: 25,
              break_duration: 5,
              long_break_duration: 15,
              notifications_enabled: true,
              gamification_enabled: true,
              focus_sounds_enabled: true,
              language: 'pt-BR'
            }
          })
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [setUser, router])

  const handleSignOut = async () => {
    try {
      const { createClient } = await import('@/lib/supabase')
      const supabase = createClient()
      await supabase.auth.signOut()
      setUser(null)
      router.push('/auth/signin')
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  // Focus mode overlay
  if (focusMode.active) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="text-6xl">🧠</div>
          <h1 className="text-4xl font-bold">Modo Foco Ativo</h1>
          <p className="text-xl text-gray-300">
            {focusMode.current_task ? 
              `Trabalhando em: ${focusMode.current_task.title}` : 
              'Concentre-se na sua tarefa atual'
            }
          </p>
          <div className="text-gray-400">
            Iniciado às {focusMode.start_time ? 
              new Date(focusMode.start_time).toLocaleTimeString() : 
              'agora'
            }
          </div>
          <Button
            onClick={() => useAppStore.getState().endFocusMode()}
            variant="outline"
            className="border-white text-white hover:bg-white hover:text-gray-900"
          >
            Finalizar Foco
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden bg-gray-600 bg-opacity-75"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        'fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 bg-gradient-to-r from-blue-600 to-purple-600">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-xl font-bold text-white">
                ADHD Organizer
              </span>
            </div>
            
            <Button
              onClick={() => setSidebarOpen(false)}
              variant="ghost"
              size="sm"
              className="lg:hidden text-white hover:bg-white/20"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon
              
              return (
                <Button
                  key={item.name}
                  onClick={() => {
                    router.push(item.href)
                    setSidebarOpen(false)
                  }}
                  variant={isActive ? 'primary' : 'ghost'}
                  className={cn(
                    'w-full justify-start h-auto p-4 text-left',
                    !isActive && 'hover:bg-gray-100'
                  )}
                >
                  <div className="flex items-center gap-4">
                    <Icon className={cn(
                      'w-6 h-6',
                      isActive ? 'text-white' : item.color
                    )} />
                    <div className="flex-1">
                      <div className={cn(
                        'font-medium',
                        isActive ? 'text-white' : 'text-gray-900'
                      )}>
                        {item.name}
                      </div>
                      <div className={cn(
                        'text-sm',
                        isActive ? 'text-blue-100' : 'text-gray-500'
                      )}>
                        {item.description}
                      </div>
                    </div>
                  </div>
                </Button>
              )
            })}
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-gray-200">
            <div className="relative">
              <Button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                variant="ghost"
                className="w-full justify-start p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-900 truncate">
                      {user?.name || user?.email || 'Usuário'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {user?.email}
                    </div>
                  </div>
                </div>
              </Button>

              {/* User menu dropdown */}
              {userMenuOpen && (
                <Card className="absolute bottom-full left-0 right-0 mb-2 shadow-lg">
                  <div className="p-2">
                    <Button
                      onClick={() => {
                        router.push('/settings')
                        setUserMenuOpen(false)
                      }}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                    >
                      <Settings className="w-4 h-4 mr-3" />
                      Configurações
                    </Button>
                    
                    <Button
                      onClick={handleSignOut}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      Sair
                    </Button>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={cn(
        'lg:pl-72 flex flex-col min-h-screen transition-all duration-300'
      )}>
        {/* Top bar */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => setSidebarOpen(true)}
                variant="ghost"
                size="sm"
                className="lg:hidden"
              >
                <Menu className="w-5 h-5" />
              </Button>
              
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {navigation.find(item => item.href === pathname)?.name || 'ADHD Organizer'}
                </h1>
                <p className="text-sm text-gray-600">
                  {navigation.find(item => item.href === pathname)?.description || 'Organize sua vida de forma inteligente'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Focus mode toggle */}
              <Button
                onClick={() => useAppStore.getState().startFocusMode()}
                variant="outline"
                size="sm"
                className="hidden sm:flex"
              >
                <Zap className="w-4 h-4 mr-2" />
                Modo Foco
              </Button>

              {/* Notifications indicator */}
              <div className="relative">
                <div className="w-2 h-2 bg-red-500 rounded-full absolute -top-1 -right-1" />
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  🔔
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-4 px-6">
          <div className="text-center text-sm text-gray-500">
            <p>
              © 2024 ADHD Organizer - Desenvolvido com ❤️ para mentes neurodivergentes
            </p>
          </div>
        </footer>
      </div>

      {/* Keyboard shortcuts overlay */}
      <div className="fixed bottom-4 right-4 text-xs text-gray-400 bg-white p-2 rounded shadow-sm border">
        <div><kbd className="px-1 py-0.5 bg-gray-100 rounded">Ctrl+K</kbd> Buscar</div>
        <div><kbd className="px-1 py-0.5 bg-gray-100 rounded">Ctrl+N</kbd> Nova tarefa</div>
        <div><kbd className="px-1 py-0.5 bg-gray-100 rounded">Ctrl+F</kbd> Modo foco</div>
      </div>
    </div>
  )
}