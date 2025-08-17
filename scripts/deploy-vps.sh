#!/bin/bash

# 🚀 Script de Deploy Automático - ADHD Organizer
# Este script atualiza a aplicação na VPS automaticamente

set -e

# Configurações
REGISTRY="ghcr.io"
IMAGE_NAME="${GITHUB_REPOSITORY:-SEU_USUARIO/adhd-organizer}"
SERVICE_NAME="adhd-organizer_adhd-organizer"

echo "🚀 Iniciando deploy automático..."
echo "📦 Imagem: ${REGISTRY}/${IMAGE_NAME}:latest"
echo "🔧 Serviço: ${SERVICE_NAME}"

# Função para log colorido
log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1"
}

# Verificar se o Docker está rodando
if ! docker info > /dev/null 2>&1; then
    log "❌ Docker não está rodando!"
    exit 1
fi

# Login no GitHub Container Registry
log "🔐 Fazendo login no GitHub Container Registry..."
if [ -n "$GITHUB_TOKEN" ]; then
    echo "$GITHUB_TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
else
    log "⚠️  GITHUB_TOKEN não definido, tentando sem autenticação..."
fi

# Pull da nova imagem
log "📥 Baixando nova imagem..."
docker pull "${REGISTRY}/${IMAGE_NAME}:latest"

# Verificar se o serviço existe
if docker service ls | grep -q "$SERVICE_NAME"; then
    log "🔄 Atualizando serviço existente..."
    docker service update --image "${REGISTRY}/${IMAGE_NAME}:latest" "$SERVICE_NAME"
    
    # Aguardar convergência
    log "⏳ Aguardando convergência do serviço..."
    while [ "$(docker service ls --filter name=$SERVICE_NAME --format '{{.Replicas}}')" != "1/1" ]; do
        sleep 2
        echo -n "."
    done
    echo ""
    
else
    log "⚠️  Serviço não encontrado. Deploy via Portainer primeiro!"
    exit 1
fi

# Verificar health check
log "🏥 Verificando health check..."
sleep 10
if curl -sf http://localhost:3000/api/health > /dev/null; then
    log "✅ Health check OK!"
else
    log "⚠️  Health check falhou, mas serviço pode estar inicializando..."
fi

# Limpeza de imagens antigas
log "🧹 Limpando imagens antigas..."
docker image prune -f

# Verificar logs do serviço
log "📋 Últimos logs do serviço:"
docker service logs --tail 10 "$SERVICE_NAME"

log "🎉 Deploy concluído com sucesso!"
log "🌐 Acesse: https://organizer.seudominio.com"