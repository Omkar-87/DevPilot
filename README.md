# DevPilot

## Local backend setup

Requirements: JDK 21, Maven 3.9+, Docker Desktop, a GitHub OAuth app, and an OpenAI API key.

1. Start PostgreSQL with pgvector: `docker compose up -d`.
2. Copy `.env.example` values into the environment used to launch Spring Boot. The env file is a template; Spring does not load it automatically.
3. Configure the GitHub OAuth app callback URL as `http://localhost:8080/login/oauth2/code/github`.
4. Start the API from this directory with `mvn spring-boot:run`.
5. In a second terminal, run `npm install` and `npm run dev` from `frontend/`.

The API uses local-only PostgreSQL defaults from `docker-compose.yml`; override `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD` outside local development. Set `TOKEN_ENCRYPTOR_PASSWORD` and a 16-character hexadecimal `TOKEN_ENCRYPTOR_SALT` before startup. Keep real credentials out of source control.

## Backend behavior

- `POST /api/repos/{id}/index` starts repository indexing; the UI polls status while it runs.
- `POST /api/chat/ask` returns an answer and numeric source line ranges from indexed repository context.
- `POST /api/webhooks/github` verifies GitHub's HMAC signature. Set `APP_GITHUB_WEBHOOK_SECRET` to the webhook secret in the runtime environment.
- GitHub tree responses that are truncated are traversed directory by directory. If a single directory response is still truncated, indexing fails instead of reporting a partial index as ready.
