/**
 * Minimal types for the Cloudflare bindings this site uses. (The full
 * `wrangler types` output also retypes browser globals such as fetch/Response,
 * which breaks the React islands, so only what we need is declared here.)
 */
interface D1Meta {
  changes: number;
}
interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: D1Meta;
}
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}

declare module 'cloudflare:workers' {
  export const env: {
    DB?: D1Database;
    SESSION_SECRET?: string;
    [key: string]: unknown;
  };
}
