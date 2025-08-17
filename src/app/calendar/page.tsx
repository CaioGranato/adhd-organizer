'use client'

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react'
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  MapPin,
  Users,
  Bell,
  ExternalLink
} from 'lucide-react'
import MainLayout from '@/components/layout/MainLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useAppStore } from '@/store'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/utils/cn'

interface CalendarEvent {
  id: string
  title: string
  description?: string
  start_time: string
  end_time: string
  all_day: boolean
  color: string
  type: 'task' | 'event' | 'pomodoro'
}

export default function CalendarPage() {
  const { tasks, pomodoroHistory } = useAppStore()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showNewEventForm, setShowNewEventForm] = useState(false)
  const [view, setView] = useState<'month' | 'week' | 'day'>('month')

  // Generate calendar days
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Convert tasks and pomodoros to calendar events
  const calendarEvents: CalendarEvent[] = [
    // Tasks with due dates
    ...tasks
      .filter(task => task.due_date)
      .map(task => ({
        id: `task-${task.id}`,
        title: task.title,
        description: task.description,
        start_time: task.due_date!,
        end_time: task.due_date!,
        all_day: !task.due_date!.includes('T'),
        color: task.completed ? 'green' : 
               task.priority === 'urgente' ? 'red' :
               task.priority === 'alta' ? 'orange' :
               task.priority === 'media' ? 'yellow' : 'blue',
        type: 'task' as const
      })),
    
    // Pomodoro sessions
    ...pomodoroHistory
      .filter(session => session.completed && session.session_type === 'work')
      .map(session => ({
        id: `pomodoro-${session.id}`,
        title: `🍅 Sessão de Foco`,
        description: session.notes,
        start_time: session.start_time,
        end_time: session.end_time || session.start_time,
        all_day: false,
        color: 'red',
        type: 'pomodoro' as const
      }))
  ]

  // Get events for a specific date
  const getEventsForDate = (date: Date) => {
    return calendarEvents.filter(event => {
      const eventDate = new Date(event.start_time)
      return isSameDay(eventDate, date)
    })
  }

  // Get events for selected date
  const selectedDateEvents = getEventsForDate(selectedDate)

  // Navigation
  const goToPreviousMonth = () => setCurrentDate(subMonths(currentDate, 1))
  const goToNextMonth = () => setCurrentDate(addMonths(currentDate, 1))
  const goToToday = () => {
    setCurrentDate(new Date())
    setSelectedDate(new Date())
  }

  // Upcoming events (next 7 days)
  const upcomingEvents = calendarEvents
    .filter(event => {
      const eventDate = new Date(event.start_time)
      const today = new Date()
      const nextWeek = new Date()
      nextWeek.setDate(today.getDate() + 7)
      return eventDate >= today && eventDate <= nextWeek
    })
    .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
    .slice(0, 5)

  const formatEventTime = (event: CalendarEvent) => {
    if (event.all_day) return 'Dia todo'
    const start = new Date(event.start_time)
    const end = new Date(event.end_time)
    return `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">📅 Calendário</h1>
            <p className="text-gray-600 mt-1">
              Visualize suas tarefas, prazos e sessões de foco
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setShowNewEventForm(true)}
              variant="outline"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Novo Evento
            </Button>
            
            <Button
              onClick={goToToday}
              variant="outline"
              size="sm"
            >
              Hoje
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Calendar */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5" />
                    {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
                  </CardTitle>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={goToPreviousMonth}
                      variant="ghost"
                      size="sm"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={goToNextMonth}
                      variant="ghost"
                      size="sm"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1 mb-4">
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                    <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                      {day}
                    </div>
                  ))}
                </div>
                
                <div className="grid grid-cols-7 gap-1">
                  {/* Previous month padding */}
                  {Array.from({ length: monthStart.getDay() }).map((_, index) => (
                    <div key={`padding-${index}`} className="p-2 h-24" />
                  ))}
                  
                  {/* Calendar days */}
                  {calendarDays.map(day => {
                    const dayEvents = getEventsForDate(day)
                    const isSelected = isSameDay(day, selectedDate)
                    const isCurrentDay = isToday(day)
                    
                    return (
                      <button
                        key={day.toISOString()}
                        onClick={() => setSelectedDate(day)}
                        className={cn(
                          'p-2 h-24 border border-gray-100 hover:bg-gray-50 text-left transition-colors',
                          isSelected && 'bg-blue-50 border-blue-200',
                          isCurrentDay && 'bg-blue-100 border-blue-300 font-semibold',
                          !isSameMonth(day, currentDate) && 'text-gray-400'
                        )}
                      >
                        <div className="text-sm mb-1">
                          {format(day, 'd')}
                        </div>
                        
                        {/* Event indicators */}
                        <div className="space-y-1">
                          {dayEvents.slice(0, 2).map(event => (
                            <div
                              key={event.id}
                              className={cn(
                                'text-xs p-1 rounded truncate',
                                event.color === 'red' && 'bg-red-100 text-red-800',
                                event.color === 'orange' && 'bg-orange-100 text-orange-800',
                                event.color === 'yellow' && 'bg-yellow-100 text-yellow-800',
                                event.color === 'green' && 'bg-green-100 text-green-800',
                                event.color === 'blue' && 'bg-blue-100 text-blue-800'
                              )}
                            >
                              {event.title}
                            </div>
                          ))}
                          {dayEvents.length > 2 && (
                            <div className="text-xs text-gray-500">
                              +{dayEvents.length - 2} mais
                            </div>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Selected Date Events */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {format(selectedDate, "d 'de' MMMM", { locale: ptBR })}
                  {isToday(selectedDate) && (
                    <span className="ml-2 text-sm font-normal text-blue-600">(Hoje)</span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedDateEvents.length === 0 ? (
                  <div className="text-center py-6 text-gray-500">
                    <CalendarIcon className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-sm">Nenhum evento neste dia</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedDateEvents.map(event => (
                      <div
                        key={event.id}
                        className={cn(
                          'p-3 rounded-lg border',
                          event.color === 'red' && 'bg-red-50 border-red-200',
                          event.color === 'orange' && 'bg-orange-50 border-orange-200',
                          event.color === 'yellow' && 'bg-yellow-50 border-yellow-200',
                          event.color === 'green' && 'bg-green-50 border-green-200',
                          event.color === 'blue' && 'bg-blue-50 border-blue-200'
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 text-sm">
                              {event.title}
                            </h4>
                            <p className="text-xs text-gray-600 mt-1">
                              {formatEventTime(event)}
                            </p>
                            {event.description && (
                              <p className="text-xs text-gray-700 mt-2">
                                {event.description}
                              </p>
                            )}
                          </div>
                          <div className="text-xs">
                            {event.type === 'task' && '📋'}
                            {event.type === 'pomodoro' && '🍅'}
                            {event.type === 'event' && '📅'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upcoming Events */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Próximos 7 Dias
                </CardTitle>
              </CardHeader>
              <CardContent>
                {upcomingEvents.length === 0 ? (
                  <div className="text-center py-6 text-gray-500">
                    <Clock className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-sm">Nenhum evento próximo</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingEvents.map(event => (
                      <div
                        key={event.id}
                        className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                        onClick={() => setSelectedDate(new Date(event.start_time))}
                      >
                        <div className={cn(
                          'w-3 h-3 rounded-full',
                          event.color === 'red' && 'bg-red-500',
                          event.color === 'orange' && 'bg-orange-500',
                          event.color === 'yellow' && 'bg-yellow-500',
                          event.color === 'green' && 'bg-green-500',
                          event.color === 'blue' && 'bg-blue-500'
                        )} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {event.title}
                          </p>
                          <p className="text-xs text-gray-600">
                            {format(new Date(event.start_time), "EEE, d MMM", { locale: ptBR })} - {formatEventTime(event)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Calendar Legend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Legenda</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded bg-red-500"></div>
                  <span>Tarefas urgentes / Pomodoros</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded bg-orange-500"></div>
                  <span>Tarefas de alta prioridade</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded bg-yellow-500"></div>
                  <span>Tarefas de média prioridade</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded bg-blue-500"></div>
                  <span>Tarefas de baixa prioridade</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded bg-green-500"></div>
                  <span>Tarefas concluídas</span>
                </div>
              </CardContent>
            </Card>

            {/* Integration Notice */}
            <Card className="bg-purple-50 border-purple-200">
              <CardHeader>
                <CardTitle className="text-purple-900 text-sm">
                  🔗 Integrações
                </CardTitle>
              </CardHeader>
              <CardContent className="text-purple-800">
                <p className="text-sm mb-3">
                  Sincronize com seus calendários externos:
                </p>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-purple-700 border-purple-300 hover:bg-purple-100"
                    disabled
                  >
                    <ExternalLink className="w-3 h-3 mr-2" />
                    Google Calendar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-purple-700 border-purple-300 hover:bg-purple-100"
                    disabled
                  >
                    <ExternalLink className="w-3 h-3 mr-2" />
                    Apple Calendar
                  </Button>
                </div>
                <p className="text-xs text-purple-600 mt-2">
                  Em desenvolvimento
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}