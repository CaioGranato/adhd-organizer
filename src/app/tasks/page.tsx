'use client'

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Calendar, Clock, Flag } from 'lucide-react'
import MainLayout from '@/components/layout/MainLayout'
import TaskList from '@/components/adhd/TaskList'
import TaskModal from '@/components/adhd/TaskModal'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useAppStore } from '@/store'
import { Task } from '@/types'
import { cn } from '@/utils/cn'

export default function TasksPage() {
  const { tasks, projects, addTask } = useAppStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [priorityFilter, setPriorityFilter] = useState<string | null>(null)
  const [showCompleted, setShowCompleted] = useState(true)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')

  // Filter tasks based on search and filters
  const filteredTasks = tasks.filter(task => {
    // Search filter
    if (searchTerm && !task.title.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !task.description?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false
    }

    // Project filter
    if (selectedProject && task.project_id !== selectedProject) {
      return false
    }

    // Priority filter
    if (priorityFilter && task.priority !== priorityFilter) {
      return false
    }

    // Show completed filter
    if (!showCompleted && task.completed) {
      return false
    }

    return true
  })

  const handleCreateTask = () => {
    setModalMode('create')
    setEditingTask(null)
    setShowTaskModal(true)
  }

  const handleEditTask = (task: Task) => {
    setModalMode('edit')
    setEditingTask(task)
    setShowTaskModal(true)
  }

  const handleCloseModal = () => {
    setShowTaskModal(false)
    setEditingTask(null)
  }

  const taskStats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length,
    overdue: tasks.filter(t => !t.completed && t.due_date && new Date(t.due_date) < new Date()).length,
    today: tasks.filter(t => {
      if (!t.due_date) return false
      const today = new Date().toDateString()
      return new Date(t.due_date).toDateString() === today
    }).length
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Minhas Tarefas</h1>
            <p className="text-gray-600 mt-1">
              Organize e acompanhe suas atividades de forma inteligente
            </p>
          </div>
          
          <Button
            onClick={handleCreateTask}
            variant="primary"
            size="lg"
            className="flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Nova Tarefa
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-blue-600">{taskStats.total}</div>
              <div className="text-sm text-gray-600">Total</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-600">{taskStats.completed}</div>
              <div className="text-sm text-gray-600">Concluídas</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-orange-600">{taskStats.pending}</div>
              <div className="text-sm text-gray-600">Pendentes</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-red-600">{taskStats.overdue}</div>
              <div className="text-sm text-gray-600">Atrasadas</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-purple-600">{taskStats.today}</div>
              <div className="text-sm text-gray-600">Hoje</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Buscar tarefas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Project Filter */}
              <select
                value={selectedProject || ''}
                onChange={(e) => setSelectedProject(e.target.value || null)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Todos os projetos</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>

              {/* Priority Filter */}
              <select
                value={priorityFilter || ''}
                onChange={(e) => setPriorityFilter(e.target.value || null)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Todas as prioridades</option>
                <option value="urgente">🔴 Urgente</option>
                <option value="alta">🟠 Alta</option>
                <option value="media">🟡 Média</option>
                <option value="baixa">🟢 Baixa</option>
              </select>

              {/* Show Completed Toggle */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCompleted}
                  onChange={(e) => setShowCompleted(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-gray-700">Mostrar concluídas</span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Task Modal */}
        <TaskModal
          isOpen={showTaskModal}
          onClose={handleCloseModal}
          task={editingTask || undefined}
          mode={modalMode}
        />

        {/* Task List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>
                {filteredTasks.length} tarefa{filteredTasks.length !== 1 ? 's' : ''} 
                {searchTerm && ` encontrada${filteredTasks.length !== 1 ? 's' : ''} para "${searchTerm}"`}
              </span>
              {filteredTasks.length > 0 && (
                <span className="text-sm text-gray-500">
                  Arraste para reordenar
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredTasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  {searchTerm || selectedProject || priorityFilter ? (
                    <Filter className="w-12 h-12 mx-auto" />
                  ) : (
                    <Plus className="w-12 h-12 mx-auto" />
                  )}
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm || selectedProject || priorityFilter 
                    ? 'Nenhuma tarefa encontrada' 
                    : 'Nenhuma tarefa ainda'
                  }
                </h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm || selectedProject || priorityFilter
                    ? 'Tente ajustar os filtros ou criar uma nova tarefa.'
                    : 'Comece criando sua primeira tarefa para organizar seu dia!'
                  }
                </p>
                {!searchTerm && !selectedProject && !priorityFilter && (
                  <Button
                    onClick={handleCreateTask}
                    variant="primary"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Criar Primeira Tarefa
                  </Button>
                )}
              </div>
            ) : (
              <div>
                {/* Show tasks with override to display only filtered tasks */}
                <div className="space-y-3">
                  {filteredTasks.map((task, index) => (
                    <div
                      key={task.id}
                      className={cn(
                        'group p-4 border border-gray-200 rounded-lg bg-white hover:shadow-md transition-all duration-200',
                        task.completed && 'opacity-60'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => {
                            const { updateTask } = useAppStore.getState()
                            updateTask(task.id, { 
                              completed: !task.completed,
                              updated_at: new Date().toISOString()
                            })
                          }}
                          className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <h3 className={cn(
                            'font-medium text-gray-900',
                            task.completed && 'line-through text-gray-500'
                          )}>
                            {task.title}
                          </h3>
                          {task.description && (
                            <p className="text-sm text-gray-600 mt-1">
                              {task.description}
                            </p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            <span className={cn(
                              'px-2 py-1 rounded-full text-xs font-medium',
                              task.priority === 'urgente' && 'bg-red-100 text-red-800',
                              task.priority === 'alta' && 'bg-orange-100 text-orange-800',
                              task.priority === 'media' && 'bg-yellow-100 text-yellow-800',
                              task.priority === 'baixa' && 'bg-green-100 text-green-800'
                            )}>
                              {task.priority}
                            </span>
                            {task.estimated_duration && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {task.estimated_duration}min
                              </span>
                            )}
                            {task.due_date && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(task.due_date).toLocaleDateString('pt-BR')}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Action buttons */}
                        <div className="flex gap-1">
                          <Button
                            onClick={() => handleEditTask(task)}
                            variant="ghost"
                            size="sm"
                            className="w-8 h-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ✏️
                          </Button>
                          <Button
                            onClick={() => {
                              if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
                                const { deleteTask } = useAppStore.getState()
                                deleteTask(task.id)
                              }
                            }}
                            variant="ghost"
                            size="sm"
                            className="w-8 h-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-red-600 hover:text-red-700"
                          >
                            🗑️
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}