/**
 * Environment variable validation.
 *
 * WHY: The original app started silently even with missing env vars, causing
 * cryptic runtime failures (e.g., JWT secret undefined → tokens never verify).
 * Fail-fast at startup is far safer and easier to debug.
 */

const REQUIRED_ENV_VARS = [
  'PORT',
  'DATABASE_URL',
  'JWT_SECRET_KEY',
  'JWT_EXPIRES_IN',
  'REFRESH_TOKEN_SECRET',
  'REFRESH_TOKEN_EXPIRES_IN',
];

export function validateEnv() {
  const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(
      `\n❌  Missing required environment variables:\n  ${missing.join('\n  ')}\n\nCopy .env.example to .env and fill in the values.\n`
    );
    process.exit(1);
  }

  // Warn about optional but recommended vars
  const optional = ['OPENAI_API_KEY', 'CLIENT_ORIGIN', 'EMAIL_HOST'];
  const missingOptional = optional.filter((key) => !process.env[key]);
  if (missingOptional.length > 0) {
    console.warn(
      `⚠️  Optional environment variables not set: ${missingOptional.join(', ')}`
    );
  }
}
