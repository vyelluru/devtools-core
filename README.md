# @company/devtools-core

Shared utilities for internal developer tooling.

**Owner:** DevX Team · #devx on Slack

## Installation

```bash
npm install @company/devtools-core --registry https://npm.company.internal
```

## Modules

- **TokenManager** — access token lifecycle with auto-refresh
- **validateConfig(config)** — validates config against current schema (v2)
- **ApiClient** — axios client with auth injection and retry logic
