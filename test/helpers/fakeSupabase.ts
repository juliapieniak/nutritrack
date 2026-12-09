import type { SupabaseClient } from '@supabase/supabase-js';

export interface RecordedCall {
  table: string;
  method: string;
  args: unknown[];
}

const QUERY_METHODS = ['select', 'eq', 'gte', 'lte', 'or', 'ilike', 'order', 'limit', 'maybeSingle'];

/**
 * A minimal stand-in for the Supabase query builder. Every chained call is recorded,
 * and awaiting the query resolves to the result configured for that table.
 */
export function createFakeSupabase(results: Record<string, { data: unknown; error?: unknown }>) {
  const calls: RecordedCall[] = [];

  const client = {
    from(table: string) {
      const builder: Record<string, unknown> = {};
      for (const method of QUERY_METHODS) {
        builder[method] = (...args: unknown[]) => {
          calls.push({ table, method, args });
          return builder;
        };
      }
      builder.then = (
        resolve: (value: unknown) => unknown,
        reject: (reason: unknown) => unknown
      ) =>
        Promise.resolve({
          data: results[table]?.data ?? null,
          error: results[table]?.error ?? null,
        }).then(resolve, reject);
      return builder;
    },
  };

  return { client: client as unknown as SupabaseClient, calls };
}

export function callsFor(calls: RecordedCall[], table: string, method: string) {
  return calls.filter((call) => call.table === table && call.method === method);
}
