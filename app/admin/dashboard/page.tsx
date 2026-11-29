import { isAdminAuthenticated } from '@/lib/adminAuth';
import { listProjects } from '@/lib/projects';
import { initDb, getDb } from '@/lib/db';
import { redirect } from 'next/navigation';
import AdminDashboardClient, { type DashStats, type RecentLead } from './AdminDashboardClient';

export const dynamic = 'force-dynamic';

async function loadStats(): Promise<{ stats: DashStats; recent: RecentLead[] }> {
  const sql = getDb();
  const [q, inv, recent] = await Promise.all([
    sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE quote_sent_at IS NULL)::int AS needs_quote,
        COUNT(*) FILTER (WHERE quote_sent_at IS NOT NULL AND COALESCE(accepted, FALSE) = FALSE)::int AS awaiting,
        COUNT(*) FILTER (WHERE COALESCE(accepted, FALSE) = TRUE)::int AS accepted,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days')::int AS this_week
      FROM quotes
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE status <> 'paid')::int AS unpaid,
        COALESCE(SUM(amount) FILTER (WHERE status <> 'paid'), 0)::float AS unpaid_total
      FROM invoices
    `,
    sql`
      SELECT q.id, q.service, q.quote_sent_at, q.accepted, q.final_quote, q.created_at, COALESCE(q.contact_name, c.name) AS name, COALESCE(q.contact_suburb, c.suburb) AS suburb
      FROM quotes q LEFT JOIN customers c ON c.id = q.customer_id
      ORDER BY q.created_at DESC LIMIT 5
    `,
  ]);
  return {
    stats: {
      total: q[0].total, needsQuote: q[0].needs_quote, awaiting: q[0].awaiting,
      accepted: q[0].accepted, thisWeek: q[0].this_week,
      unpaid: inv[0].unpaid, unpaidTotal: inv[0].unpaid_total,
    },
    recent: recent.map(r => ({
      id: r.id as string,
      name: (r.name as string | null) ?? "Unknown",
      suburb: (r.suburb as string | null) ?? "",
      service: (r.service as string | null) ?? "",
      sent: !!r.quote_sent_at,
      accepted: !!r.accepted,
      finalQuote: r.final_quote ? Number(r.final_quote) : null,
      createdAt: new Date(r.created_at as string).toISOString(),
    })),
  };
}

export default async function AdminDashboardPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin/login');

  // Query first; only run migrations if tables don't exist yet.
  const load = () => Promise.all([listProjects(), loadStats()]);
  const [projects, { stats, recent }] = await load().catch(async () => {
    await initDb();
    return load();
  });
  return <AdminDashboardClient projects={projects} stats={stats} recent={recent} />;
}
