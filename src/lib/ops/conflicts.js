// Centralized scheduling conflict detection.
// Pure functions — no side effects. Used by dispatch pages and the create-work-order flow.

export const CONFLICT_TYPES = {
  DOUBLE_BOOKING: "double_booking",
  OUTSIDE_AVAILABILITY: "outside_availability",
  EXPIRED_CERTIFICATION: "expired_certification",
  MISSING_SKILL: "missing_skill",
  INACTIVE_MEMBER: "inactive_member",
  PAST_SCHEDULE: "past_schedule",
  TRAVEL_TIME: "travel_time",
};

// Detect scheduling conflicts for a Work Order assignment.
// Inputs:
//   workOrder: { scheduledStartAt, scheduledEndAt, assignedMemberIds, requiredSkills, requiredCertifications, ... }
//   member: { id, name, status, membershipStatus }
//   memberSchedule: [{ scheduledStartAt, scheduledEndAt }] other WOs this member is assigned to
//   memberSkills: [{ skillId, skillName, proficiency }]
//   memberCerts: [{ certificationName, verificationStatus, expiresAt }]
//   requiredSkillIds: [string]
//   requiredCertificationNames: [string]
export function detectAssignmentConflicts({
  workOrder,
  member,
  memberSchedule = [],
  memberSkills = [],
  memberCerts = [],
  requiredSkillIds = [],
  requiredCertificationNames = [],
}) {
  const conflicts = [];

  // 1. Inactive/suspended member
  if (member.membershipStatus === "suspended" || member.membershipStatus === "invited") {
    conflicts.push({
      conflictType: CONFLICT_TYPES.INACTIVE_MEMBER,
      severity: "error",
      message: `${member.name} is ${member.membershipStatus} and cannot receive assignments.`,
    });
  }

  // 2. Past schedule
  if (workOrder.scheduledStartAt) {
    const start = new Date(workOrder.scheduledStartAt);
    if (start.getTime() < Date.now() - 60000) {
      conflicts.push({
        conflictType: CONFLICT_TYPES.PAST_SCHEDULE,
        severity: "warning",
        message: "Work Order is scheduled in the past.",
      });
    }
  }

  // 3. Double booking — overlapping schedule
  if (workOrder.scheduledStartAt && workOrder.scheduledEndAt) {
    const ws = new Date(workOrder.scheduledStartAt).getTime();
    const we = new Date(workOrder.scheduledEndAt).getTime();
    const overlap = memberSchedule.some((s) => {
      if (!s.scheduledStartAt || !s.scheduledEndAt) return false;
      const ss = new Date(s.scheduledStartAt).getTime();
      const se = new Date(s.scheduledEndAt).getTime();
      return ss < we && ws < se;
    });
    if (overlap) {
      conflicts.push({
        conflictType: CONFLICT_TYPES.DOUBLE_BOOKING,
        severity: "error",
        message: `${member.name} has a schedule conflict at this time.`,
      });
    }
  }

  // 4. Missing required skills
  requiredSkillIds.forEach((skillId) => {
    const has = memberSkills.find((s) => s.skillId === skillId || s.skillName === skillId);
    if (!has) {
      conflicts.push({
        conflictType: CONFLICT_TYPES.MISSING_SKILL,
        severity: "warning",
        message: `${member.name} does not have a required skill.`,
      });
    }
  });

  // 5. Expired / missing certifications
  requiredCertificationNames.forEach((certName) => {
    const cert = memberCerts.find((c) => c.certificationName === certName);
    if (!cert) {
      conflicts.push({
        conflictType: CONFLICT_TYPES.EXPIRED_CERTIFICATION,
        severity: "warning",
        message: `${member.name} is missing required certification: ${certName}.`,
      });
    } else if (cert.verificationStatus === "expired") {
      conflicts.push({
        conflictType: CONFLICT_TYPES.EXPIRED_CERTIFICATION,
        severity: "error",
        message: `${member.name}'s ${certName} certification has expired.`,
      });
    } else if (cert.verificationStatus === "expiring_soon") {
      conflicts.push({
        conflictType: CONFLICT_TYPES.EXPIRED_CERTIFICATION,
        severity: "warning",
        message: `${member.name}'s ${certName} certification expires soon.`,
      });
    } else if (cert.verificationStatus === "missing_verification") {
      conflicts.push({
        conflictType: CONFLICT_TYPES.EXPIRED_CERTIFICATION,
        severity: "warning",
        message: `${member.name}'s ${certName} certification is unverified.`,
      });
    }
  });

  return conflicts;
}

