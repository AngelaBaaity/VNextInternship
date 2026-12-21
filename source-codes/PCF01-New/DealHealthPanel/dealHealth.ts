export interface DealHealthInputs {
  lastProgressOn: Date | null;
  expectedCloseDate: Date | null;
  nextFollowupDate: Date | null;
  stage: number | null;
  stateCode: number | null;
  nextStep: string | null;
}

export type HealthStatus =
  | "Healthy"
  | "At Risk"
  | "Closed"
  | "Data unavailable";

export interface RiskReason {
  id: string;
  title: string;
  description: string;
}

export interface DealHealthResult {
  status: HealthStatus;
  reasons: RiskReason[];
  missingFields: string[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
const STALE_DAYS = 14;

export function isValidDate(value: Date | null): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

export function getStageName(stage: number | null): string {
  switch (stage) {
    case 100000000:
      return "Qualify";
    case 100000001:
      return "Develop";
    case 100000002:
      return "Propose";
    case 100000003:
      return "Close";
    default:
      return "Unavailable";
  }
}

export function formatDate(value: Date | null, includeTime = false): string {
  if (!isValidDate(value)) {
    return "Unavailable";
  }

  return value.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
    ...(includeTime && { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
  });
}

function utcDateOnly(value: Date): number {
  return Date.UTC(
    value.getUTCFullYear(),
    value.getUTCMonth(),
    value.getUTCDate(),
  );
}

export function evaluateDealHealth(
  inputs: DealHealthInputs,
  now: Date = new Date(),
): DealHealthResult {
  const reasons: RiskReason[] = [];
  const missingFields: string[] = [];

  // Closed Opportunities have no active risks.
  if (inputs.stateCode === 1) {
    return {
      status: "Closed",
      reasons: [],
      missingFields: [],
    };
  }

  if (inputs.stateCode !== 0) {
    missingFields.push("Opportunity State");
  }

  if (!isValidDate(inputs.lastProgressOn)) {
    missingFields.push("Last Progress On");
  }

  if (!isValidDate(inputs.expectedCloseDate)) {
    missingFields.push("Expected Close Date");
  }

  if (!isValidDate(inputs.nextFollowupDate)) {
    missingFields.push("Next Follow-up Date");
  }

  if (getStageName(inputs.stage) === "Unavailable") {
    missingFields.push("Stage");
  }

  if (!inputs.nextStep?.trim()) {
    missingFields.push("Next Step");
  }

  if (inputs.stateCode !== 0) {
    return { status: "Data unavailable", reasons, missingFields };
  }

  const today = utcDateOnly(now);

  // Risk 1: Expected Close Date is overdue.
  if (isValidDate(inputs.expectedCloseDate)) {
    const closeDate = utcDateOnly(inputs.expectedCloseDate);

    if (closeDate < today) {
      const overdueDays = (today - closeDate) / DAY_MS;

      reasons.push({
        id: "overdue-close",
        title: "Expected close date overdue",
        description: `${String(overdueDays)} ${overdueDays === 1 ? "day" : "days"} overdue.`,
      });
    }
  }

  // Risk 2: More than 14 days without progress.
  if (isValidDate(inputs.lastProgressOn)) {
    const elapsed = now.getTime() - inputs.lastProgressOn.getTime();

    if (elapsed > STALE_DAYS * DAY_MS) {
      reasons.push({
        id: "stale-progress",
        title: "No recent progress",
        description: "More than 14 days since the last progress update.",
      });
    }
  }

  // Risk 3: Next Follow-up Date is overdue.
  if (isValidDate(inputs.nextFollowupDate)) {
    const followupDate = utcDateOnly(inputs.nextFollowupDate);

    if (followupDate < today) {
      const overdueDays = (today - followupDate) / DAY_MS;

      reasons.push({
        id: "overdue-followup",
        title: "Next follow-up overdue",
        description: `${String(overdueDays)} ${overdueDays === 1 ? "day" : "days"} overdue.`,
      });
    }
  }

  // Missing data must never be treated as Healthy.
  if (missingFields.length > 0) {
    return {
      status: "Data unavailable",
      reasons,
      missingFields,
    };
  }

  return {
    status: reasons.length > 0 ? "At Risk" : "Healthy",
    reasons,
    missingFields: [],
  };
}
