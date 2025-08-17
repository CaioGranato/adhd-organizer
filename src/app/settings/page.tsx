'use client'

export const dynamic = 'force-dynamic';

import { useState } from 'react'
import { 
  Settings, 
  User, 
  Bell, 
  Clock, 
  Palette, 
  Shield, 
  Download, 
  Upload,
  Trash2,
  ExternalLink,
  Save,
  RotateCcw
} from 'lucide-react'
import MainLayout from '@/components/layout/MainLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useAppStore } from '@/store'
import { DEFAULT_POMODORO_CONFIG } from '@/utils/pomodoro'
import { cn } from '@/utils/cn'

export default function SettingsPage() {
  const { user } = useAppStore()
  const [activeTab, setActiveTab] = useState('profile')
  const [hasChanges, setHasChanges] = useState(false)
  
  // Profile settings
  const [profileSettings, setProfileSettings] = useState({
    name: user?.name || '',
    email: user?.email || '',
    avatar_url: user?.avatar_url || ''
  })

  // Pomodoro settings
  const [pomodoroSettings, setPomodoroSettings] = useState({
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    sessionsBeforeLongBreak: 4,
    autoStart: false,
    soundEnabled: true,
    notificationsEnabled: true
  })

  // Theme settings
  const [themeSettings, setThemeSettings] = useState({
    theme: 'light' as 'light' | 'dark' | 'auto',
    fontSize: 'medium' as 'small' | 'medium' | 'large',
    reducedMotion: false,
    highContrast: false,
    colorScheme: 'blue' as 'blue' | 'green' | 'purple' | 'orange'
  })

  // Notification settings
  const [notificationSettings, setNotificationSettings] = useState({
    taskReminders: true,
    pomodoroAlerts: true,
    achievementNotifications: true,
    weeklyReports: true,
    breakReminders: true,
    overdueAlerts: true
  })

  // Gamification settings
  const [gamificationSettings, setGamificationSettings] = useState({
    enabled: true,
    showPoints: true,
    showAchievements: true,
    showStreak: true,
    celebrationAnimations: true,
    competitiveMode: false
  })

  const tabs = [
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'pomodoro', label: 'Pomodoro', icon: Clock },
    { id: 'theme', label: 'Aparência', icon: Palette },
    { id: 'notifications', label: 'Notificações', icon: Bell },
    { id: 'privacy', label: 'Privacidade', icon: Shield },
    { id: 'data', label: 'Dados', icon: Download }
  ]

  const handleSave = () => {
    // Here you would save settings to the backend
    console.log('Saving settings...', {
      profile: profileSettings,
      pomodoro: pomodoroSettings,
      theme: themeSettings,
      notifications: notificationSettings,
      gamification: gamificationSettings
    })
    setHasChanges(false)
  }

  const handleReset = () => {
    setPomodoroSettings({
      workDuration: DEFAULT_POMODORO_CONFIG.workDuration,
      shortBreakDuration: DEFAULT_POMODORO_CONFIG.shortBreakDuration,
      longBreakDuration: DEFAULT_POMODORO_CONFIG.longBreakDuration,
      sessionsBeforeLongBreak: DEFAULT_POMODORO_CONFIG.sessionsBeforeLongBreak,
      autoStart: DEFAULT_POMODORO_CONFIG.autoStart,
      soundEnabled: DEFAULT_POMODORO_CONFIG.soundEnabled,
      notificationsEnabled: true
    })
    setHasChanges(true)
  }

  const exportData = () => {
    // Export user data
    console.log('Exporting data...')
  }

  const importData = () => {
    // Import user data
    console.log('Importing data...')
  }

  const deleteAccount = () => {
    if (confirm('Tem certeza que deseja deletar sua conta? Esta ação não pode ser desfeita.')) {
      console.log('Deleting account...')
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">⚙️ Configurações</h1>
            <p className="text-gray-600 mt-1">
              Personalize sua experiência ADHD Organizer
            </p>
          </div>

          {hasChanges && (
            <div className="flex gap-2">
              <Button
                onClick={handleSave}
                variant="primary"
                className="flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Salvar Alterações
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-2">
                <nav className="space-y-1">
                  {tabs.map(tab => {
                    const Icon = tab.icon
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          'w-full flex items-center gap-3 px-3 py-2 text-left rounded-lg transition-colors',
                          activeTab === tab.id
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'text-gray-700 hover:bg-gray-50'
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    )
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Profile Settings */}
            {activeTab === 'profile' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Informações do Perfil
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nome
                      </label>
                      <input
                        type="text"
                        value={profileSettings.name}
                        onChange={(e) => {
                          setProfileSettings(prev => ({ ...prev, name: e.target.value }))
                          setHasChanges(true)
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Seu nome"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={profileSettings.email}
                        onChange={(e) => {
                          setProfileSettings(prev => ({ ...prev, email: e.target.value }))
                          setHasChanges(true)
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="seu@email.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Foto do Perfil
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full flex items-center justify-center">
                        <User className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <Button variant="outline" size="sm">
                          Alterar Foto
                        </Button>
                        <p className="text-xs text-gray-500 mt-1">
                          JPG, PNG ou GIF até 2MB
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Pomodoro Settings */}
            {activeTab === 'pomodoro' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Configurações do Pomodoro
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Sessão de Foco (minutos)
                      </label>
                      <input
                        type="number"
                        min="5"
                        max="60"
                        value={pomodoroSettings.workDuration}
                        onChange={(e) => {
                          setPomodoroSettings(prev => ({ ...prev, workDuration: parseInt(e.target.value) }))
                          setHasChanges(true)
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pausa Curta (minutos)
                      </label>
                      <input
                        type="number"
                        min="2"
                        max="15"
                        value={pomodoroSettings.shortBreakDuration}
                        onChange={(e) => {
                          setPomodoroSettings(prev => ({ ...prev, shortBreakDuration: parseInt(e.target.value) }))
                          setHasChanges(true)
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pausa Longa (minutos)
                      </label>
                      <input
                        type="number"
                        min="10"
                        max="30"
                        value={pomodoroSettings.longBreakDuration}
                        onChange={(e) => {
                          setPomodoroSettings(prev => ({ ...prev, longBreakDuration: parseInt(e.target.value) }))
                          setHasChanges(true)
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Iniciar próxima sessão automaticamente
                        </label>
                        <p className="text-xs text-gray-500">
                          Inicia a próxima sessão após 3 segundos
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={pomodoroSettings.autoStart}
                        onChange={(e) => {
                          setPomodoroSettings(prev => ({ ...prev, autoStart: e.target.checked }))
                          setHasChanges(true)
                        }}
                        className="rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Sons de notificação
                        </label>
                        <p className="text-xs text-gray-500">
                          Tocar sons ao iniciar e finalizar sessões
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={pomodoroSettings.soundEnabled}
                        onChange={(e) => {
                          setPomodoroSettings(prev => ({ ...prev, soundEnabled: e.target.checked }))
                          setHasChanges(true)
                        }}
                        className="rounded"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      onClick={handleReset}
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Restaurar Padrões
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Theme Settings */}
            {activeTab === 'theme' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="w-5 h-5" />
                    Aparência e Acessibilidade
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Tema
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['light', 'dark', 'auto'] as const).map(theme => (
                        <button
                          key={theme}
                          onClick={() => {
                            setThemeSettings(prev => ({ ...prev, theme }))
                            setHasChanges(true)
                          }}
                          className={cn(
                            'p-4 border-2 rounded-lg text-center transition-colors',
                            themeSettings.theme === theme
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          )}
                        >
                          <div className="text-2xl mb-2">
                            {theme === 'light' && '☀️'}
                            {theme === 'dark' && '🌙'}
                            {theme === 'auto' && '🔄'}
                          </div>
                          <div className="text-sm font-medium">
                            {theme === 'light' && 'Claro'}
                            {theme === 'dark' && 'Escuro'}
                            {theme === 'auto' && 'Automático'}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Tamanho da Fonte
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['small', 'medium', 'large'] as const).map(size => (
                        <button
                          key={size}
                          onClick={() => {
                            setThemeSettings(prev => ({ ...prev, fontSize: size }))
                            setHasChanges(true)
                          }}
                          className={cn(
                            'p-3 border-2 rounded-lg text-center transition-colors',
                            themeSettings.fontSize === size
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300',
                            size === 'small' && 'text-sm',
                            size === 'medium' && 'text-base',
                            size === 'large' && 'text-lg'
                          )}
                        >
                          {size === 'small' && 'Pequena'}
                          {size === 'medium' && 'Média'}
                          {size === 'large' && 'Grande'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Movimento reduzido
                        </label>
                        <p className="text-xs text-gray-500">
                          Reduz animações para usuários sensíveis ao movimento
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={themeSettings.reducedMotion}
                        onChange={(e) => {
                          setThemeSettings(prev => ({ ...prev, reducedMotion: e.target.checked }))
                          setHasChanges(true)
                        }}
                        className="rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Alto contraste
                        </label>
                        <p className="text-xs text-gray-500">
                          Melhora a legibilidade para usuários com deficiência visual
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={themeSettings.highContrast}
                        onChange={(e) => {
                          setThemeSettings(prev => ({ ...prev, highContrast: e.target.checked }))
                          setHasChanges(true)
                        }}
                        className="rounded"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Notifications */}
            {activeTab === 'notifications' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    Notificações
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries({
                    taskReminders: 'Lembretes de tarefas',
                    pomodoroAlerts: 'Alertas do Pomodoro',
                    achievementNotifications: 'Notificações de conquistas',
                    weeklyReports: 'Relatórios semanais',
                    breakReminders: 'Lembretes de pausa',
                    overdueAlerts: 'Alertas de tarefas atrasadas'
                  }).map(([key, label]) => (
                    <div key={key} className="flex items-center justify-between">
                      <label className="text-sm font-medium text-gray-700">
                        {label}
                      </label>
                      <input
                        type="checkbox"
                        checked={notificationSettings[key as keyof typeof notificationSettings]}
                        onChange={(e) => {
                          setNotificationSettings(prev => ({ 
                            ...prev, 
                            [key]: e.target.checked 
                          }))
                          setHasChanges(true)
                        }}
                        className="rounded"
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Privacy */}
            {activeTab === 'privacy' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Privacidade e Segurança
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Analytics anônimos
                        </label>
                        <p className="text-xs text-gray-500">
                          Ajude a melhorar o app compartilhando dados anônimos de uso
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Gamificação
                        </label>
                        <p className="text-xs text-gray-500">
                          Mostrar pontos, níveis e conquistas
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={gamificationSettings.enabled}
                        onChange={(e) => {
                          setGamificationSettings(prev => ({ 
                            ...prev, 
                            enabled: e.target.checked 
                          }))
                          setHasChanges(true)
                        }}
                        className="rounded"
                      />
                    </div>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-medium text-yellow-900 mb-2">🔒 Seus Dados</h4>
                    <p className="text-sm text-yellow-800">
                      Todos os seus dados são criptografados e armazenados com segurança. 
                      Você pode exportar ou deletar seus dados a qualquer momento.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Data Management */}
            {activeTab === 'data' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Download className="w-5 h-5" />
                    Gerenciamento de Dados
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button
                      onClick={exportData}
                      variant="outline"
                      className="h-auto p-4 flex flex-col items-center gap-2"
                    >
                      <Download className="w-6 h-6" />
                      <div className="text-center">
                        <div className="font-medium">Exportar Dados</div>
                        <div className="text-sm text-gray-600">Download JSON</div>
                      </div>
                    </Button>

                    <Button
                      onClick={importData}
                      variant="outline"
                      className="h-auto p-4 flex flex-col items-center gap-2"
                    >
                      <Upload className="w-6 h-6" />
                      <div className="text-center">
                        <div className="font-medium">Importar Dados</div>
                        <div className="text-sm text-gray-600">Upload JSON</div>
                      </div>
                    </Button>
                  </div>

                  <div className="border-t pt-6">
                    <h4 className="font-medium text-gray-900 mb-4">Zona de Perigo</h4>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h5 className="font-medium text-red-900 mb-2">Deletar Conta</h5>
                      <p className="text-sm text-red-800 mb-4">
                        Esta ação é irreversível. Todos os seus dados serão permanentemente removidos.
                      </p>
                      <Button
                        onClick={deleteAccount}
                        variant="danger"
                        size="sm"
                        className="flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Deletar Conta
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  )
}