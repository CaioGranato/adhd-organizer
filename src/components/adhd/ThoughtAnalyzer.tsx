'use client'

import { useState } from 'react'
import { Brain, Send, Sparkles, Calendar, Target, Repeat, Square } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { useAppStore } from '@/store'
import { cn } from '@/utils/cn'

interface AnalyzedThought {
  original: string
  category: 'rotinas' | 'projetos' | 'tarefas' | 'estacionamento'
  priority: 'alta' | 'media' | 'baixa'
  actionPlan?: {
    steps: Array<{
      description: string
      duration: number
      reward: string
    }>
    startDate?: string
    estimatedCompletion?: string
  }
}

interface AnalysisResult {
  rotinas: AnalyzedThought[]
  projetos: AnalyzedThought[]
  tarefas: AnalyzedThought[]
  estacionamento: AnalyzedThought[]
  weeklyPlan: {
    [day: string]: Array<{
      type: 'rotina' | 'projeto' | 'tarefa'
      item: string
      duration: number
      time?: string
    }>
  }
  dailyPlan: Array<{
    time: string
    activity: string
    type: 'rotina' | 'projeto' | 'tarefa'
    duration: number
  }>
}

export default function ThoughtAnalyzer() {
  const [thoughts, setThoughts] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [showResult, setShowResult] = useState(false)
  
  const { addTask, addProject } = useAppStore()

  const analyzeThoughts = async () => {
    if (!thoughts.trim()) return

    setIsAnalyzing(true)
    
    try {
      const response = await fetch('/api/analyze-thoughts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ thoughts: thoughts.trim() })
      })

      if (!response.ok) {
        throw new Error('Erro ao analisar pensamentos')
      }

      const result: AnalysisResult = await response.json()
      setAnalysisResult(result)
      setShowResult(true)
      
    } catch (error) {
      console.error('Erro na análise:', error)
      // Fallback para análise mock durante desenvolvimento
      const mockResult = createMockAnalysis(thoughts)
      setAnalysisResult(mockResult)
      setShowResult(true)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const createMockAnalysis = (text: string): AnalysisResult => {
    // Análise mock para demonstração
    
    return {
      rotinas: [
        {
          original: "Organizar a mesa de trabalho",
          category: 'rotinas',
          priority: 'media',
          actionPlan: {
            steps: [
              { description: "Remover itens desnecessários", duration: 10, reward: "Pausa para café" },
              { description: "Organizar documentos por categoria", duration: 15, reward: "Verificar redes sociais por 5min" }
            ]
          }
        }
      ],
      projetos: [
        {
          original: "Aprender uma nova linguagem de programação",
          category: 'projetos',
          priority: 'alta',
          actionPlan: {
            steps: [
              { description: "Escolher linguagem e recursos", duration: 25, reward: "Pausa para alongamento" },
              { description: "Configurar ambiente de desenvolvimento", duration: 25, reward: "Lanche rápido" },
              { description: "Fazer primeiro tutorial", duration: 25, reward: "Caminhada de 10min" }
            ],
            startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            estimatedCompletion: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          }
        }
      ],
      tarefas: [
        {
          original: "Responder emails pendentes",
          category: 'tarefas',
          priority: 'alta',
          actionPlan: {
            steps: [
              { description: "Responder emails urgentes", duration: 20, reward: "Pausa para chá" },
              { description: "Organizar caixa de entrada", duration: 15, reward: "Música relaxante por 5min" }
            ]
          }
        }
      ],
      estacionamento: [
        {
          original: "Viajar para o Japão",
          category: 'estacionamento',
          priority: 'baixa'
        },
        {
          original: "Aprender a tocar violão",
          category: 'estacionamento',
          priority: 'media'
        }
      ],
      weeklyPlan: {
        'Segunda': [
          { type: 'rotina', item: 'Organizar mesa de trabalho', duration: 25 },
          { type: 'tarefa', item: 'Responder emails pendentes', duration: 35 }
        ],
        'Terça': [
          { type: 'projeto', item: 'Escolher linguagem de programação', duration: 25 }
        ]
      },
      dailyPlan: [
        { time: '09:00', activity: 'Organizar mesa de trabalho', type: 'rotina', duration: 25 },
        { time: '10:00', activity: 'Responder emails urgentes', type: 'tarefa', duration: 20 },
        { time: '14:00', activity: 'Escolher linguagem de programação', type: 'projeto', duration: 25 }
      ]
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'rotinas': return <Repeat className="w-4 h-4" />
      case 'projetos': return <Target className="w-4 h-4" />
      case 'tarefas': return <Calendar className="w-4 h-4" />
      case 'estacionamento': return <Square className="w-4 h-4" />
      default: return <Brain className="w-4 h-4" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'rotinas': return 'border-blue-200 bg-blue-50'
      case 'projetos': return 'border-green-200 bg-green-50'
      case 'tarefas': return 'border-orange-200 bg-orange-50'
      case 'estacionamento': return 'border-purple-200 bg-purple-50'
      default: return 'border-gray-200 bg-gray-50'
    }
  }

  const implementItems = () => {
    if (!analysisResult) return

    // Adicionar tarefas ao sistema
    analysisResult.tarefas.forEach(item => {
      const newTask = {
        id: crypto.randomUUID(),
        title: item.original,
        description: `Analisado pela IA - Prioridade: ${item.priority}`,
        priority: item.priority,
        completed: false,
        tags: ['ia-analysis'],
        user_id: 'current-user',
        position: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        subtasks: item.actionPlan?.steps.map((step, index) => ({
          id: crypto.randomUUID(),
          title: step.description,
          completed: false,
          task_id: '',
          position: index
        })) || []
      }
      addTask(newTask)
    })

    // Adicionar projetos ao sistema
    analysisResult.projetos.forEach(item => {
      const newProject = {
        id: crypto.randomUUID(),
        name: item.original,
        description: `Projeto analisado pela IA - ${item.actionPlan?.steps.length || 0} etapas`,
        color: '#10B981',
        user_id: 'current-user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        tasks: []
      }
      addProject(newProject)
    })

    alert('Itens implementados com sucesso no seu sistema!')
    setThoughts('')
    setShowResult(false)
    setAnalysisResult(null)
  }

  return (
    <div className="space-y-6">
      {/* Input Area */}
      <Card className="border-2 border-dashed border-blue-300 bg-gradient-to-r from-blue-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-700">
            <Brain className="w-5 h-5" />
            Análise Inteligente de Pensamentos
          </CardTitle>
          <p className="text-sm text-blue-600">
            Digite seus pensamentos, ideias, pendências e objetivos. A IA irá organizá-los automaticamente.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            value={thoughts}
            onChange={(e) => setThoughts(e.target.value)}
            placeholder="Ex: Preciso organizar meu quarto, quero aprender Python, responder emails, viajar para o Japão, fazer exercícios diários, terminar o projeto do trabalho..."
            rows={4}
            className="w-full p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
          />
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {thoughts.length} caracteres
            </span>
            
            <Button
              onClick={analyzeThoughts}
              disabled={!thoughts.trim() || isAnalyzing}
              variant="primary"
              className="flex items-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Analisando...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analisar com IA
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {showResult && analysisResult && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  Análise Concluída
                </span>
                <Button onClick={implementItems} variant="primary" size="sm">
                  <Send className="w-4 h-4 mr-2" />
                  Implementar no Sistema
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Rotinas */}
                <div className={cn('p-4 rounded-lg border', getCategoryColor('rotinas'))}>
                  <h3 className="font-semibold flex items-center gap-2 mb-3 text-blue-700">
                    {getCategoryIcon('rotinas')}
                    Rotinas ({analysisResult.rotinas.length})
                  </h3>
                  <div className="space-y-2">
                    {analysisResult.rotinas.map((item, index) => (
                      <div key={index} className="text-sm">
                        <div className="font-medium">{item.original}</div>
                        <div className="text-blue-600 text-xs">
                          Prioridade: {item.priority}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Projetos */}
                <div className={cn('p-4 rounded-lg border', getCategoryColor('projetos'))}>
                  <h3 className="font-semibold flex items-center gap-2 mb-3 text-green-700">
                    {getCategoryIcon('projetos')}
                    Projetos ({analysisResult.projetos.length})
                  </h3>
                  <div className="space-y-2">
                    {analysisResult.projetos.map((item, index) => (
                      <div key={index} className="text-sm">
                        <div className="font-medium">{item.original}</div>
                        <div className="text-green-600 text-xs">
                          {item.actionPlan?.steps.length || 0} etapas
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tarefas */}
                <div className={cn('p-4 rounded-lg border', getCategoryColor('tarefas'))}>
                  <h3 className="font-semibold flex items-center gap-2 mb-3 text-orange-700">
                    {getCategoryIcon('tarefas')}
                    Tarefas ({analysisResult.tarefas.length})
                  </h3>
                  <div className="space-y-2">
                    {analysisResult.tarefas.map((item, index) => (
                      <div key={index} className="text-sm">
                        <div className="font-medium">{item.original}</div>
                        <div className="text-orange-600 text-xs">
                          Prioridade: {item.priority}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Estacionamento */}
                <div className={cn('p-4 rounded-lg border', getCategoryColor('estacionamento'))}>
                  <h3 className="font-semibold flex items-center gap-2 mb-3 text-purple-700">
                    {getCategoryIcon('estacionamento')}
                    Estacionamento ({analysisResult.estacionamento.length})
                  </h3>
                  <div className="space-y-2">
                    {analysisResult.estacionamento.map((item, index) => (
                      <div key={index} className="text-sm">
                        <div className="font-medium">{item.original}</div>
                        <div className="text-purple-600 text-xs">
                          Para o futuro
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Plans */}
              <div className="mt-6 space-y-4">
                <h3 className="text-lg font-semibold">Planos de Ação Detalhados</h3>
                
                {[...analysisResult.projetos, ...analysisResult.tarefas].map((item, index) => (
                  item.actionPlan && (
                    <Card key={index} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <h4 className="font-medium mb-2">{item.original}</h4>
                        <div className="space-y-2">
                          {item.actionPlan.steps.map((step, stepIndex) => (
                            <div key={stepIndex} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <div className="flex-1">
                                <div className="text-sm font-medium">{step.description}</div>
                                <div className="text-xs text-gray-600">
                                  {step.duration} minutos
                                </div>
                              </div>
                              <div className="text-xs text-green-600 ml-2">
                                🎁 {step.reward}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )
                ))}
              </div>

              {/* Daily Plan */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-4">Plano do Dia</h3>
                <div className="space-y-2">
                  {analysisResult.dailyPlan.map((activity, index) => (
                    <div key={index} className="flex items-center gap-4 p-3 bg-white border rounded-lg">
                      <div className="font-mono text-sm text-gray-600">
                        {activity.time}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">{activity.activity}</div>
                        <div className="text-xs text-gray-600">
                          {activity.type} • {activity.duration} min
                        </div>
                      </div>
                      {getCategoryIcon(activity.type)}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}