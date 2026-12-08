// Shared helpers for starting a Daily Labor Report or JSA from any job —
// a work order or a project — independently of the work order screen.

const OPEN_STATUSES = new Set(["draft", "in_progress"]);

export function todayISO() {
  return new Date().toISOString().split("T")[0];
}

export function jobKey(mode, id) {
  return `${mode === "project" ? "project" : "wo"}:${id}`;
}

// Normalizes a work order into the job shape the report builders expect.
export function workOrderJob(wo) {
  if (!wo) return null;
  return {
    key: jobKey("work_order", wo.id),
    mode: "work_order",
    id: wo.id,
    jobNumber: wo.workOrderNumber || "",
    jobName: wo.title || "",
    customerId: wo.customerId || "",
    customerName: wo.customerName || "",
    projectId: wo.projectId || "",
    projectName: wo.projectName || "",
    projectNumber: wo.projectNumber || "",
    siteId: wo.siteId || "",
    siteName: wo.siteName || "",
    crewId: wo.assignedCrewId || "",
    crewName: wo.assignedCrewName || "",
    foremanMembershipId: wo.foremanMembershipId || "",
    foremanName: wo.foremanName || "",
    fieldSupervisorMembershipId: wo.fieldSupervisorMembershipId || "",
    fieldSupervisorName: wo.fieldSupervisorName || "",
    description: wo.description || "",
    scope: wo.scope || "",
  };
}

// Normalizes a project into the same shape (customerName resolved by the caller).
export function projectJob(project, customerName = "", projectNumber = "") {
  if (!project) return null;
  return {
    key: jobKey("project", project.id),
    mode: "project",
    id: project.id,
    jobNumber: projectNumber || project.projectNumber || "",
    jobName: project.name || "",
    customerId: project.customerId || "",
    customerName: customerName || project.customerName || "",
    projectId: project.id,
    projectName: project.name || "",
    projectNumber: projectNumber || project.projectNumber || "",
    siteId: project.primarySiteId || "",
    siteName: "",
    crewId: project.assignedCrewId || "",
    crewName: project.assignedCrewName || "",
    foremanMembershipId: "",
    foremanName: "",
    fieldSupervisorMembershipId: "",
    fieldSupervisorName: project.fieldSupervisorName || "",
    description: project.description || "",
    scope: project.scope || "",
  };
}

// Builds the create payload. Work-order reports keep the workOrder link;
// project reports link only to the project so they list under that project.
export function buildReportPayload(job, { reportType = "dlr", member, workDate, reportSequence } = {}) {
  const base = {
    projectId: job.projectId || "",
    projectName: job.projectName || "",
    projectNumber: job.projectNumber || "",
    customerId: job.customerId || "",
    customerName: job.customerName || "",
    siteId: job.siteId || "",
    siteName: job.siteName || "",
    crewId: job.crewId || "",
    crewName: job.crewName || "",
    foremanMembershipId: job.foremanMembershipId || "",
    foremanName: job.foremanName || "",
    fieldSupervisorMembershipId: job.fieldSupervisorMembershipId || "",
    fieldSupervisorName: job.fieldSupervisorName || "",
    workDate: workDate || todayISO(),
    createdByMembershipId: member?.id,
    createdByName: member ? `${member.firstName || ""} ${member.lastName || ""}`.trim() : "Field User",
  };

  if (job.mode === "work_order") {
    base.workOrderId = job.id;
    base.workOrderNumber = job.jobNumber || "";
  }

  if (reportType === "jsa") {
    return {
      ...base,
      jobDescription: job.jobName || "",
      scope: job.scope || job.description || "",
    };
  }

  return {
    ...base,
    reportSequence: reportSequence || 1,
  };
}

// Returns an already-open report for the same job and date, so tapping
// "New Report" twice continues the existing record instead of duplicating it.
export function findOpenDuplicate(reports, job, workDate) {
  return (reports || []).find((r) => {
    if (!r || r.workDate !== workDate) return false;
    if (!OPEN_STATUSES.has(r.status)) return false;
    return job.mode === "work_order"
      ? r.workOrderId === job.id
      : !r.workOrderId && r.projectId === job.id;
  });
}

// Next sequence number for a DLR on the same job and date.
export function nextReportSequence(reports, job, workDate) {
  const count = (reports || []).filter((r) =>
    r.workDate === workDate &&
    (job.mode === "work_order" ? r.workOrderId === job.id : r.projectId === job.id)
  ).length;
  return count + 1;
}