# Deploy ADHD Organizer - Docker Swarm + Portainer

## Pré-requisitos

1. VPS Hetzner com Docker Swarm inicializado
2. Portainer instalado e funcionando
3. Domínio configurado no Cloudflare (proxy desabilitado)

## 1. Preparação da Imagem

### Build local (no MacBook):
```bash
cd adhd-organizer
docker build -t adhd-organizer:latest .
```

### Enviar para registry ou salvar como TAR:
```bash
# Opção 1: Registry (GitHub Container Registry)
docker tag adhd-organizer:latest ghcr.io/SEU_USUARIO/adhd-organizer:latest
docker push ghcr.io/SEU_USUARIO/adhd-organizer:latest

# Opção 2: Salvar como arquivo TAR
docker save adhd-organizer:latest > adhd-organizer.tar
scp adhd-organizer.tar usuario@sua-vps:/tmp/
# Na VPS: docker load < /tmp/adhd-organizer.tar
```

## 2. Deploy do Traefik (Opcional)

Se ainda não tiver Traefik configurado:

### No Portainer:
1. Stacks → Add Stack
2. Name: `traefik`
3. Cole o conteúdo de `traefik-stack.yml`
4. Environment variables:
   ```
   DOMAIN=seudominio.com
   ACME_EMAIL=seu@email.com
   TRAEFIK_USERS=admin:$2y$10$HASH_SENHA
   ```
5. Deploy

Para gerar hash da senha:
```bash
echo $(htpasswd -nb admin suasenha) | sed -e s/\\$/\\$\\$/g
```

## 3. Deploy da Aplicação

### No Portainer:
1. Stacks → Add Stack
2. Name: `adhd-organizer`
3. Cole o conteúdo de `docker-compose.swarm.yml`
4. Environment variables:
   ```
   DOMAIN=organizer.seudominio.com
   SUPABASE_URL=https://xxx.supabase.co
   SUPABASE_ANON_KEY=eyJxxx...
   OPENAI_API_KEY=sk-xxx...
   ```

### Sem Traefik (acesso direto):
Edite o docker-compose.swarm.yml:
- Comente todas as labels do Traefik
- Descomente as linhas de ports

## 4. Configuração DNS

No Cloudflare:
- Tipo: CNAME
- Name: organizer (ou seu subdomínio)
- Target: seudominio.com
- Proxy: OFF (cinza)

## 5. Verificação

- Health check: `https://organizer.seudominio.com/api/health`
- Aplicação: `https://organizer.seudominio.com`
- Traefik dashboard: `https://traefik.seudominio.com` (se configurado)

## 6. Atualizações

Para atualizar:
1. Build nova imagem
2. Push para registry ou load na VPS
3. No Portainer: Stacks → adhd-organizer → Update the stack

## Recursos Utilizados

- **CPU**: 0.25-0.5 cores
- **Memória**: 256-512MB
- **Rede**: Mínima
- **Armazenamento**: ~200MB (imagem)

## Troubleshooting

### Logs no Portainer:
Containers → adhd-organizer_xxx → Logs

### Comandos úteis na VPS:
```bash
# Status do serviço
docker service ls
docker service ps adhd-organizer_adhd-organizer

# Logs
docker service logs adhd-organizer_adhd-organizer

# Escalar
docker service scale adhd-organizer_adhd-organizer=2
```