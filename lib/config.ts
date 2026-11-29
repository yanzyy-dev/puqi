/**
 * Central project configuration.
 * Keep this file server-side. Never import it from a Client Component.
 * Redis credentials are embedded here as requested. Keep this project private.
 */
export const CONFIG = {
  redisUrl: 'https://harmless-bluegill-227102.upstash.io',
  redisToken: 'gQAAAAAAA3ceAAIgcDEwZTg0ZjEwN2JiNWY0MGY2OWFlODcxNDM2ODhmMTgwOA',
  adminEmail: 'yahoomarcelrikudo0@gmail.com',
  adminPassword: '201115',
  adminSessionSecret: '9d0aa051c8401d69303ca7abb29877837c3fd7340a2847d867e7bd957ad9bc18',
  appName: 'ALIGHT MOTION PREMIUM',
} as const;