// Aggregate conflicts for a work order across all assignees.
export function summarizeConflicts(conflicts = []) {
  const errors = conflicts.filter((c) => c.severity === "error");
  const warnings = conflicts.filter((c) => c.severity === "warning");
  return {
    errors,
    warnings,
    hasBlocking: errors.length > 0,
    total: conflicts.length,
  };
}

// Recommend assignees based on transparent rule-based factors (not AI).
// Returns a ranked list with explanatory factors.
export function recommendAssignees({
  workOrder,
  candidates = [], // [{ member, memberSchedule, memberSkills, memberCerts }]
  requiredSkillIds = [],
  requiredCertificationNames = [],
}) {
  const scored = candidates.map(({ member, memberSchedule = [], memberSkills = [], memberCerts = [] }) => {
    const conflicts = detectAssignmentConflicts({
      workOrder, member, memberSchedule, memberSkills, memberCerts,
      requiredSkillIds, requiredCertificationNames,
    });
    const factors = [];
    const blocking = conflicts.filter((c) => c.severity === "error");

    // Availability
    const hasDoubleBooking = conflicts.some((c) => c.conflictType === CONFLICT_TYPES.DOUBLE_BOOKING);
    const hasInactive = conflicts.some((c) => c.conflictType === CONFLICT_TYPES.INACTIVE_MEMBER);
    factors.push({
      label: hasInactive ? "Inactive" : hasDoubleBooking ? "Schedule conflict" : "Available",
      positive: !hasDoubleBooking && !hasInactive,
    });

    // Skills
    const skillMatch = requiredSkillIds.every((sid) =>
      memberSkills.some((s) => s.skillId === sid || s.skillName === sid)
    );
    if (requiredSkillIds.length > 0) {
      const matchedNames = requiredSkillIds.map((sid) => {
        const s = memberSkills.find((ms) => ms.skillId === sid || ms.skillName === sid);
        return s ? s.skillName : null;
      }).filter(Boolean);
      factors.push({
        label: matchedNames.length > 0 ? `Qualified: ${matchedNames.join(", ")}` : "Missing required skills",
        positive: skillMatch,
      });
    }

    // Certifications
    const certIssues = conflicts.filter((c) => c.conflictType === CONFLICT_TYPES.EXPIRED_CERTIFICATION);
    const validCerts = requiredCertificationNames.filter((cn) => {
      const cert = memberCerts.find((c) => c.certificationName === cn);
      return cert && cert.verificationStatus === "valid";
    });
    if (requiredCertificationNames.length > 0) {
      factors.push({
        label: certIssues.length === 0 && validCerts.length === requiredCertificationNames.length
          ? `Certifications: ${validCerts.join(", ")} valid`
          : `Certification issues: ${certIssues.length}`,
        positive: certIssues.length === 0,
      });
    }

    return {
      member,
      conflicts,
      factors,
      blockingCount: blocking.length,
      recommendable: blocking.length === 0,
    };
  });

  // Sort: recommendable first, then by fewest total conflicts
  scored.sort((a, b) => {
    if (a.recommendable !== b.recommendable) return a.recommendable ? -1 : 1;
    return a.conflicts.length - b.conflicts.length;
  });

  return scored;
}