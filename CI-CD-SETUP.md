# 🚀 CI/CD Setup - ADHD Organizer

## 📋 Visão Geral

Este setup implementa um pipeline completo de CI/CD que:
- ✅ **Build automático** quando você faz push no GitHub
- ✅ **Publica imagem** no GitHub Container Registry
- ✅ **Deploy automático** na VPS via Docker Swarm
- ✅ **Zero trabalho manual** para atualizações!

## 🔄 Fluxo Completo

```mermaid
graph LR
    A[📝 Git Push] --> B[🔧 GitHub Actions]
    B --> C[🏗️ Build Docker Image]
    C --> D[📦 Push to GHCR]
    D --> E[🚀 Deploy to VPS]
    E --> F[✅ App Updated]
```

---

## 🛠️ SETUP INICIAL

### 1️⃣ **Configurar Repository no GitHub**

#### **Criar Repository:**
1. Acesse: https://github.com/new
2. **Repository name:** `adhd-organizer`
3. **Visibility:** Private (recomendado)
4. ✅ **Add README file**
5. Clique **Create repository**

#### **Subir o código:**
```bash
cd "/Users/caiogranato/APPS E PROJETOS CAIO/ORGANIZADOR APP/adhd-organizer"

# Inicializar git (se ainda não foi)
git init
git add .
git commit -m "🎉 Initial commit - ADHD Organizer"

# Conectar ao GitHub (substitua SEU_USUARIO)
git remote add origin https://github.com/SEU_USUARIO/adhd-organizer.git
git branch -M main
git push -u origin main
```

### 2️⃣ **Configurar Secrets no GitHub**

Acesse: `https://github.com/SEU_USUARIO/adhd-organizer/settings/secrets/actions`

**Adicione os seguintes secrets:**

#### **VPS_HOST**
```
IP-DA-SUA-VPS
# Exemplo: 123.456.789.10
```

#### **VPS_USER**
```
root
# ou seu usuário da VPS
```

#### **VPS_SSH_KEY**
```bash
# No seu MacBook, gere uma chave SSH (se não tiver):
ssh-keygen -t ed25519 -C "deploy-adhd-organizer"

# Copie a chave PRIVADA:
cat ~/.ssh/id_ed25519
# Cole todo o conteúdo no secret VPS_SSH_KEY

# Copie a chave PÚBLICA para a VPS:
ssh-copy-id root@IP-DA-SUA-VPS
# ou manualmente:
cat ~/.ssh/id_ed25519.pub | ssh root@IP-DA-SUA-VPS "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"
```

### 3️⃣ **Atualizar docker-compose.swarm.yml**

**Substitua** `SEU_USUARIO` pelo seu usuário do GitHub:

```yaml
services:
  adhd-organizer:
    image: ghcr.io/SEU_USUARIO/adhd-organizer:latest
    # resto da configuração...
```

**Exemplo:**
```yaml
services:
  adhd-organizer:
    image: ghcr.io/caiogranato/adhd-organizer:latest
```

---

## 🚀 PRIMEIRO DEPLOY

### 1️⃣ **Deploy Inicial via Portainer**

1. **Acesse o Portainer**
2. **Stacks → + Add stack**
3. **Name:** `adhd-organizer`
4. **Copie o conteúdo** de `docker-compose.swarm.yml`
5. **Configure as variáveis de ambiente:**
   ```bash
   DOMAIN=organizer.seudominio.com
   SUPABASE_URL=https://xxx.supabase.co
   SUPABASE_ANON_KEY=eyJxxx...
   OPENAI_API_KEY=sk-xxx...
   ```
6. **Deploy the stack**

### 2️⃣ **Testar o Pipeline**

```bash
# Fazer uma pequena alteração
echo "<!-- Updated $(date) -->" >> README.md

# Commit e push
git add .
git commit -m "🧪 Test CI/CD pipeline"
git push
```

**Acompanhe em:** `https://github.com/SEU_USUARIO/adhd-organizer/actions`

---

## 🔧 FUNCIONAMENTO DO PIPELINE

