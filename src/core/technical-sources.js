// Source provenance registry. Empty by design until a source is actually reviewed.
const allowedStatuses = new Set(["UNREVIEWED", "IN_REVIEW", "VERIFIED", "REJECTED"]);

export const TECHNICAL_SOURCES = Object.freeze([]);

export function validateSourceRecord(record) {
  if (!record || typeof record !== "object") throw new Error("Source record is required.");
  const required = ["id", "title", "publisher", "url", "accessedOn", "supports"];
  for (const key of required) {
    if (typeof record[key] !== "string" || !record[key].trim()) {
      throw new Error(`Source field "${key}" is required.`);
    }
  }
  let parsed;
  try { parsed = new URL(record.url); } catch { throw new Error("Source URL must be valid."); }
  if (parsed.protocol !== "https:") throw new Error("Only HTTPS source URLs are accepted.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(record.accessedOn)) {
    throw new Error("accessedOn must use YYYY-MM-DD.");
  }
  if (!allowedStatuses.has(record.status ?? "UNREVIEWED")) {
    throw new Error("Unsupported source review status.");
  }
  if (typeof record.supports !== "string" || record.supports.trim().length < 8) {
    throw new Error("Describe which formula or technical claim the source supports.");
  }
  return {
    id: record.id.trim(),
    title: record.title.trim(),
    publisher: record.publisher.trim(),
    url: parsed.href,
    accessedOn: record.accessedOn,
    supports: record.supports.trim(),
    status: record.status ?? "UNREVIEWED"
  };
}

export function sourceStatusSummary(sources = TECHNICAL_SOURCES) {
  const counts = { total: sources.length, verified: 0, pending: 0, rejected: 0 };
  for (const source of sources) {
    if (source.status === "VERIFIED") counts.verified += 1;
    else if (source.status === "REJECTED") counts.rejected += 1;
    else counts.pending += 1;
  }
  return counts;
}
