# Wedding Designer — Full (React + Node + Postgres + MinIO + Socket.IO)

## Visão geral
Projeto com:
- Frontend: React + Vite + react-three-fiber (editor 3D).
- Backend: Node.js + Express + Sequelize (Postgres), OAuth (Passport Google), Socket.IO para colaboração.
- Armazenamento de ativos em S3 (MinIO no `docker-compose`).
- Export/Import de layouts (JSON), export de GLB via Three.js (parte client-side).

## Requisitos
- Docker & Docker Compose (recomendado) ou Node.js + Postgres local + MinIO.

## Como rodar localmente (com Docker)
1. Copie `.env.example` para `.env` e ajuste se necessário.
2. Crie bucket MinIO: após levantar, acesse `http://localhost:9000` com credenciais do `.env` e crie bucket `wedding-assets`.
3. Execute:
```bash
docker-compose up --build

Variáveis de ambiente (principais)

Preencha no .env:

POSTGRES_*, DATABASE_URL

S3_ENDPOINT, S3_ACCESS_KEY, S3_SECRET_KEY, S3_BUCKET

GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL

JWT_SECRET

VITE_API_BASE (ex.: http://localhost:4000/api)

Notas para produção

Substituir MinIO por AWS S3, e configurar CORS e buckets apropriados.

Usar HTTPS, configurar OAuth redirect URIs e secrets seguros.

Trocar sequelize.sync({ alter: true }) por migrations com sequelize-cli.

Habilitar rate-limiting, helmet, e validação de inputs.

Armazenar secrets em vault / env do deploy pipeline.

Frontend build: npm run build (Vite) e servir assets via CDN / object storage.

Escalar Socket.IO com Redis adapter para multiple server instances.