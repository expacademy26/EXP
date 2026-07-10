// Seeds the CyberTech Enterprise Center of Excellence so the COE Hub
// (/lxp/coe) has its first center. Idempotent: updates the existing row
// on re-run instead of duplicating it.
// Run with: npm run seed:cox
import { db, pool } from "./db";
import { centersOfExcellence } from "@shared/schema";
import { eq } from "drizzle-orm";

const JOB_ROLES = [
  {
    title: "SOC Analyst",
    department: "Security Operations",
    description: "Monitor security events and investigate alerts",
  },
  {
    title: "Incident Responder",
    department: "Incident Response",
    description: "Handle security incidents and breaches",
  },
  {
    title: "Threat Hunter",
    department: "Threat Intelligence",
    description: "Proactively search for hidden threats",
  },
  {
    title: "Security Engineer",
    department: "Security Engineering",
    description: "Build and maintain security infrastructure",
  },
  {
    title: "Penetration Tester",
    department: "Red Team",
    description: "Test systems for vulnerabilities ethically",
  },
  {
    title: "GRC Analyst",
    department: "Governance",
    description: "Manage compliance and risk programs",
  },
];

const CYBER_COE = {
  name: "Cyber Security Center of Excellence",
  stream: "cyber_coe" as const,
  description:
    "Experience real-world cybersecurity operations in a simulated Security Operations Center (SOC). Learn threat detection, incident response, and security analysis.",
  companyName: "CyberTech Enterprise",
  companyDescription:
    "A leading cybersecurity firm protecting enterprise organizations from advanced threats. Work alongside security analysts, incident responders, and threat hunters.",
  jobRoles: JSON.stringify(JOB_ROLES),
  color: "#0891b2", // cyan — matches the cyber_coe gradient in coe-hub.tsx
  isActive: true,
};

async function seed() {
  const [existing] = await db
    .select()
    .from(centersOfExcellence)
    .where(eq(centersOfExcellence.stream, "cyber_coe"));

  if (existing) {
    await db
      .update(centersOfExcellence)
      .set({ ...CYBER_COE, updatedAt: new Date() })
      .where(eq(centersOfExcellence.id, existing.id));
    console.log(`Updated existing COE: ${existing.id} (${CYBER_COE.name})`);
  } else {
    const [created] = await db
      .insert(centersOfExcellence)
      .values(CYBER_COE)
      .returning();
    console.log(`Created COE: ${created.id} (${created.name})`);
  }

  console.log("CyberTech Enterprise COE seeded successfully.");
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
