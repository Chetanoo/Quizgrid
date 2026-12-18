// Types of the API contract, used by both api and web.
// Only types belong here: they disappear at build time.

/** GET /api/health */
export interface HealthResponse {
  status: 'ok';
}
