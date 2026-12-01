# ==============================================================================
# {{PROJECT}} - Makefile
# ==============================================================================

# --- Variables ----------------------------------------------------------------

APP_NAME        := {{PROJECT}}
BIN_DIR         := bin

VERSION         ?= $(shell git describe --tags --always --dirty 2>/dev/null || echo dev)
COMMIT          ?= $(shell git rev-parse --short HEAD 2>/dev/null || echo none)
BUILD_TIME      := $(shell date -u +%Y-%m-%dT%H:%M:%SZ)

# Database
DATABASE_URL    ?= $(shell grep -E '^DATABASE_URL' .env 2>/dev/null | cut -d= -f2-)

# Docker
DOCKER_IMAGE    ?= $(APP_NAME)
DOCKER_TAGS     := -t $(DOCKER_IMAGE):$(VERSION) -t $(DOCKER_IMAGE):latest
DOCKER_BUILD_ARGS := \
	--build-arg VERSION="$(VERSION)" \
	--build-arg COMMIT="$(COMMIT)" \
	--build-arg BUILD_TIME="$(BUILD_TIME)"

# Colors
CYAN  := \033[36m
RESET := \033[0m
BOLD  := \033[1m

.DEFAULT_GOAL := help

# ==============================================================================
# HELP
# ==============================================================================

.PHONY: help
help: ## Show this help
	@echo ""
	@echo "$(BOLD){{PROJECT}}$(RESET)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"} /^[a-zA-Z_-]+:.*?##/ { printf "  $(CYAN)%-20s$(RESET) %s\n", $$1, $$2 }' $(MAKEFILE_LIST)
	@echo ""

# ==============================================================================
# BUILD
# ==============================================================================

.PHONY: build
build: ## Build server binary
	@echo "TODO: define build command"

.PHONY: run
run: ## Run server (requires DATABASE_URL)
	@echo "TODO: define run command"

# ==============================================================================
# DEV
# ==============================================================================

.PHONY: dev
dev: ## Start dev server with hot reload
	@echo "TODO: define dev command"

# ==============================================================================
# DATABASE
# ==============================================================================

.PHONY: db-up
db-up: ## Start local database via docker compose
	docker compose up -d

.PHONY: db-down
db-down: ## Stop local database
	docker compose down

.PHONY: migrate-up
migrate-up: ## Run all pending migrations
	@test -n "$(DATABASE_URL)" || (echo "DATABASE_URL is not set. Check your .env file." && exit 1)
	@echo "TODO: define migrate-up command"

.PHONY: migrate-down
migrate-down: ## Roll back the last migration step
	@test -n "$(DATABASE_URL)" || (echo "DATABASE_URL is not set." && exit 1)
	@echo "TODO: define migrate-down command"

# ==============================================================================
# DEPENDENCY MANAGEMENT
# ==============================================================================

.PHONY: deps
deps: ## Install / download all dependencies
	@echo "TODO: define deps command"

# ==============================================================================
# TESTING
# ==============================================================================

.PHONY: test
test: ## Run tests
	$(error $@ is not configured; replace this recipe with the project test command)

.PHONY: test-cover
test-cover: ## Generate coverage report
	$(error $@ is not configured; replace this recipe with the coverage command)

# ==============================================================================
# CODE QUALITY
# ==============================================================================

.PHONY: lint
lint: ## Run linter
	$(error $@ is not configured; replace this recipe with the project lint command)

.PHONY: fmt
fmt: ## Format code
	$(error $@ is not configured; replace this recipe with the project formatting command)

.PHONY: govulncheck
govulncheck: ## Scan for known vulnerabilities in dependencies
	$(error $@ is not configured; configure the project scan or remove this prerequisite if inapplicable)

.PHONY: check
check: fmt lint govulncheck test ## Run all quality checks (fmt + lint + govulncheck + test)

.PHONY: release-check
release-check: lint govulncheck test ## Pre-release checks (lint + govulncheck + test)

# ==============================================================================
# DOCKER
# ==============================================================================

.PHONY: docker
docker: release-check ## Build Docker image with version tags (runs release-check)
	docker build $(DOCKER_TAGS) $(DOCKER_BUILD_ARGS) .

.PHONY: docker-build
docker-build: ## Build Docker image without running checks
	docker build $(DOCKER_TAGS) $(DOCKER_BUILD_ARGS) .

# ==============================================================================
# TOOLCHAIN
# ==============================================================================

.PHONY: tools
tools: ## Install / update all dev tools
	@echo "TODO: define tools install command"

.PHONY: tools-check
tools-check: ## Report Docker and Docker Compose availability (informational)
	@echo "Checking tools..."
	@which docker        > /dev/null 2>&1 && echo "  ✓ docker"        || echo "  ✗ docker        (https://docs.docker.com/get-docker/)"
	@which docker        > /dev/null 2>&1 && docker compose version > /dev/null 2>&1 && echo "  ✓ docker compose" || echo "  ✗ docker compose (included with Docker Desktop)"

# ==============================================================================
# HOUSEKEEPING
# ==============================================================================

.PHONY: clean
clean: ## Remove build artifacts and generated files
	rm -rf $(BIN_DIR)
	@echo "Cleaned."

.PHONY: env-check
env-check: ## Report whether DATABASE_URL is set (informational)
	@echo "Checking required env vars..."
	@test -n "$(DATABASE_URL)"   && echo "  ✓ DATABASE_URL"     || echo "  ✗ DATABASE_URL not set"
