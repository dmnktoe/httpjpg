export interface SentryEnv {
  dsn: string | undefined;
  enableInDev: boolean | undefined;
  environment: string | undefined;
  appVersion: string | undefined;
}

export interface SentryRuntimeConfig {
  dsn: string | undefined;
  environment: string | undefined;
  release: string | undefined;
  isProduction: boolean;
  isEnabled: boolean;
}

/**
 * Each runtime hands in its own values: the server reads `env`, client and edge read
 * `publicEnv`, so the browser never loads the validated schema.
 */
export function getSentryConfig({
  dsn,
  enableInDev,
  environment,
  appVersion,
}: SentryEnv): SentryRuntimeConfig {
  const release =
    appVersion?.trim() ||
    process.env.GITHUB_SHA?.trim() ||
    process.env.npm_package_version?.trim() ||
    undefined;
  const isProduction = environment === "production";
  return {
    dsn,
    environment,
    release,
    isProduction,
    isEnabled: Boolean(dsn) && (isProduction || Boolean(enableInDev)),
  };
}
