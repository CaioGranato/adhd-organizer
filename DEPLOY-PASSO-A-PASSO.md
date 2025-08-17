# 🚀 Guia Passo a Passo - Deploy ADHD Organizer

## 📋 Pré-requisitos

✅ **Antes de começar, certifique-se que você tem:**
- [ ] VPS Hetzner funcionando com Docker Swarm
- [ ] Portainer instalado e acessível
- [ ] Domínio configurado no Cloudflare
- [ ] Credenciais do Supabase
- [ ] Chave da OpenAI

---

## 🏗️ ETAPA 1: Preparar e Carregar a Imagem na VPS

### 1.1 No seu MacBook - Salvar a Imagem

```bash
# Confirme que a imagem foi criada
docker images adhd-organizer:latest

# Salve a imagem como arquivo TAR
docker save adhd-organizer:latest > adhd-organizer.tar

# Verifique o tamanho do arquivo (deve ter ~200-300MB)
ls -lh adhd-organizer.tar
```

### 1.2 Transferir para a VPS

```bash
# Substitua pelos seus dados reais
scp adhd-organizer.tar root@SEU-IP-VPS:/tmp/

# Exemplo:
# scp adhd-organizer.tar root@123.456.789.10:/tmp/
```

### 1.3 Na VPS - Carregar a Imagem

```bash
# Conecte-se à VPS
ssh root@SEU-IP-VPS

# Carregue a imagem no Docker
docker load < /tmp/adhd-organizer.tar

# Confirme que a imagem foi carregada
docker images | grep adhd-organizer

# Limpe o arquivo temporário
rm /tmp/adhd-organizer.tar
```

**✅ Resultado esperado:** Você deve ver a imagem `adhd-organizer:latest` listada.

---

## 🐳 ETAPA 2: Deploy no Portainer

### 2.1 Acessar o Portainer

1. Abra seu navegador
2. Acesse: `https://portainer.seudominio.com` (ou IP:9000)
3. Faça login com suas credenciais

### 2.2 Criar a Stack no Portainer

1. **Navegue para Stacks:**
   - Menu lateral → **Stacks**
   - Clique em **+ Add stack**

2. **Configurar a Stack:**
   - **Name:** `adhd-organizer`
   - **Build method:** Selecione **Web editor**

3. **Copiar o docker-compose.swarm.yml:**
   
   Abra o arquivo `docker-compose.swarm.yml` no seu MacBook e copie todo o conteúdo:

```yaml
version: '3.8'

services:
  adhd-organizer:
    image: adhd-organizer:latest
    deploy:
      replicas: 1
      placement:
        constraints:
          - node.role == manager
      labels:
        - "traefik.enable=true"
        - "traefik.http.routers.adhd-organizer.rule=Host(`${DOMAIN}`)"
        - "traefik.http.routers.adhd-organizer.entrypoints=websecure"
        - "traefik.http.routers.adhd-organizer.tls.certresolver=letsencrypt"
        - "traefik.http.services.adhd-organizer.loadbalancer.server.port=3000"
        - "traefik.docker.network=traefik-public"
      restart_policy:
        condition: on-failure
        delay: 5s
        max_attempts: 3
      resources:
        limits:
          memory: 512M
          cpus: '0.5'
        reservations:
          memory: 256M
          cpus: '0.25'
    environment:
      - NODE_ENV=production
      - NEXT_TELEMETRY_DISABLED=1
      - NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_URL}
      - NEXT_PUBLIC_SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    networks:
      - traefik-public
    healthcheck:
      test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

networks:
  traefik-public:
    external: true
```

4. **Cole no Web editor** do Portainer

---

## ⚙️ ETAPA 3: Configurar Variáveis de Ambiente

### 3.1 Na seção "Environment variables" do Portainer:

**🔑 Clique em "Advanced mode" e adicione:**

```bash
DOMAIN=organizer.seudominio.com
SUPABASE_URL=https://xxx.supabase.co  
SUPABASE_ANON_KEY=eyJxxx...
OPENAI_API_KEY=sk-xxx...
```

### 3.2 Como obter suas credenciais:

#### **🗄️ Supabase:**
1. Acesse: https://supabase.com/dashboard
2. Selecione seu projeto
3. Settings → API
4. Copie:
   - **Project URL** → `SUPABASE_URL`
   - **Project API keys** → **anon/public** → `SUPABASE_ANON_KEY`

#### **🤖 OpenAI:**
1. Acesse: https://platform.openai.com/api-keys
2. Crie uma nova chave se necessário
3. Copie a chave → `OPENAI_API_KEY`

