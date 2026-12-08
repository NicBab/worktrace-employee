import React from "react";
import SectionCard from "@/components/shared/SectionCard";
import {
  useLaborEntries, useMaterialEntries, useEquipmentEntries, useDelayEntries,
  useWorkSteps, useHazards,
} from "@/lib/hooks/useField";
import SignatureImage from "@/components/portal/SignatureImage";
import { DlrStatusBadge, JsaStatusBadge, RiskBandBadge } from "@/components/field/FieldStatusBadges";
import { signoffStatusOf } from "@/lib/portal/reportSignoff";
import { formatDate, formatTime, formatNumber } from "@/lib/format";

function Field({ label, value }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="min-w-0">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-sm mt-0.5 whitespace-pre-wrap break-words">{value}</p>
    </div>
  );
}

function Narrative({ title, value }) {
  if (!value || !String(value).trim()) return null;
  return (
    <SectionCard title={title}>
      <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">{value}</p>
    </SectionCard>
  );
}

function EntryTable({ title, columns, rows, description }) {
  if (!rows || rows.length === 0) return null;
  return (
    <SectionCard title={title} description={description} noBodyPadding>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted-foreground border-b border-border">
              {columns.map((c) => (
                <th key={c.label} className="px-3 py-2 font-medium whitespace-nowrap">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row, i) => (
              <tr key={row.id || i}>
                {columns.map((c) => (
                  <td key={c.label} className="px-3 py-2 text-xs align-top">
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

function checklistLabel(item) {
  if (typeof item === "string") return item;
  return item?.label || item?.name || item?.ppeName || item?.item || item?.description || "—";
}

function Checklist({ title, items }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <SectionCard title={title}>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            {checklistLabel(item)}
          </span>
        ))}
      </div>
    </SectionCard>
  );
}

function ObjectFields({ title, value }) {
  const entries = Object.entries(value || {}).filter(
    ([, v]) => v !== null && v !== undefined && v !== "" && typeof v !== "object"
  );
  if (entries.length === 0) return null;
  return (
    <SectionCard title={title}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {entries.map(([k, v]) => (
          <Field key={k} label={k.replace(/([A-Z])/g, " $1")} value={String(v)} />
        ))}
      </div>
    </SectionCard>
  );
}

export default function ReportDocumentView({ type, record, signature }) {
  const isDlr = type === "dlr";
  const dlrId = isDlr ? record.id : null;
  const jsaId = isDlr ? null : record.id;

  const { data: labor } = useLaborEntries(dlrId);
  const { data: materials } = useMaterialEntries(dlrId);
  const { data: equipment } = useEquipmentEntries(dlrId);
  const { data: delays } = useDelayEntries(dlrId);
  const { data: steps } = useWorkSteps(jsaId);
  const { data: hazards } = useHazards(jsaId);

  const jobLabel = record.workOrderNumber || record.projectNumber || record.projectName || "—";
  const signoffStatus = signoffStatusOf(record);

  return (
    <div className="space-y-4">
      <SectionCard
        title={isDlr ? "Daily Labor Report" : "Job Safety Analysis"}
        description={`${record.workDate ? formatDate(record.workDate) : ""}${record.siteName ? ` · ${record.siteName}` : ""}`}
        actions={isDlr ? <DlrStatusBadge status={record.status} /> : <JsaStatusBadge status={record.status} />}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Field label="Report date" value={record.workDate ? formatDate(record.workDate) : null} />
          <Field label="Job / project" value={jobLabel} />
          <Field label="Customer" value={record.customerName} />
          <Field label="Project" value={record.projectName} />
          <Field label="Site" value={record.siteName} />
          <Field label="Crew" value={record.crewName} />
          <Field label="Foreman" value={record.foremanName} />
          <Field label="Field supervisor" value={record.fieldSupervisorName} />
          <Field label="Shift" value={record.shift} />
          {isDlr ? (
            <>
              <Field label="Total labor hours" value={formatNumber(record.totalLaborHours || 0)} />
              <Field label="Headcount" value={record.headcount ?? 0} />
            </>
          ) : (
            <>
              <Field
                label="Highest risk"
                value={record.highestRiskBand ? <RiskBandBadge band={record.highestRiskBand} /> : null}
              />
              <Field label="Critical hazard" value={record.hasCriticalHazard ? "Yes" : "No"} />
            </>
          )}
          <Field label="Version" value={`v${record.version || 1}`} />
        </div>
      </SectionCard>

      {isDlr ? (
        <>
          <Narrative title="Work Summary" value={record.workSummary} />
          <Narrative title="Progress Notes" value={record.progressNotes} />
          <Narrative title="Tasks Completed" value={record.tasksCompleted} />
          <Narrative title="Tasks Remaining" value={record.tasksRemaining} />
          <Narrative title="Issues Discovered" value={record.issuesDiscovered} />
          <Narrative title="Recommendations" value={record.recommendations} />
          <Narrative title="Customer-Visible Notes" value={record.customerVisibleNotes} />
          <Narrative title="Next Planned Activity" value={record.nextPlannedActivity} />

          <EntryTable
            title="Labor"
            description="Crew members and hours recorded for this work period"
            rows={labor}
            columns={[
              { label: "Employee", render: (r) => r.memberName || "—" },
              { label: "Role", render: (r) => r.crewRole || r.laborClassification || "—" },
              {
                label: "Time",
                render: (r) =>
                  r.startedAt || r.endedAt
                    ? `${r.startedAt ? formatTime(r.startedAt) : "—"} – ${r.endedAt ? formatTime(r.endedAt) : "—"}`
                    : "—",
              },
              { label: "Reg", render: (r) => formatNumber(r.regularHours || 0) },
              { label: "OT", render: (r) => formatNumber(r.overtimeHours || 0) },
              { label: "Total hrs", render: (r) => formatNumber(r.totalHours || 0) },
              { label: "Task", render: (r) => r.taskCategory || "—" },
            ]}
          />

          <EntryTable
            title="Materials"
            rows={materials}
            columns={[
              { label: "Description", render: (r) => r.description || "—" },
              { label: "Part #", render: (r) => r.partNumber || "—" },
              { label: "Qty", render: (r) => `${formatNumber(r.quantity || 0)} ${r.unitOfMeasure || ""}`.trim() },
              { label: "Source", render: (r) => r.source || "—" },
            ]}
          />

          <EntryTable
            title="Equipment"
            rows={equipment}
            columns={[
              { label: "Description", render: (r) => r.description || "—" },
              { label: "Asset #", render: (r) => r.assetNumber || "—" },
              { label: "Operator", render: (r) => r.operatorName || "—" },
              {
                label: "Usage",
                render: (r) =>
                  r.usageQuantity ? `${formatNumber(r.usageQuantity)} ${r.usageUnit || ""}`.trim() : "—",
              },
              { label: "Ownership", render: (r) => r.ownershipType || "—" },
            ]}
          />

          <EntryTable
            title="Delays"
            rows={delays}
            columns={[
              { label: "Category", render: (r) => r.category || "—" },
              { label: "Description", render: (r) => r.description || "—" },
              { label: "Duration", render: (r) => `${formatNumber(r.durationMinutes || 0)} min` },
              { label: "Responsible", render: (r) => r.responsibleParty || "—" },
            ]}
          />

          <SectionCard title="Weather & Site Conditions">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Field label="Condition" value={record.weatherCondition} />
              <Field label="Temperature" value={record.weatherTemperature} />
              <Field
                label="Wind"
                value={`${record.weatherWindSpeed || ""} ${record.weatherWindDirection || ""}`.trim()}
              />
              <Field label="Precipitation" value={record.weatherPrecipitation} />
              <Field label="Ground conditions" value={record.weatherGroundConditions} />
              <Field label="Visibility" value={record.weatherVisibility} />
              <Field label="Work affected" value={record.weatherWorkAffected ? "Yes" : null} />
              <Field label="Weather notes" value={record.weatherNotes} />
            </div>
          </SectionCard>
        </>
      ) : (
        <>
          <Narrative title="Job Description" value={record.jobDescription} />
          <Narrative title="Scope of Work" value={record.scope} />
          <Narrative title="Site Conditions" value={record.siteConditions} />
          <Narrative
            title="Weather"
            value={
              record.weatherSummary ||
              [record.temperature, record.wind, record.precipitation].filter(Boolean).join(" · ")
            }
          />

          <EntryTable
            title="Work Steps"
            rows={steps}
            columns={[
              { label: "#", render: (r) => r.sequence ?? "—" },
              { label: "Task", render: (r) => r.taskDescription || "—" },
              { label: "Responsible", render: (r) => r.responsibleRole || "—" },
              { label: "Control measures", render: (r) => r.controlMeasures || "—" },
              { label: "Residual risk", render: (r) => r.residualRisk || "—" },
            ]}
          />

          <EntryTable
            title="Hazards & Controls"
            rows={hazards}
            columns={[
              { label: "Hazard", render: (r) => r.hazardTypeName || r.hazardCategory || "—" },
              { label: "Description", render: (r) => r.description || "—" },
              {
                label: "Initial",
                render: (r) => (r.initialRiskBand ? <RiskBandBadge band={r.initialRiskBand} /> : "—"),
              },
              {
                label: "Residual",
                render: (r) => (r.residualRiskBand ? <RiskBandBadge band={r.residualRiskBand} /> : "—"),
              },
              { label: "Controls", render: (r) => r.controlMeasures || "—" },
            ]}
          />

          <Checklist title="PPE Requirements" items={record.ppeChecklist} />
          <Checklist title="Safety Checks" items={record.safetyChecks} />
          <Checklist title="Permits" items={record.permits} />
          <ObjectFields title="Toolbox Talk" value={record.toolboxTalk} />
          <ObjectFields title="Emergency Plan" value={record.emergencyPlan} />
        </>
      )}

      {signoffStatus === "signed" && (
        <SectionCard title="Customer Sign-Off">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-sm font-medium">{record.customerSignerName || "Customer representative"}</p>
              <p className="text-xs text-muted-foreground">
                {[record.customerSignerTitle, record.customerSignerCompany].filter(Boolean).join(" · ")}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {record.customerSignedAt
                  ? `${formatDate(record.customerSignedAt)} at ${formatTime(record.customerSignedAt)}`
                  : ""}
                {" · Electronically signed via customer portal"}
              </p>
              {record.customerComments && (
                <p className="text-xs mt-2 whitespace-pre-wrap">{record.customerComments}</p>
              )}
            </div>
            {signature?.signatureImageFileUrl ? (
              <SignatureImage fileUri={signature.signatureImageFileUrl} />
            ) : (
              <p className="wt-signature-script text-2xl">{record.customerSignerName}</p>
            )}
          </div>
        </SectionCard>
      )}
    </div>
  );
}