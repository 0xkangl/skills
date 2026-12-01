# ==============================================================================
# {{PROJECT}} - Makefile
# ==============================================================================

# --- Variables ----------------------------------------------------------------

APP_NAME        := {{PROJECT}}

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
build: ## Build for production
	@echo "TODO: define build command"

# ==============================================================================
# DEV
# ==============================================================================

.PHONY: dev
dev: ## Start dev server
	@echo "TODO: define dev command"

# ==============================================================================
# DEPENDENCY MANAGEMENT
# ==============================================================================

.PHONY: install
install: ## Install dependencies
	@echo "TODO: define install command"

# ==============================================================================
# TESTING
# ==============================================================================

.PHONY: test
test: ## Run tests
	$(error $@ is not configured; replace this recipe with the project test command)

# ==============================================================================
# CODE QUALITY
# ==============================================================================

.PHONY: lint
lint: ## Run linter
	$(error $@ is not configured; replace this recipe with the project lint command)

.PHONY: fmt
fmt: ## Format code
	$(error $@ is not configured; replace this recipe with the project formatting command)

.PHONY: check
check: fmt lint test ## Run all quality checks (fmt + lint + test)

.PHONY: release-check
release-check: lint test ## Pre-release checks (lint + test)

# ==============================================================================
# TOOLCHAIN
# ==============================================================================

.PHONY: tools-check
tools-check: ## Report Node availability (informational)
	@echo "Checking tools..."
	@which node            > /dev/null 2>&1 && echo "  ✓ node"     || echo "  ✗ node     (https://nodejs.org/)"

# ==============================================================================
# HOUSEKEEPING
# ==============================================================================

.PHONY: clean
clean: ## Remove build artifacts and generated files
	@echo "TODO: define clean command"
