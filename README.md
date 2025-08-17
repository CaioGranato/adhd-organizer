<<<<<<< HEAD
# ADHD Organizer 🧠✨

Uma aplicação de produtividade desenvolvida especificamente para pessoas com ADHD, utilizando técnicas de gamificação, Pomodoro adaptável e interface acessível.

## 🌟 Características Principais

### 🎯 Focado em ADHD
- **Interface acessível** com alto contraste e navegação simplificada
- **Técnica Pomodoro adaptável** com sessões de 5 a 45 minutos
- **Redução da carga cognitiva** através de design progressivo
- **Feedback visual imediato** para todas as ações

### 🏆 Sistema de Gamificação
- **Sistema de pontos e níveis** para motivar a consistência
- **Conquistas desbloqueáveis** baseadas em comportamentos produtivos
- **Sequências diárias** para manter o engajamento
- **Micro e macro recompensas** baseadas na neurociência do ADHD

### ⚡ Funcionalidades Avançadas
- **Drag-and-drop acessível** para organização de tarefas
- **Sincronização em tempo real** com Supabase
- **PWA (Progressive Web App)** para uso offline
- **Integração com calendários** (Google Calendar e Apple)
- **Workflows automatizados** com n8n

## 🛠️ Stack Tecnológica

- **Frontend**: Next.js 15 + React 19 + TypeScript
- **Styling**: Tailwind CSS + Radix UI primitives
- **Estado**: Zustand com Immer middleware
- **Backend**: Supabase (PostgreSQL + Real-time + Auth)
- **Automação**: n8n workflows
- **Build**: Turbopack (opcional)

## 🚀 Instalação e Configuração

### Pré-requisitos
- Node.js 18+ 
- npm ou yarn
- Conta no Supabase
- (Opcional) Instância do n8n

### 1. Clonagem e Dependências
```bash
git clone <repository-url>
cd adhd-organizer
npm install
```

### 2. Configuração do Supabase

#### 2.1 Criar Projeto no Supabase
1. Acesse [supabase.com](https://supabase.com)
2. Crie um novo projeto
3. Anote a URL e a chave anônima

#### 2.2 Executar Schema SQL
1. No painel do Supabase, vá em "SQL Editor"
2. Execute o conteúdo do arquivo `sql/schema.sql`
3. Isso criará todas as tabelas, políticas RLS e triggers

#### 2.3 Configurar Autenticação
1. Em "Authentication" > "Settings"
2. Configure os provedores OAuth desejados
3. Adicione URLs de callback para desenvolvimento e produção

### 3. Variáveis de Ambiente
Copie `.env.local` e configure:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=sua_url_do_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima
SUPABASE_SERVICE_ROLE_KEY=sua_chave_de_servico

# Calendar Integration
GOOGLE_CLIENT_ID=seu_client_id_google
GOOGLE_CLIENT_SECRET=seu_client_secret_google
NEXTAUTH_SECRET=sua_chave_secreta_aleatoria
NEXTAUTH_URL=http://localhost:3000

# n8n Integration (opcional)
N8N_WEBHOOK_URL=sua_url_do_n8n
N8N_API_KEY=sua_chave_api_n8n

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Executar em Desenvolvimento
```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`

## 📱 Configuração PWA

A aplicação está configurada como PWA por padrão. Para instalação:

1. **Desktop**: Clique no ícone de instalação na barra de endereços
2. **Mobile**: Use "Adicionar à tela inicial" no menu do navegador

### Service Worker
O service worker é automaticamente registrado e oferece:
- Cache de recursos estáticos
- Funcionamento offline básico
- Notificações push (quando configuradas)

## 🔧 Configuração de Integrações

### Google Calendar
1. Acesse [Google Cloud Console](https://console.cloud.google.com)
2. Crie um projeto ou selecione existente
3. Ative a API do Google Calendar
4. Crie credenciais OAuth 2.0
5. Configure URIs de redirecionamento autorizadas

### Apple Calendar (CalDAV)
1. Configure senha específica para o app no iCloud
2. Use o endpoint CalDAV da Apple
3. Implemente autenticação básica

### n8n Workflows
1. Configure instância do n8n
2. Crie workflows para:
   - Notificações de lembrete
   - Análise de produtividade
   - Integração com outros serviços
   - Backup de dados

## 🎨 Personalização de Interface

### Temas e Acessibilidade
A aplicação suporta:
- **Modo claro/escuro** baseado na preferência do sistema
- **Alto contraste** para melhor acessibilidade
- **Movimento reduzido** para usuários sensíveis
- **Tamanhos de fonte** ajustáveis
- **Esquemas de cores** personalizáveis

### Adaptações ADHD
- **Sessões Pomodoro flexíveis**: 5, 15, 25, 45 minutos
- **Pausas adaptáveis**: 2, 5, 10, 15 minutos
- **Níveis de prioridade visuais**: cores e ícones distintos
- **Feedback sonoro opcional**: notificações auditivas suaves

## 🤝 Contribuição

### Desenvolvimento Local
1. Fork o repositório
2. Crie branch para feature: `git checkout -b feature/nova-funcionalidade`
3. Commit suas mudanças: `git commit -m 'Adiciona nova funcionalidade'`
4. Push para branch: `git push origin feature/nova-funcionalidade`
5. Abra Pull Request

### Guidelines
- Siga os padrões de código TypeScript
- Adicione testes para novas funcionalidades
- Mantenha a acessibilidade em mente
- Documente mudanças significativas

## 📄 Licença

Este projeto está sob a licença MIT.

---

Desenvolvido com ❤️ para a comunidade neurodivergente
=======
# adhd-organizer
adhd-organizer app
>>>>>>> 99561567738277efab0b529755afe8f787b1c628
