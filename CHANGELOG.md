# Changelog

## [1.3.0] - 2025-12-14
### Added
- ApiClient: retry logic with exponential back-off for 5xx/timeout (KAN-5)
- ApiClient: auth injection via axios request interceptor
- Config schema: schemaVersion field (KAN-2) — current version: "2"
- Config schema: optional api block with baseUrl, timeout, retries

## [1.0.0] - 2025-11-20
### Added
- Initial release: TokenManager, refreshToken, validateConfig, ApiClient
