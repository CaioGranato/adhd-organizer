import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

// Inicializar OpenAI (substitua pela sua chave de API)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || ''
})

export async function POST(request: NextRequest) {
  try {
    const { thoughts } = await request.json()

    if (!thoughts || typeof thoughts !== 'string') {
      return NextResponse.json(
        { error: 'Pensamentos são obrigatórios' },
        { status: 400 }
      )
    }

    // Se não houver chave da API, retornar análise mock
    if (!process.env.OPENAI_API_KEY) {
      console.log('OpenAI API key not found, using mock analysis')
      return NextResponse.json(createMockAnalysis(thoughts))
    }

    const systemPrompt = `
Você é um assistente especializado em produtividade para pessoas com ADHD. Sua tarefa é analisar uma lista de pensamentos/ideias e organizá-los em 4 categorias específicas.

CATEGORIAS:
1. ROTINAS: Atividades que devem ser feitas diariamente ou regularmente
2. PROJETOS: Objetivos maiores que requerem planejamento e múltiplas etapas, com data de início
3. TAREFAS: Ações pontuais e específicas que podem ser feitas rapidamente
4. ESTACIONAMENTO: Ideias/vontades não prioritárias para o futuro

INSTRUÇÕES:
- Analise cada item e classifique por categoria
- Defina prioridade (alta/media/baixa) para cada item
- Para projetos e tarefas complexas, crie planos de ação com etapas de máximo 25 minutos
- Sugira recompensas de 5-10 minutos entre etapas (café, pausa, música, etc.)
- Crie um plano diário distribuindo rotinas, projetos e tarefas de forma inteligente
- Responda APENAS com JSON válido no formato especificado

FORMATO DE RESPOSTA (JSON):
{
  "rotinas": [
    {
      "original": "texto original",
      "category": "rotinas",
      "priority": "alta|media|baixa",
      "actionPlan": {
        "steps": [
          {
            "description": "descrição da etapa",
            "duration": 25,
            "reward": "tipo de recompensa"
          }
        ]
      }
    }
  ],
  "projetos": [
    {
      "original": "texto original",
      "category": "projetos", 
      "priority": "alta|media|baixa",
      "actionPlan": {
        "steps": [...],
        "startDate": "ISO date",
        "estimatedCompletion": "ISO date"
      }
    }
  ],
  "tarefas": [
    {
      "original": "texto original",
      "category": "tarefas",
      "priority": "alta|media|baixa",
      "actionPlan": {
        "steps": [...]
      }
    }
  ],
  "estacionamento": [
    {
      "original": "texto original",
      "category": "estacionamento",
      "priority": "baixa"
    }
  ],
  "weeklyPlan": {
    "Segunda": [
      {
        "type": "rotina|projeto|tarefa",
        "item": "nome do item",
        "duration": 25
      }
    ]
  },
  "dailyPlan": [
    {
      "time": "09:00",
      "activity": "nome da atividade",
      "type": "rotina|projeto|tarefa",
      "duration": 25
    }
  ]
}
`

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: `Analise e organize os seguintes pensamentos: ${thoughts}`
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })

    const responseText = completion.choices[0]?.message?.content

    if (!responseText) {
      throw new Error('Resposta vazia da OpenAI')
    }

    // Tentar fazer parse do JSON
    let analysisResult
    try {
      analysisResult = JSON.parse(responseText)
    } catch (parseError) {
      console.error('Erro ao fazer parse do JSON da OpenAI:', parseError)
      // Fallback para análise mock
      analysisResult = createMockAnalysis(thoughts)
    }

    return NextResponse.json(analysisResult)

  } catch (error) {
    console.error('Erro na análise:', error)
    
    // Em caso de erro, retornar análise mock
    const mockResult = createMockAnalysis('Análise de exemplo')
    
    return NextResponse.json(mockResult)
  }
}

