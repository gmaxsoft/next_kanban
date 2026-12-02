import { describe, expect, it } from "vitest";

import {
  isArchiveTicketStatus,
  ticketClosedAtPatch,
} from "@/lib/ticket-status";

describe("ticketClosedAtPatch", () => {
  const now = new Date("2026-12-02T10:00:00.000Z");

  it("sets closedAt when entering archive", () => {
    expect(ticketClosedAtPatch("IN_PROGRESS", "RESOLVED", now)).toEqual({
      closedAt: now,
    });
    expect(ticketClosedAtPatch("OPEN", "CLOSED", now)).toEqual({
      closedAt: now,
    });
  });

  it("clears closedAt when leaving archive", () => {
    expect(ticketClosedAtPatch("RESOLVED", "IN_PROGRESS", now)).toEqual({
      closedAt: null,
    });
  });

  it("keeps closedAt when staying in archive or active", () => {
    expect(ticketClosedAtPatch("RESOLVED", "CLOSED", now)).toEqual({});
    expect(ticketClosedAtPatch("OPEN", "IN_PROGRESS", now)).toEqual({});
  });
});

describe("isArchiveTicketStatus", () => {
  it("detects resolved/closed", () => {
    expect(isArchiveTicketStatus("RESOLVED")).toBe(true);
    expect(isArchiveTicketStatus("CLOSED")).toBe(true);
    expect(isArchiveTicketStatus("OPEN")).toBe(false);
  });
});
