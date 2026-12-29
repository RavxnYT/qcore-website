/** Two test runs at the same time need different numbers: set E2E_PORT. */
export const PORT = Number(process.env.E2E_PORT ?? 3200)
export const ADMIN_PORT = PORT + 45
export const DATABASE_PORT = PORT + 90
