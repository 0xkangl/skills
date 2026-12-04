APP_NAME := {{PROJECT}}

.DEFAULT_GOAL := help
.PHONY: help run test fmt lint check

help: ## List available commands
	@echo "$(APP_NAME)"
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  %-12s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

run: ## Run the local task
	$(error $@ is not configured; replace this recipe with the local processing command)

test: ## Run tests
	$(error $@ is not configured; replace this recipe with the project test command)

fmt: ## Format code
	$(error $@ is not configured; replace this recipe with the project formatting command)

lint: ## Run linter
	$(error $@ is not configured; replace this recipe with the project lint command)

check: fmt lint test ## Run formatting, lint and tests
