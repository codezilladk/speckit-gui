<!--
SYNC IMPACT REPORT
==================
Version change: N/A → 1.0.0 (Initial adoption)
List of modified principles: N/A (First version)
Added sections:
  - Core Principles (5 principles for npm package development)
  - Code Quality Standards
  - Development Workflow
  - Governance
Removed sections: N/A
Templates requiring updates:
  - .specify/templates/plan-template.md ✅ (Constitution Check section compatible)
  - .specify/templates/spec-template.md ✅ (Requirements section compatible)
  - .specify/templates/tasks-template.md ✅ (Phase structure compatible)
  - .specify/templates/checklist-template.md ✅ (No constitution-specific refs)
  - .specify/templates/agent-file-template.md ✅ (No constitution-specific refs)
Follow-up TODOs: None
-->

# SpecKit GUI Constitution

## Core Principles

### I. Package-First Design

All features MUST be designed as modular, publishable npm package components. Each module
MUST have a clear, single responsibility. Dependencies MUST be explicitly declared and
version-locked. The package MUST work in both CommonJS and ES Module environments where
applicable. No circular dependencies are permitted.

**Rationale**: npm packages serve diverse consumers; modular design ensures flexibility,
testability, and reusability across different project contexts.

### II. JavaScript Best Practices

Code MUST follow modern JavaScript/TypeScript conventions:
- Use ES6+ features (const/let, arrow functions, destructuring, async/await)
- Prefer immutable data patterns; avoid mutation where possible
- Use strict mode (`"use strict"` or TypeScript strict mode)
- Handle errors explicitly with try/catch for async code
- Avoid `any` type in TypeScript; prefer explicit typing
- Use named exports over default exports for better tree-shaking

**Rationale**: Consistent, modern code patterns reduce bugs, improve maintainability, and
align with ecosystem expectations.

### III. Test-Driven Quality

Tests MUST accompany all public API surfaces. Unit tests cover individual functions and
modules. Integration tests verify module interactions. Test files MUST live alongside
source files or in a dedicated `tests/` directory mirroring source structure.

Required coverage:
- All exported functions MUST have at least one test
- Edge cases and error conditions MUST be tested
- Breaking changes MUST include updated tests

**Rationale**: Untested code is legacy code. Tests document behavior and prevent regressions.

### IV. Documentation Standards

Every public API MUST have JSDoc/TSDoc documentation including:
- Description of purpose
- Parameter types and descriptions
- Return type and description
- Example usage where applicable

README MUST include:
- Installation instructions
- Quick start example
- API reference or link to generated docs
- Contribution guidelines

**Rationale**: Good documentation reduces support burden and accelerates adoption.

### V. Semantic Versioning & Compatibility

The package MUST follow SemVer (MAJOR.MINOR.PATCH):
- MAJOR: Breaking API changes
- MINOR: New features, backward compatible
- PATCH: Bug fixes, backward compatible

Breaking changes MUST:
- Be documented in CHANGELOG.md
- Include migration guide when non-trivial
- Be communicated via deprecation warnings in prior minor versions when feasible

**Rationale**: Predictable versioning enables consumers to upgrade with confidence.

## Code Quality Standards

**Linting**: ESLint MUST be configured with a consistent ruleset (e.g., recommended +
project-specific rules). All code MUST pass linting before commit.

**Formatting**: Prettier or equivalent MUST enforce consistent code style. Format on save
is recommended.

**Type Safety**: TypeScript is preferred. If using JavaScript, JSDoc type annotations
MUST be used for public APIs.

**Security**: Dependencies MUST be audited regularly (`npm audit`). No high/critical
vulnerabilities in production dependencies.

**Performance**: Avoid blocking the event loop. Large operations SHOULD use streaming
or chunking patterns. Bundle size SHOULD be monitored for client-side usage.

## Development Workflow

**Branching**: Use feature branches; merge via pull request with review.

**Commits**: Use conventional commit format (`feat:`, `fix:`, `docs:`, `chore:`, etc.)
for automated changelog generation.

**CI/CD**: All PRs MUST pass:
- Linting
- Type checking (if TypeScript)
- Test suite
- Build verification

**Pre-commit Hooks**: Husky or similar SHOULD enforce linting and tests before commit.

**Release Process**:
1. Update version in package.json following SemVer
2. Update CHANGELOG.md
3. Create git tag
4. Publish to npm registry

## Governance

This constitution supersedes all other development practices for this project. All PRs
and code reviews MUST verify compliance with these principles.

**Amendment Process**:
1. Propose change via PR to this file
2. Document rationale for change
3. Obtain approval from project maintainers
4. Update version following SemVer (governance changes = MINOR or MAJOR)

**Compliance Review**: Constitution compliance SHOULD be reviewed quarterly or upon
significant project changes.

**Version**: 1.0.0 | **Ratified**: 2025-12-03 | **Last Amended**: 2025-12-03
