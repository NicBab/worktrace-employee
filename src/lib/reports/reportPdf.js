// Client-side PDF generation for individual DLR and JSA reports.
// Builds a clean, text-based summary document — print friendly and fast.

import { jsPDF } from "jspdf";
import { formatDate, formatTime, formatNumber } from "@/lib/format";
import { dlrStatusByKey, jsaStatusByKey, riskBandByKey } from "@/lib/ops/fieldConfig";

const MARGIN = 40;
const LABEL_WIDTH = 128;

function buildDoc({ title, subtitle, meta, sections }) {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - MARGIN * 2;
  let y = MARGIN;

  const ensureSpace = (needed) => {
    if (y + needed > pageHeight - MARGIN) {
      doc.addPage();
      y = MARGIN;
    }
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(20);
  doc.text(title, MARGIN, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(110);
  doc.text(subtitle, MARGIN, y);
  doc.setTextColor(20);
  y += 14;

  doc.setDrawColor(200);
  doc.line(MARGIN, y, pageWidth - MARGIN, y);
  y += 16;

  doc.setFontSize(9.5);
  meta.forEach(([label, value]) => {
    ensureSpace(18);
    doc.setFont("helvetica", "bold");
    doc.text(label, MARGIN, y);
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(String(value ?? "—"), contentWidth - LABEL_WIDTH);
    doc.text(lines, MARGIN + LABEL_WIDTH, y);
    y += Math.max(14, lines.length * 11) + 2;
  });

  sections.forEach(({ heading, body }) => {
    const text = String(body || "").trim();
    if (!text) return;
    ensureSpace(40);
    y += 12;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(heading.toUpperCase(), MARGIN, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.splitTextToSize(text, contentWidth).forEach((line) => {
      ensureSpace(13);
      doc.text(line, MARGIN, y);
      y += 11.5;
    });
  });

  const footerY = pageHeight - 24;
  doc.setFontSize(8);
  doc.setTextColor(140);
  doc.text(
    `Generated ${formatDate(new Date())} · WorkTrace`,
    MARGIN,
    footerY
  );
  return doc;
}

function signoffLabel(signoff) {
  if (!signoff) return "Pending Signature";
  return signoff.decision === "rejected" ? "Rejected — corrections requested" : "Signed";
}

function signoffSummary(signoff) {
  if (!signoff) return "";
  const who = [signoff.externalSignerName, signoff.externalSignerTitle].filter(Boolean).join(", ");
  const when = signoff.signedAt
    ? `${formatDate(signoff.signedAt)} at ${formatTime(signoff.signedAt)}`
    : "";
  const method =
    signoff.captureMethod === "typed" ? "Typed electronic signature" : "Drawn electronic signature";
  const lines = [
    `Decision: ${signoffLabel(signoff)}`,
    `Signer: ${who || "—"}`,
    `Date: ${when || "—"}`,
    `Method: ${method} (customer portal)`,
  ];
  if (signoff.externalSignerCompany) lines.push(`Organization: ${signoff.externalSignerCompany}`);
  if (signoff.comments) lines.push(`Comments: ${signoff.comments}`);
  if (signoff.statementText) lines.push(`Statement: ${signoff.statementText}`);
  return lines.join("\n");
}

export function dlrPdf(dlr, signoff) {
  return buildDoc({
    title: `Daily Labor Report ${dlr.dlrNumber || ""}`.trim(),
    subtitle: [dlr.workOrderNumber || dlr.projectNumber, dlr.customerName, formatDate(dlr.workDate)].filter(Boolean).join("  ·  "),
    meta: [
      ["Status", dlrStatusByKey(dlr.status)?.label || dlr.status],
      ["Report Date", formatDate(dlr.workDate)],
      ["Job #", dlr.workOrderNumber || dlr.projectNumber || dlr.projectName],
      ["Customer", dlr.customerName],
      ["Project", dlr.projectName],
      ["Site", dlr.siteName],
      ["Crew", dlr.crewName],
      ["Foreman", dlr.foremanName],
      ["Field Supervisor", dlr.fieldSupervisorName],
      ["Shift", dlr.shift],
      ["Total Labor Hours", formatNumber(dlr.totalLaborHours || 0)],
      ["Headcount", dlr.headcount ?? 0],
      ["Created By", dlr.createdByName],
      ["Submitted By", dlr.submittedByName],
      ["Approved By", dlr.approvedByName],
      ["Customer Signer", dlr.customerSignerName],
      ["Customer Sign-Off", signoffLabel(signoff)],
      ["Version", dlr.version || 1],
    ],
    sections: [
      { heading: "Work Summary", body: dlr.workSummary },
      { heading: "Progress Notes", body: dlr.progressNotes },
      { heading: "Tasks Completed", body: dlr.tasksCompleted },
      { heading: "Tasks Remaining", body: dlr.tasksRemaining },
      { heading: "Issues Discovered", body: dlr.issuesDiscovered },
      { heading: "Recommendations", body: dlr.recommendations },
      { heading: "Internal Notes", body: dlr.internalNotes },
      { heading: "Customer Comments", body: dlr.customerComments },
      { heading: "Customer Sign-Off", body: signoffSummary(signoff) },
    ],
  });
}

export function jsaPdf(jsa, signoff) {
  return buildDoc({
    title: `Job Safety Analysis ${jsa.jsaNumber || ""}`.trim(),
    subtitle: [jsa.workOrderNumber || jsa.projectNumber, jsa.customerName, formatDate(jsa.workDate)].filter(Boolean).join("  ·  "),
    meta: [
      ["Status", jsaStatusByKey(jsa.status)?.label || jsa.status],
      ["Report Date", formatDate(jsa.workDate)],
      ["Job #", jsa.workOrderNumber || jsa.projectNumber || jsa.projectName],
      ["Customer", jsa.customerName],
      ["Project", jsa.projectName],
      ["Site", jsa.siteName],
      ["Crew", jsa.crewName],
      ["Foreman", jsa.foremanName],
      ["Field Supervisor", jsa.fieldSupervisorName],
      ["Highest Risk", riskBandByKey(jsa.highestRiskBand)?.label || jsa.highestRiskBand],
      ["Critical Hazard", jsa.hasCriticalHazard ? "Yes" : "No"],
      ["Created By", jsa.createdByName],
      ["Approved By", jsa.approvedByName],
      ["Customer Sign-Off", signoffLabel(signoff)],
      ["Version", jsa.version || 1],
    ],
    sections: [
      { heading: "Job Description", body: jsa.jobDescription },
      { heading: "Scope of Work", body: jsa.scope },
      { heading: "Site Conditions", body: jsa.siteConditions },
      { heading: "Weather", body: jsa.weatherSummary },
      { heading: "Toolbox Talk", body: jsa.toolboxTalk },
      { heading: "Emergency Plan", body: jsa.emergencyPlan },
      { heading: "Customer Sign-Off", body: signoffSummary(signoff) },
    ],
  });
}

export function downloadPdf(doc, filename) {
  doc.save(filename);
}

export function viewPdf(doc) {
  const blob = doc.output("blob");
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}