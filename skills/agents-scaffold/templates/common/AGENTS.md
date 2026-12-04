# {{PROJECT}}

Keep code, contracts and conventions in this single-repository project.

<!-- STACK_GUIDE -->

## Development Workflow

Follow global engineering guidelines within user and project requirements.

- Implement clear, reversible changes directly. Verify the outcome.
- Update the spec before material changes to behavior, contracts, architecture, data handling or migrations.
- Seek review when required or when a consequential decision remains open. Carry approvals forward.
- Consult [WORKFLOW.md](./WORKFLOW.md) for specs, contracts, plans or TDD. When dependencies, sequencing or acceptance checks warrant a plan, write it in `docs/plans/` and link any governing spec.

## Specifications & Contracts

Store governing contracts and conventions directly under `docs/`. Link each here by relative path, including API schemas, error codes, response envelopes, retries, authentication and domain contracts.

<!-- Add links here. -->

Fix contract violations or agree on a contract change first. Feature designs in `docs/specs/` capture intent and need no index entry. Verify current behavior against code and flag stale designs. Create directories with their first document.

### Convention Documents

Use `code-conventions` when available. Otherwise follow project guidance unless the host requires the skill.

Define settled terms in [CONTEXT.md](./CONTEXT.md). For domain-driven designs, document bounded contexts, aggregate roots, their invariants and interfaces between contexts.

## Build & Verification

- `make help` lists targets.
- `make test` runs project tests once you replace its failing placeholder with the test command.
- `make check` runs all configured quality checks, including formatting, lint and tests. Wire each applicable prerequisite to its command and remove inapplicable ones. Unconfigured prerequisites fail.

Record the stack, verified commands and coverage here. Use focused checks for local edits and full checks for cross-module changes or releases. On GitHub, mirror working checks in `.github/workflows/`. Add deployment or release workflows once the process is chosen.

## Progress Tracking

Consult [ROADMAP.md](./ROADMAP.md) when planning or resuming tracked work or when sequencing or blockers matter. Update tracked status and decisions. Keep implemented work **In Progress** until verified, record verification in **Done**, and put uncertainties in **Open Questions**. Routine untracked edits and read-only work need no entry.

Document current usage in [README.md](./README.md).
