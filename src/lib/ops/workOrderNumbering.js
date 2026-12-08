// Work Order numbering — organization-specific, unique within org.
// Generates numbers like WO-2026-000142 using prefix, year, and padded sequence.

export const WO_NUMBERING_DEFAULTS = {
  prefix: "WO",
  startingNumber: 1,
  annualReset: true,
  paddingLength: 5,
};

// Generate the next work order number given existing numbers for the org this year.
export function generateWorkOrderNumber(existingNumbers = [], options = {}) {
  const opts = { ...WO_NUMBERING_DEFAULTS, ...options };
  const year = new Date().getFullYear();
  const prefix = `${opts.prefix}-${year}-`;

  // Find the max sequence number among existing numbers with this prefix
  let maxSeq = opts.startingNumber - 1;
  existingNumbers.forEach((num) => {
    if (num && num.startsWith(prefix)) {
      const seq = parseInt(num.slice(prefix.length), 10);
      if (!isNaN(seq) && seq > maxSeq) maxSeq = seq;
    }
  });

  const nextSeq = maxSeq + 1;
  return `${prefix}${String(nextSeq).padStart(opts.paddingLength, "0")}`;
}

// Validate that a work order number is unique within a set.
export function isWorkOrderNumberUnique(number, existingNumbers = []) {
  return !existingNumbers.includes(number);
}