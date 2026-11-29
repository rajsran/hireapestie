import { isAdminAuthenticated } from "@/lib/adminAuth";
import { redirect } from "next/navigation";
import { withDb } from "@/lib/db";
import ApplicantsClient, { type Applicant } from "./ApplicantsClient";

export const dynamic = "force-dynamic";

export default async function ApplicantsPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  try {
    const rows = await withDb(sql => sql`SELECT * FROM applicants ORDER BY created_at DESC`);
    const applicants: Applicant[] = rows.map(r => ({
      id: r.id as string,
      fullName: r.full_name as string,
      email: r.email as string,
      phone: r.phone as string,
      suburb: (r.suburb as string) || "",
      postcode: (r.postcode as string) || "",
      role: (r.role as string) || "",
      experience: (r.experience as string) || "",
      pestLicence: (r.pest_licence as string) || "",
      licenceNumber: (r.licence_number as string) || "",
      driversLicence: !!r.drivers_licence,
      workRights: (r.work_rights as string) || "",
      availability: (r.availability as string) || "",
      startDate: (r.start_date as string) || "",
      message: (r.message as string) || "",
      resumeUrl: (r.resume_url as string) || "",
      status: (r.status as string) || "new",
      createdAt: new Date(r.created_at as string).toISOString(),
    }));
    return <ApplicantsClient applicants={applicants} />;
  } catch {
    return <ApplicantsClient applicants={[]} error="Could not connect to database. Check DATABASE_URL." />;
  }
}
