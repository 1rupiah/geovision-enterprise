.PHONY: help dev prod down logs clean seed migrate reset db-shell redis-shell ps

# Colors
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[1;33m
RED := \033[0;31m
NC := \033[0m

help: ## Show this help message
	@echo '$(BLUE)GeoVision Enterprise$(NC) - Available commands:'
	@echo ''
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# ─── Development ───────────────────────────────────────────────────────────────

dev: ## Start all services in development mode (with hot reload)
	@echo '$(BLUE)Starting GeoVision Enterprise in development mode...$(NC)'
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d
	@echo '$(GREEN)Services started!$(NC)'
	@echo '  Frontend:  http://localhost:3000'
	@echo '  Backend:   http://localhost:3001'
	@echo '  API Docs:  http://localhost:3001/api/docs'
	@echo '  MinIO:     http://localhost:9001'

dev-build: ## Rebuild and start development services
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build

# ─── Production ────────────────────────────────────────────────────────────────

prod: ## Start all services in production mode
	@echo '$(BLUE)Starting GeoVision Enterprise in production mode...$(NC)'
	docker compose up -d
	@echo '$(GREEN)Production services started!$(NC)'
	@echo '  Application: http://localhost:80'

prod-build: ## Build and start production services
	docker compose up -d --build

# ─── Service Management ────────────────────────────────────────────────────────

down: ## Stop all services
	@echo '$(YELLOW)Stopping services...$(NC)'
	docker compose down

down-v: ## Stop all services and remove volumes (WARNING: deletes all data)
	@echo '$(RED)Stopping services and removing volumes...$(NC)'
	docker compose down -v

restart: ## Restart all services
	docker compose restart

ps: ## Show running services
	docker compose ps

logs: ## Follow logs from all services
	docker compose logs -f

logs-backend: ## Follow backend logs
	docker compose logs -f backend

logs-frontend: ## Follow frontend logs
	docker compose logs -f frontend

logs-db: ## Follow database logs
	docker compose logs -f postgres

# ─── Database ──────────────────────────────────────────────────────────────────

migrate: ## Run Prisma migrations
	@echo '$(BLUE)Running database migrations...$(NC)'
	docker compose exec backend npx prisma migrate deploy
	@echo '$(GREEN)Migrations complete$(NC)'

migrate-dev: ## Run Prisma dev migrations (creates migration files)
	docker compose exec backend npx prisma migrate dev

migrate-reset: ## Reset database (WARNING: drops all data)
	@echo '$(RED)Resetting database...$(NC)'
	docker compose exec backend npx prisma migrate reset --force

seed: ## Seed the database with demo data
	@echo '$(BLUE)Seeding database...$(NC)'
	docker compose exec backend npx prisma db seed
	@echo '$(GREEN)Database seeded!$(NC)'
	@echo '  Admin credentials: admin@geovision.io / Admin@123!'

studio: ## Open Prisma Studio
	docker compose exec backend npx prisma studio

db-shell: ## Open a PostgreSQL shell
	docker compose exec postgres psql -U geovision_user -d geovision

redis-shell: ## Open a Redis shell
	docker compose exec redis redis-cli

# ─── Application ───────────────────────────────────────────────────────────────

shell-backend: ## Open a shell in the backend container
	docker compose exec backend sh

shell-frontend: ## Open a shell in the frontend container
	docker compose exec frontend sh

# ─── Quality ───────────────────────────────────────────────────────────────────

lint: ## Run linters
	@echo '$(BLUE)Linting backend...$(NC)'
	docker compose exec backend npm run lint
	@echo '$(BLUE)Linting frontend...$(NC)'
	docker compose exec frontend npm run lint

type-check: ## Run TypeScript type checks
	@echo '$(BLUE)Type-checking backend...$(NC)'
	docker compose exec backend npx tsc --noEmit
	@echo '$(BLUE)Type-checking frontend...$(NC)'
	docker compose exec frontend npx tsc --noEmit

test: ## Run all tests
	docker compose exec backend npm test

# ─── Cleanup ───────────────────────────────────────────────────────────────────

clean: ## Remove stopped containers and unused images
	docker compose down
	docker system prune -f
	@echo '$(GREEN)Cleanup complete$(NC)'

clean-all: ## Full cleanup including volumes (WARNING: deletes all data)
	docker compose down -v
	docker system prune -af
	@echo '$(RED)Full cleanup complete — all data deleted$(NC)'

# ─── Setup ─────────────────────────────────────────────────────────────────────

setup: ## First-time setup: start services, run migrations, seed database
	@echo '$(BLUE)GeoVision Enterprise — First-time setup$(NC)'
	@echo ''
	@echo '$(YELLOW)1. Copying environment files...$(NC)'
	@[ -f .env ] || cp .env.example .env
	@echo '$(YELLOW)2. Starting services...$(NC)'
	$(MAKE) dev
	@echo '$(YELLOW)3. Waiting for database to be ready...$(NC)'
	@sleep 15
	@echo '$(YELLOW)4. Running migrations...$(NC)'
	$(MAKE) migrate
	@echo '$(YELLOW)5. Seeding demo data...$(NC)'
	$(MAKE) seed
	@echo ''
	@echo '$(GREEN)Setup complete!$(NC)'
	@echo ''
	@echo '  Frontend:  http://localhost:3000'
	@echo '  Backend:   http://localhost:3001'
	@echo '  API Docs:  http://localhost:3001/api/docs'
	@echo '  MinIO UI:  http://localhost:9001'
	@echo ''
	@echo '  Admin:     admin@geovision.io / Admin@123!'