function createMockAnalysis(thoughts: string) {
  const today = new Date()
  const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
  const nextMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)

  // Extrair possíveis itens do texto
  const sentences = thoughts.split(/[.!?;,]\s+/).filter(s => s.trim().length > 10)
  
  // Análise mock inteligente baseada no texto
  const mockRotinas = sentences
    .filter(s => /\b(diário|todo\s+dia|sempre|rotina|hábito)\b/i.test(s))
    .slice(0, 2)
    .map(s => ({
      original: s.trim(),
      category: 'rotinas' as const,
      priority: 'media' as const,
      actionPlan: {
        steps: [
          {
            description: `Executar: ${s.trim()}`,
            duration: 15,
            reward: "Pausa para café"
          }
        ]
      }
    }))

  const mockProjetos = sentences
    .filter(s => /\b(aprender|estudar|projeto|desenvolver|criar)\b/i.test(s))
    .slice(0, 2)
    .map(s => ({
      original: s.trim(),
      category: 'projetos' as const,
      priority: 'alta' as const,
      actionPlan: {
        steps: [
          {
            description: `Planejar: ${s.trim()}`,
            duration: 25,
            reward: "Pausa para alongamento"
          },
          {
            description: `Executar primeira etapa`,
            duration: 25,
            reward: "Lanche rápido"
          },
          {
            description: `Revisar progresso`,
            duration: 20,
            reward: "Música relaxante por 10min"
          }
        ],
        startDate: nextWeek.toISOString(),
        estimatedCompletion: nextMonth.toISOString()
      }
    }))

  const mockTarefas = sentences
    .filter(s => /\b(fazer|responder|organizar|ligar|comprar|pagar)\b/i.test(s))
    .slice(0, 3)
    .map(s => ({
      original: s.trim(),
      category: 'tarefas' as const,
      priority: 'alta' as const,
      actionPlan: {
        steps: [
          {
            description: s.trim(),
            duration: 20,
            reward: "Pausa para chá"
          }
        ]
      }
    }))

  const mockEstacionamento = sentences
    .filter(s => /\b(viajar|sonho|futuro|gostaria|quero)\b/i.test(s))
    .slice(0, 3)
    .map(s => ({
      original: s.trim(),
      category: 'estacionamento' as const,
      priority: 'baixa' as const
    }))

  return {
    rotinas: mockRotinas.length > 0 ? mockRotinas : [
      {
        original: "Organizar mesa de trabalho",
        category: 'rotinas' as const,
        priority: 'media' as const,
        actionPlan: {
          steps: [
            { description: "Limpar e organizar mesa", duration: 15, reward: "Pausa para café" }
          ]
        }
      }
    ],
    projetos: mockProjetos.length > 0 ? mockProjetos : [
      {
        original: "Melhorar produtividade pessoal",
        category: 'projetos' as const,
        priority: 'alta' as const,
        actionPlan: {
          steps: [
            { description: "Definir objetivos específicos", duration: 25, reward: "Pausa para alongamento" },
            { description: "Criar sistema de acompanhamento", duration: 25, reward: "Lanche rápido" }
          ],
          startDate: nextWeek.toISOString(),
          estimatedCompletion: nextMonth.toISOString()
        }
      }
    ],
    tarefas: mockTarefas.length > 0 ? mockTarefas : [
      {
        original: "Responder emails pendentes",
        category: 'tarefas' as const,
        priority: 'alta' as const,
        actionPlan: {
          steps: [
            { description: "Responder emails urgentes", duration: 20, reward: "Pausa para chá" }
          ]
        }
      }
    ],
    estacionamento: mockEstacionamento.length > 0 ? mockEstacionamento : [
      {
        original: "Aprender uma nova habilidade interessante",
        category: 'estacionamento' as const,
        priority: 'baixa' as const
      }
    ],
    weeklyPlan: {
      'Segunda': [
        { type: 'rotina' as const, item: 'Organizar mesa de trabalho', duration: 15 },
        { type: 'tarefa' as const, item: 'Responder emails pendentes', duration: 20 }
      ],
      'Terça': [
        { type: 'projeto' as const, item: 'Definir objetivos específicos', duration: 25 }
      ],
      'Quarta': [
        { type: 'rotina' as const, item: 'Organizar mesa de trabalho', duration: 15 },
        { type: 'projeto' as const, item: 'Criar sistema de acompanhamento', duration: 25 }
      ]
    },
    dailyPlan: [
      { time: '09:00', activity: 'Organizar mesa de trabalho', type: 'rotina' as const, duration: 15 },
      { time: '10:00', activity: 'Responder emails urgentes', type: 'tarefa' as const, duration: 20 },
      { time: '14:00', activity: 'Definir objetivos específicos', type: 'projeto' as const, duration: 25 }
    ]
  }
}