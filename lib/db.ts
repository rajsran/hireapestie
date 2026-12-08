import { neon } from "@neondatabase/serverless";

export function getDb() {
  return neon(process.env.DATABASE_URL!);
}

// Memoised — runs migrations only once per server process, not per request.
let _initPromise: Promise<void> | null = null;

export function initDb(): Promise<void> {
  if (_initPromise) return _initPromise;
  _initPromise = _runMigrations().catch(err => {
    _initPromise = null; // allow retry on next request if it fails
    throw err;
  });
  return _initPromise;
}

// Fast path for reads: run the query straight away and only run migrations
// (and retry once) if it fails, e.g. because a table doesn't exist yet.
export async function withDb<T>(fn: (sql: ReturnType<typeof getDb>) => Promise<T>): Promise<T> {
  const sql = getDb();
  try {
    return await fn(sql);
  } catch {
    await initDb();
    return fn(sql);
  }
}

async function _runMigrations(): Promise<void> {
  const sql = getDb();

  // customers must exist before quotes (FK), quotes before invoices (FK)
  await sql`
    CREATE TABLE IF NOT EXISTS customers (
      id          TEXT PRIMARY KEY,
      name        TEXT,
      email       TEXT UNIQUE,
      phone       TEXT,
      suburb      TEXT,
      postcode    TEXT,
      created_at  TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS quotes (
      id             TEXT PRIMARY KEY,
      customer_id    TEXT REFERENCES customers(id),
      service        TEXT,
      levels         TEXT,
      roof_type      TEXT,
      bedrooms       TEXT,
      panels         TEXT,
      type           TEXT,
      size           TEXT,
      timeline       TEXT,
      estimate_low   INTEGER,
      estimate_high  INTEGER,
      final_quote    NUMERIC,
      quote_sent_at  TIMESTAMPTZ,
      pdf_url        TEXT,
      short_id       TEXT,
      accepted       BOOLEAN DEFAULT FALSE,
      accepted_at    TIMESTAMPTZ,
      address        TEXT,
      created_at     TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // invoices + projects are independent of each other — run in parallel
  await Promise.all([
    sql`
      CREATE TABLE IF NOT EXISTS invoices (
        id             TEXT PRIMARY KEY,
        invoice_number TEXT UNIQUE,
        customer_id    TEXT REFERENCES customers(id),
        quote_id       TEXT REFERENCES quotes(id),
        amount         NUMERIC NOT NULL,
        status         TEXT DEFAULT 'draft',
        due_date       DATE,
        paid_at        TIMESTAMPTZ,
        notes          TEXT,
        pdf_url        TEXT,
        service        TEXT,
        created_at     TIMESTAMPTZ DEFAULT NOW()
      )
    `,
    sql`
      CREATE TABLE IF NOT EXISTS projects (
        id          TEXT PRIMARY KEY,
        title       TEXT NOT NULL DEFAULT '',
        description TEXT DEFAULT '',
        image_urls  TEXT[] DEFAULT '{}',
        created_at  TIMESTAMPTZ DEFAULT NOW()
      )
    `,
  ]);

  // Job applications from the public /join page
  await sql`
    CREATE TABLE IF NOT EXISTS applicants (
      id             TEXT PRIMARY KEY,
      full_name      TEXT NOT NULL,
      email          TEXT NOT NULL,
      phone          TEXT NOT NULL,
      suburb         TEXT,
      postcode       TEXT,
      role           TEXT,
      experience     TEXT,
      pest_licence   TEXT,
      licence_number TEXT,
      drivers_licence BOOLEAN DEFAULT FALSE,
      work_rights    TEXT,
      availability   TEXT,
      start_date     TEXT,
      message        TEXT,
      resume_url     TEXT,
      status         TEXT DEFAULT 'new',
      created_at     TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_applicants_created_at ON applicants(created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_applicants_status ON applicants(status)`;

  // Jobs — scheduled work converted from a lead/quote
  await sql`
    CREATE TABLE IF NOT EXISTS jobs (
      id              TEXT PRIMARY KEY,
      lead_id         TEXT REFERENCES quotes(id) ON DELETE SET NULL,
      customer_name   TEXT,
      customer_phone  TEXT,
      customer_email  TEXT,
      service         TEXT,
      final_quote     NUMERIC,
      address         TEXT NOT NULL,
      scheduled_date  DATE NOT NULL,
      scheduled_time  TEXT,
      status          TEXT DEFAULT 'to_do',
      notes           TEXT,
      created_at      TIMESTAMPTZ DEFAULT NOW(),
      updated_at      TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_jobs_status         ON jobs(status)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_jobs_scheduled_date ON jobs(scheduled_date)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_jobs_lead_id        ON jobs(lead_id)`;

  // All ALTER TABLE migrations in parallel — safe since they're idempotent
  await Promise.all([
    sql`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS service TEXT`,
    sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS property_size TEXT`,
    sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS service_detail TEXT`,
    sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS photo_url TEXT`,
    sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS photo_urls TEXT`,
    sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS notes TEXT`,
    // Contact details exactly as submitted with THIS quote, so a later quote from
    // the same email (which updates the shared customer row) can't rewrite history.
    sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS contact_name TEXT`,
    sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS contact_email TEXT`,
    sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS contact_phone TEXT`,
    sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS contact_suburb TEXT`,
    sql`ALTER TABLE quotes ADD COLUMN IF NOT EXISTS contact_postcode TEXT`,
  ]);

  // Indexes — all idempotent, all in parallel
  await Promise.all([
    sql`CREATE INDEX IF NOT EXISTS idx_quotes_customer_id  ON quotes(customer_id)`,
    sql`CREATE INDEX IF NOT EXISTS idx_quotes_created_at   ON quotes(created_at DESC)`,
    sql`CREATE INDEX IF NOT EXISTS idx_invoices_customer_id ON invoices(customer_id)`,
    sql`CREATE INDEX IF NOT EXISTS idx_invoices_quote_id   ON invoices(quote_id)`,
    sql`CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON invoices(created_at DESC)`,
    sql`CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers(created_at DESC)`,
    sql`CREATE INDEX IF NOT EXISTS idx_quotes_short_id       ON quotes(short_id)`,
    sql`CREATE INDEX IF NOT EXISTS idx_quotes_status         ON quotes(accepted, quote_sent_at)`,
    sql`CREATE INDEX IF NOT EXISTS idx_quotes_contact_email  ON quotes(contact_email)`,
    sql`CREATE INDEX IF NOT EXISTS idx_invoices_status       ON invoices(status)`,
    sql`CREATE INDEX IF NOT EXISTS idx_customers_email       ON customers(LOWER(email))`,
  ]);
}

export interface DbCustomer {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  suburb?: string;
  postcode?: string;
  created_at: string;
}

export interface DbQuote {
  id: string;
  customer_id?: string;
  service?: string;
  levels?: string;
  roof_type?: string;
  bedrooms?: string;
  panels?: string;
  type?: string;
  size?: string;
  timeline?: string;
  estimate_low?: number;
  estimate_high?: number;
  final_quote?: number;
  quote_sent_at?: string;
  pdf_url?: string;
  short_id?: string;
  accepted: boolean;
  accepted_at?: string;
  address?: string;
  created_at: string;
}

export interface DbInvoice {
  id: string;
  invoice_number: string;
  customer_id?: string;
  quote_id?: string;
  amount: number;
  status: "draft" | "sent" | "paid";
  due_date?: string;
  paid_at?: string;
  notes?: string;
  pdf_url?: string;
  service?: string;
  created_at: string;
}
