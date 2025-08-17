'use client'

import { useState } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { Check, Clock, Flag, Plus, Star, X, Edit3, Calendar } from 'lucide-react'
import { useAppStore } from '@/store'
import { Task } from '@/types'
import { Card, CardContent } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface TaskListProps {
  projectId?: string
  className?: string
}

interface TaskItemProps {
  task: Task
  index: number
  onEdit: (task: Task) => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onStartPomodoro: (taskId: string) => void
}

function TaskItem({ task, index, onEdit, onToggle, onDelete, onStartPomodoro }: TaskItemProps) {
  const priorityColors = {
    baixa: 'border-l-green-500 bg-green-50',
    media: 'border-l-yellow-500 bg-yellow-50',
    alta: 'border-l-orange-500 bg-orange-50',
    urgente: 'border-l-red-500 bg-red-50'
  }

  const priorityIcons = {
    baixa: '🟢',
    media: '🟡',
    alta: '🟠',
    urgente: '🔴'
  }

  const isOverdue = task.due_date && new Date(task.due_date) < new Date()
  const isDueToday = task.due_date && format(new Date(task.due_date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={cn(
            'mb-3 transition-all duration-200',
            snapshot.isDragging && 'rotate-2 scale-105 shadow-2xl'
          )}
        >
          <Card
            className={cn(
              'border-l-4 transition-all duration-200 hover:shadow-md',
              priorityColors[task.priority],
              task.completed && 'opacity-60',
              isOverdue && !task.completed && 'ring-2 ring-red-400 ring-opacity-50',
              isDueToday && !task.completed && 'ring-2 ring-yellow-400 ring-opacity-50'
            )}
            padding="sm"
          >
            <CardContent className="p-0">
              <div className="flex items-start gap-3">
                {/* Drag Handle */}
                <div
                  {...provided.dragHandleProps}
                  className="mt-1 cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded"
                  tabIndex={0}
                  role="button"
                  aria-label={`Mover tarefa ${task.title}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      // Implementar navegação por teclado para drag-and-drop
                    }
                  }}
                >
                  <div className="w-2 h-2 bg-gray-400 rounded-full mb-1" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full" />
                </div>

                {/* Checkbox */}
                <button
                  onClick={() => onToggle(task.id)}
                  className={cn(
                    'mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200',
                    task.completed
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-gray-300 hover:border-green-400 focus:ring-2 focus:ring-green-500 focus:ring-offset-1'
                  )}
                  aria-label={task.completed ? 'Marcar como pendente' : 'Marcar como concluída'}
                >
                  {task.completed && <Check className="w-3 h-3" />}
                </button>

                {/* Task Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h3 className={cn(
                        'font-medium text-gray-900 break-words',
                        task.completed && 'line-through text-gray-500'
                      )}>
                        {task.title}
                      </h3>
                      
                      {task.description && (
                        <p className="text-sm text-gray-600 mt-1 break-words">
                          {task.description}
                        </p>
                      )}

                      {/* Tags */}
                      {task.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {task.tags.map(tag => (
                            <span
                              key={tag}
                              className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Metadata */}
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        {/* Priority */}
                        <div className="flex items-center gap-1">
                          <span>{priorityIcons[task.priority]}</span>
                          <span className="capitalize">{task.priority}</span>
                        </div>

                        {/* Due Date */}
                        {task.due_date && (
                          <div className={cn(
                            'flex items-center gap-1',
                            isOverdue && 'text-red-600 font-medium',
                            isDueToday && 'text-yellow-600 font-medium'
                          )}>
                            <Calendar className="w-3 h-3" />
                            <span>
                              {format(new Date(task.due_date), 'dd MMM', { locale: ptBR })}
                            </span>
                          </div>
                        )}

                        {/* Estimated Duration */}
                        {task.estimated_duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{task.estimated_duration}min</span>
                          </div>
                        )}
                      </div>

                      {/* Subtasks Progress */}
                      {task.subtasks.length > 0 && (
                        <div className="mt-2">
                          <div className="flex items-center gap-2 text-xs text-gray-600">
                            <span>
                              {task.subtasks.filter(st => st.completed).length}/{task.subtasks.length} subtarefas
                            </span>
                            <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 transition-all duration-300"
                                style={{
                                  width: `${(task.subtasks.filter(st => st.completed).length / task.subtasks.length) * 100}%`
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-1">
                      <Button
                        onClick={() => onStartPomodoro(task.id)}
                        variant="outline"
                        size="sm"
                        className="w-8 h-8 p-0"
                        title="Iniciar Pomodoro"
                      >
                        🍅
                      </Button>
                      
                      <Button
                        onClick={() => onEdit(task)}
                        variant="ghost"
                        size="sm"
                        className="w-8 h-8 p-0"
                        title="Editar tarefa"
                      >
                        <Edit3 className="w-3 h-3" />
                      </Button>
                      
                      <Button
                        onClick={() => onDelete(task.id)}
                        variant="ghost"
                        size="sm"
                        className="w-8 h-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Excluir tarefa"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Draggable>
  )
}

export default function TaskList({ projectId, className }: TaskListProps) {
  const { tasks, reorderTasks, updateTask, deleteTask } = useAppStore()
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [showAddTask, setShowAddTask] = useState(false)

  // Filter tasks by project if specified
  const filteredTasks = projectId 
    ? tasks.filter(task => task.project_id === projectId)
    : tasks

  // Sort tasks: incomplete first, then by priority, then by position
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1
    }
    
    const priorityOrder = { urgente: 0, alta: 1, media: 2, baixa: 3 }
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    }
    
    return a.position - b.position
  })

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return

    const sourceIndex = result.source.index
    const destinationIndex = result.destination.index

    if (sourceIndex === destinationIndex) return

    reorderTasks(sourceIndex, destinationIndex)
  }

  const handleToggleTask = (id: string) => {
    const task = tasks.find(t => t.id === id)
    if (task) {
      updateTask(id, { 
        completed: !task.completed,
        updated_at: new Date().toISOString()
      })
      
      // Award points for completion
      if (!task.completed) {
        // This would trigger gamification logic
      }
    }
  }

  const handleStartPomodoro = (taskId: string) => {
    // This would open the Pomodoro timer with the specific task
    console.log('Starting Pomodoro for task:', taskId)
  }

  const completedCount = filteredTasks.filter(task => task.completed).length
  const totalCount = filteredTasks.length
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  return (
    <div className={cn('w-full', className)}>
      {/* Header with progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            {projectId ? 'Tarefas do Projeto' : 'Minhas Tarefas'}
          </h2>
          
          <Button
            onClick={() => setShowAddTask(true)}
            variant="primary"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Tarefa
          </Button>
        </div>

        {/* Progress indicator */}
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Progresso Diário
            </span>
            <span className="text-sm text-gray-600">
              {completedCount}/{totalCount} concluídas
            </span>
          </div>
          
          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          
          {progressPercentage === 100 && totalCount > 0 && (
            <div className="mt-2 text-center">
              <span className="text-green-600 font-medium text-sm">
                🎉 Parabéns! Você completou todas as tarefas de hoje!
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Task List */}
      {sortedTasks.length === 0 ? (
        <Card className="text-center py-12" variant="outlined">
          <CardContent>
            <div className="text-gray-400 mb-4">
              <Star className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma tarefa encontrada
            </h3>
            <p className="text-gray-600 mb-4">
              Comece adicionando sua primeira tarefa para organizar seu dia!
            </p>
            <Button
              onClick={() => setShowAddTask(true)}
              variant="primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Primeira Tarefa
            </Button>
          </CardContent>
        </Card>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="task-list">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={cn(
                  'min-h-[200px] transition-all duration-200',
                  snapshot.isDraggingOver && 'bg-blue-50 rounded-lg'
                )}
              >
                {sortedTasks.map((task, index) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    index={index}
                    onEdit={setEditingTask}
                    onToggle={handleToggleTask}
                    onDelete={deleteTask}
                    onStartPomodoro={handleStartPomodoro}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* Accessibility Instructions */}
      <div className="mt-4 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
        <strong>Acessibilidade:</strong> Use Tab para navegar, Espaço para selecionar, 
        Enter para ativar ações. Para reordenar tarefas, use as teclas de seta após focar no handle de arrastar.
      </div>
    </div>
  )
}