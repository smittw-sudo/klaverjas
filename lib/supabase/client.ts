// Local mock — no Supabase, uses Express backend on port 3001

const BASE_URL = typeof window !== 'undefined'
  ? (window.location.port === '5173' ? 'http://localhost:3001' : '')
  : 'http://localhost:3001'

// Lokale "realtime": na een schrijfactie krijgen geabonneerde kanalen dezelfde events
// als bij Supabase (overgenomen uit de handmatige patch in de draaiende versie van 27 okt).
type Sub = { table: string; event: string; filter?: string; cb: (payload: unknown) => void }
type Descriptor = { table: string; op: string; filters: Array<{ type: string; col: string; val?: unknown }> }
const subscriptions = new Set<Sub>()

function matches(sub: Sub, row: Record<string, unknown>) {
  if (!sub.filter) return true
  const m = /^(\w+)=eq\.(.*)$/.exec(sub.filter)
  if (!m) return true
  return !(m[1] in row) || String(row[m[1]]) === m[2]
}

function emit(c: Descriptor, r: { data?: unknown; error?: unknown } | null) {
  if (!r || r.error || c.op === 'select') return
  const type = c.op === 'insert' ? 'INSERT' : c.op === 'delete' ? 'DELETE' : 'UPDATE'
  let rows: Array<Record<string, unknown>> = r.data == null ? [] : Array.isArray(r.data) ? r.data : [r.data as Record<string, unknown>]
  if (type === 'DELETE') {
    const old: Record<string, unknown> = {}
    ;(c.filters || []).forEach(f => { if (f.type === 'eq') old[f.col] = f.val })
    rows = [old]
  }
  rows.forEach(row => subscriptions.forEach(sub => {
    if (sub.table !== c.table) return
    if (sub.event !== '*' && sub.event !== type) return
    if (!matches(sub, row)) return
    try {
      sub.cb({ eventType: type, new: type === 'DELETE' ? {} : row, old: type === 'DELETE' ? row : {} })
    } catch (e) { console.error(e) }
  }))
}

function localChannel() {
  const subs: Sub[] = []
  const ch = {
    on(_type: string, opts: { table: string; event?: string; filter?: string }, cb: (payload: unknown) => void) {
      subs.push({ table: opts.table, event: opts.event || '*', filter: opts.filter, cb })
      return ch
    },
    subscribe() { subs.forEach(s => subscriptions.add(s)); return ch },
    unsubscribe() { subs.forEach(s => subscriptions.delete(s)) },
  }
  return ch
}

// Rijen komen als losse JSON terug, net als bij supabase-js zonder gegenereerde types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any

type QueryError = { message: string } | null

class QueryBuilder<T = Row[]> {
  private _table: string
  private _op = 'select'
  private _data: unknown = null
  private _columns = '*'
  private _filters: Array<{ type: string; col: string; val?: unknown; vals?: unknown[] }> = []
  private _order: { col: string; ascending: boolean } | null = null
  private _limit: number | null = null
  private _single = false
  private _upsertOpts: unknown = null

  constructor(table: string) { this._table = table }

  // select() na insert/update/upsert mag de operatie niet terugzetten naar 'select' (patch uit de draaiende versie)
  select(columns = '*') { this._columns = columns; return this }
  insert(data: unknown) { this._op = 'insert'; this._data = data; return this }
  update(data: unknown) { this._op = 'update'; this._data = data; return this }
  delete() { this._op = 'delete'; return this }
  upsert(data: unknown, opts?: unknown) { this._op = 'upsert'; this._data = data; this._upsertOpts = opts; return this }
  eq(col: string, val: unknown) { this._filters.push({ type: 'eq', col, val }); return this }
  neq(col: string, val: unknown) { this._filters.push({ type: 'neq', col, val }); return this }
  in(col: string, vals: unknown[]) { this._filters.push({ type: 'in', col, vals }); return this }
  is(col: string, val: unknown) { this._filters.push({ type: 'is', col, val }); return this }
  order(col: string, opts?: { ascending?: boolean }) {
    this._order = { col, ascending: opts?.ascending !== false }
    return this
  }
  limit(n: number) { this._limit = n; return this }
  single(): QueryBuilder<Row> { this._single = true; return this as unknown as QueryBuilder<Row> }

  then(resolve: (v: { data: T | null; error: QueryError }) => void, _reject?: (e: unknown) => void) {
    const descriptor = {
      table: this._table, op: this._op, data: this._data,
      columns: this._columns, filters: this._filters,
      order: this._order, limit: this._limit,
      single: this._single, upsertOpts: this._upsertOpts,
    }
    fetch(`${BASE_URL}/api/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(descriptor),
    })
      .then(r => r.json())
      .then(r => { resolve(r); emit(descriptor, r) })
      .catch(err => resolve({ data: null, error: { message: String(err?.message ?? err) } }))
  }
}

const LOCAL_USER = { id: 'local-user', email: 'thuis@klaverjas.app' }

const mockAuth = {
  getUser: async () => ({ data: { user: LOCAL_USER }, error: null }),
  getSession: async () => ({ data: { session: { user: LOCAL_USER } }, error: null }),
  onAuthStateChange: (cb: (event: string, session: unknown) => void) => {
    setTimeout(() => cb('SIGNED_IN', { user: LOCAL_USER }), 0)
    return { data: { subscription: { unsubscribe: () => {} } } }
  },
  signInWithPassword: async (_: unknown) => ({ data: { user: LOCAL_USER }, error: null }),
  signUp: async (_: unknown) => ({ data: { user: LOCAL_USER }, error: null }),
  signOut: async () => ({ error: null }),
}

export function createClient() {
  return {
    from: <T = Row[]>(table: string) => new QueryBuilder<T>(table),
    auth: mockAuth,
    channel: (_name: string) => localChannel(),
    removeChannel: (ch: { unsubscribe?: () => void } | null) => { ch?.unsubscribe?.() },
  }
}
