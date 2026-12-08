import { getDb, withDb } from "./db";
import { getLead } from "./leads";

export type JobStatus = "to_do" | "in_progress" | "completed" | "paid";

export const JOB_STATUSES: JobStatus[] = ["to_do", "in_progress", "completed", "paid"];

export const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  to_do: "To do",
  in_progress: "In progress",
  completed: "Completed",
  paid: "Paid",
};

export interface Job {
  id: string;
  leadId?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  service?: string;
  finalQuote?: number;
  address: string;
  scheduledDate: string;
  scheduledTime?: string;
  status: JobStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

function rowToJob(r: Record<string, unknown>): Job {
  return {
    id: r.id as string,
    leadId: (r.lead_id as string) ?? undefined,
    customerName: (r.customer_name as string) ?? undefined,
    customerPhone: (r.customer_phone as string) ?? undefined,
    customerEmail: (r.customer_email as string) ?? undefined,
    service: (r.service as string) ?? undefined,
    finalQuote: r.final_quote != null ? Number(r.final_quote) : undefined,
    address: r.address as string,
    scheduledDate: r.scheduled_date ? new Date(r.scheduled_date as string).toISOString().slice(0, 10) : "",
    scheduledTime: (r.scheduled_time as string) ?? undefined,
    status: ((r.status as string) ?? "to_do") as JobStatus,
    notes: (r.notes as string) ?? undefined,
    createdAt: r.created_at ? new Date(r.created_at as string).toISOString() : "",
    updatedAt: r.updated_at ? new Date(r.updated_at as string).toISOString() : "",
  };
}

export async function listJobs(): Promise<Job[]> {
  return withDb(sql => sql`SELECT * FROM jobs ORDER BY scheduled_date ASC, scheduled_time ASC NULLS LAST, created_at DESC`)
    .then(rows => rows.map(rowToJob));
}

export async function getJob(id: string): Promise<Job | null> {
  const rows = await withDb(sql => sql`SELECT * FROM jobs WHERE id = ${id}`);
  return rows[0] ? rowToJob(rows[0]) : null;
}

export interface CreateJobInput {
  leadId?: string;
  address: string;
  scheduledDate: string;
  scheduledTime?: string;
  notes?: string;
}

export async function createJobFromLead(input: CreateJobInput): Promise<Job> {
  const id = `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  let customerName: string | undefined;
  let customerPhone: string | undefined;
  let customerEmail: string | undefined;
  let service: string | undefined;
  let finalQuote: number | undefined;

  if (input.leadId) {
    const lead = await getLead(input.leadId);
    if (lead) {
      customerName = lead.name;
      customerPhone = lead.phone;
      customerEmail = lead.email;
      service = lead.service;
      finalQuote = lead.finalQuote;
    }
  }

  const sql = getDb();
  await sql`
    INSERT INTO jobs (
      id, lead_id, customer_name, customer_phone, customer_email,
      service, final_quote, address, scheduled_date, scheduled_time, notes
    ) VALUES (
      ${id}, ${input.leadId ?? null},
      ${customerName ?? null}, ${customerPhone ?? null}, ${customerEmail ?? null},
      ${service ?? null}, ${finalQuote ?? null},
      ${input.address}, ${input.scheduledDate}, ${input.scheduledTime ?? null},
      ${input.notes ?? null}
    )
  `;
  const created = await getJob(id);
  if (!created) throw new Error("Failed to load created job");
  return created;
}

export interface UpdateJobInput {
  status?: JobStatus;
  address?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  notes?: string;
}

export async function updateJob(id: string, patch: UpdateJobInput): Promise<void> {
  const sql = getDb();
  await sql`
    UPDATE jobs SET
      status         = COALESCE(${patch.status ?? null}, status),
      address        = COALESCE(${patch.address ?? null}, address),
      scheduled_date = COALESCE(${patch.scheduledDate ?? null}::date, scheduled_date),
      scheduled_time = COALESCE(${patch.scheduledTime ?? null}, scheduled_time),
      notes          = COALESCE(${patch.notes ?? null}, notes),
      updated_at     = NOW()
    WHERE id = ${id}
  `;
}

export async function deleteJob(id: string): Promise<void> {
  const sql = getDb();
  await sql`DELETE FROM jobs WHERE id = ${id}`;
}