### **Quando acontece o build:**
- ✅ Push na branch `main` ou `master`
- ✅ Pull Request aberto
- ✅ Manualmente via GitHub Actions

### **O que acontece:**
1. **🔍 Checkout** do código
2. **🔐 Login** no GitHub Container Registry
3. **🏗️ Build** da imagem Docker (multi-arch: amd64/arm64)
4. **📦 Push** para `ghcr.io/SEU_USUARIO/adhd-organizer:latest`
5. **🚀 SSH na VPS** e executa:
   - Pull da nova imagem
   - Update do serviço Docker Swarm
   - Cleanup de imagens antigas

### **Logs e Monitoramento:**
- **GitHub Actions:** `https://github.com/SEU_USUARIO/adhd-organizer/actions`
- **Container Registry:** `https://github.com/SEU_USUARIO/adhd-organizer/pkgs/container/adhd-organizer`

---

## 🔄 WORKFLOW DIÁRIO

### **Para fazer atualizações:**

```bash
# 1. Edite os arquivos que quiser
# 2. Commit as mudanças
git add .
git commit -m "✨ Adicionar nova funcionalidade"

# 3. Push - o resto é automático!
git push
```

**Em ~3-5 minutos sua aplicação estará atualizada na VPS!** 🎉

### **Rollback se algo der errado:**

```bash
# Voltar para um commit anterior
git revert HEAD
git push

# Ou usar uma versão específica
git reset --hard COMMIT_HASH
git push --force
```

---

## 📊 MONITORAMENTO

### **Verificar Status:**

```bash
# Na VPS:
docker service ls
docker service logs adhd-organizer_adhd-organizer

# Health check:
curl https://organizer.seudominio.com/api/health
```

### **GitHub Actions Status Badge:**

Adicione no seu README.md:
```markdown
![Deploy Status](https://github.com/SEU_USUARIO/adhd-organizer/workflows/🚀%20Build%20and%20Deploy%20ADHD%20Organizer/badge.svg)
```

---

## 🆘 TROUBLESHOOTING

### **❌ Build falha:**
- Verificar Dockerfile
- Verificar dependências no package.json
- Logs em: GitHub Actions → Failed build

### **❌ Deploy falha:**
- Verificar secrets (VPS_HOST, VPS_USER, VPS_SSH_KEY)
- Testar SSH manualmente: `ssh root@SEU-IP-VPS`
- Verificar se Docker Swarm está ativo na VPS

### **❌ Imagem não atualiza:**
- Verificar se o service name está correto
- Verificar logs do service: `docker service logs adhd-organizer_adhd-organizer`

### **❌ Permissões do GitHub Container Registry:**
- Repository → Settings → Actions → General
- Workflow permissions → **Read and write permissions**

---

## 🎯 BENEFÍCIOS OBTIDOS

### **✅ Automatização Completa:**
- **Zero trabalho manual** para deploy
- **Build consistente** sempre
- **Versionamento automático**

### **✅ Segurança:**
- **Imagens privadas** no GitHub Container Registry
- **SSH keys** para acesso seguro à VPS
- **Secrets** protegidos no GitHub

### **✅ Produtividade:**
- **Deploy em minutos** em vez de horas
- **Rollback fácil** se algo der errado
- **Histórico completo** de todas as mudanças

### **✅ Escalabilidade:**
- **Multi-arch images** (amd64/arm64)
- **Fácil replicação** para outras VPS
- **CI/CD profissional** desde o início

---

## 🎉 RESUMO

**🔄 Workflow Simples:**
1. **Edita código** → **Git push** → **Aplicação atualizada**

**⚡ Velocidade:**
- **Build:** ~2-3 minutos
- **Deploy:** ~1-2 minutos
- **Total:** ~5 minutos do push ao ar!

**🛡️ Confiabilidade:**
- **Health checks** automáticos
- **Rollback** em caso de problemas
- **Logs** completos de tudo

**🎯 Resultado:**
Agora você tem um setup profissional de CI/CD que permite **iterar rapidamente** na sua aplicação, exatamente como você queria! 🚀

**Próximo passo:** Faça uma pequena mudança e dê push para ver a mágica acontecer! ✨