import { isAdminAuthenticated } from "@/lib/adminAuth";
import { redirect } from "next/navigation";
import { listJobs } from "@/lib/jobs";
import JobsClient from "./JobsClient";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  try {
    const jobs = await listJobs();
    return <JobsClient initialJobs={jobs} />;
  } catch {
    return <JobsClient initialJobs={[]} error="Could not load jobs. Check DATABASE_URL." />;
  }
}
