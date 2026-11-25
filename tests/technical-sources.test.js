import test from "node:test";
import assert from "node:assert/strict";
import { TECHNICAL_SOURCES, validateSourceRecord, sourceStatusSummary } from "../src/core/technical-sources.js";

const valid = {
  id: "SRC-TEST-001",
  title: "Example technical document",
  publisher: "Example publisher",
  url: "https://example.org/technical-document",
  accessedOn: "2026-11-25",
  supports: "Defines the calculation convention used by a test fixture.",
  status: "IN_REVIEW"
};

test("source registry starts empty rather than inventing citations", () => {
  assert.deepEqual(TECHNICAL_SOURCES, []);
  assert.deepEqual(sourceStatusSummary(), { total: 0, verified: 0, pending: 0, rejected: 0 });
});

test("source records require provenance and a supported claim", () => {
  assert.deepEqual(validateSourceRecord(valid), valid);
  assert.throws(() => validateSourceRecord({ ...valid, publisher: "" }), /publisher/);
  assert.throws(() => validateSourceRecord({ ...valid, supports: "short" }), /supports/);
});

test("source records require HTTPS and a date in ISO form", () => {
  assert.throws(() => validateSourceRecord({ ...valid, url: "http://example.org/doc" }), /HTTPS/);
  assert.throws(() => validateSourceRecord({ ...valid, accessedOn: "25-11-2026" }), /YYYY-MM-DD/);
});

test("source review status is constrained", () => {
  assert.throws(() => validateSourceRecord({ ...valid, status: "TRUST_ME" }), /status/);
  assert.equal(validateSourceRecord({ ...valid, status: undefined }).status, "UNREVIEWED");
});

test("source status summary separates verified and pending records", () => {
  assert.deepEqual(sourceStatusSummary([
    { status: "VERIFIED" },
    { status: "UNREVIEWED" },
    { status: "IN_REVIEW" },
    { status: "REJECTED" }
  ]), { total: 4, verified: 1, pending: 2, rejected: 1 });
});