#### **🌐 Domínio:**
- Substitua `organizer.seudominio.com` pelo seu subdomínio real

### 3.3 Exemplo Real das Variáveis:

```bash
DOMAIN=organizer.meusite.com
SUPABASE_URL=https://abcdefghijklmnop.supabase.co
SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY3OTM4NDQwMCwiZXhwIjoxOTk0OTYwNDAwfQ.example123
OPENAI_API_KEY=sk-proj-1234567890abcdefghijklmnopqrstuvwxyz
```

---

## 🚀 ETAPA 4: Deploy da Stack

### 4.1 Finalizar o Deploy

1. **Verifique todas as configurações**
2. **Clique em "Deploy the stack"**
3. **Aguarde o processo** (pode levar 1-2 minutos)

### 4.2 Verificar se o Deploy foi Bem-sucedido

1. **No Portainer:**
   - Stacks → adhd-organizer → **deve mostrar "running"**
   - Containers → **deve ter 1 container ativo**

2. **Logs da aplicação:**
   - Containers → `adhd-organizer_adhd-organizer.1.xxx`
   - Clique em **Logs**
   - **Deve mostrar:** `Ready - started server on 0.0.0.0:3000`

---

## 🌐 ETAPA 5: Configurar DNS no Cloudflare

### 5.1 Adicionar Registro CNAME

1. **Login no Cloudflare**
2. **Selecione seu domínio**
3. **DNS → Records → Add record**

```
Type: CNAME
Name: organizer  
Target: seudominio.com
Proxy status: DNS only (cinza/desabilitado)
TTL: Auto
```

4. **Save**

### 5.2 Aguardar Propagação

- **Tempo:** 5-15 minutos
- **Verificar:** `nslookup organizer.seudominio.com`

---

## ✅ ETAPA 6: Verificação Final

### 6.1 Testes de Funcionamento

**🔗 Health Check:**
```bash
curl https://organizer.seudominio.com/api/health
# Deve retornar: {"status":"ok","timestamp":"...","service":"adhd-organizer"}
```

**🌐 Acesso Web:**
- Abra: `https://organizer.seudominio.com`
- **Deve carregar:** Interface da aplicação ADHD Organizer

### 6.2 Verificar Logs

**No Portainer:**
- Containers → adhd-organizer container → Logs
- **Não deve ter:** Erros críticos
- **Deve ter:** Mensagens de sucesso

### 6.3 Verificar Recursos

**No Portainer:**
- Containers → adhd-organizer container → Stats
- **CPU:** < 50%
- **Memory:** < 512MB

---

## 🔧 Alternativa: Deploy Sem Traefik

**Se você NÃO tem Traefik configurado:**

### Modificar o docker-compose.swarm.yml:

1. **Comentar todas as labels do Traefik:**
```yaml
# labels:
#   - "traefik.enable=true"
#   - "traefik.http.routers..."
#   (todas as linhas de labels)
```

2. **Descomentar a linha de ports:**
```yaml
ports:
  - "3000:3000"
```

3. **Acessar diretamente:**
   - `http://SEU-IP-VPS:3000`

---

## 🆘 Troubleshooting

### ❌ Container não inicia:
```bash
# Verificar logs
docker service logs adhd-organizer_adhd-organizer

# Verificar se a imagem existe
docker images | grep adhd-organizer
```

### ❌ Erro 502/503 Bad Gateway:
- Verificar se o Traefik está funcionando
- Verificar se o container está rodando na porta 3000
- Verificar logs do Traefik

### ❌ Variáveis de ambiente incorretas:
```bash
# No Portainer: Stacks → adhd-organizer → Editor
# Verificar se todas as variáveis estão corretas
# Redeployar a stack
```

### ❌ Domínio não resolve:
- Verificar configuração DNS no Cloudflare
- Aguardar propagação (até 24h)
- Testar com `nslookup` ou `dig`

---

## 🎯 Resumo Final

**✅ Checklist de Sucesso:**
- [ ] Imagem carregada na VPS
- [ ] Stack deployada no Portainer  
- [ ] Variáveis de ambiente configuradas
- [ ] DNS configurado no Cloudflare
- [ ] Health check respondendo
- [ ] Aplicação acessível via web
- [ ] Logs sem erros críticos

**🎉 Parabéns! Sua aplicação ADHD Organizer está no ar!**

**📊 Consumo de Recursos:**
- **RAM:** 256-512MB
- **CPU:** 0.25-0.5 cores  
- **Armazenamento:** ~200MB

Sua aplicação está otimizada e consumindo recursos mínimos da VPS! 🚀