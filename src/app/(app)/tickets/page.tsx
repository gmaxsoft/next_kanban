import type { Metadata } from "next";

import type { TicketsTableRow } from "@/components/tickets/tickets-data-table";
import { TicketsListTabs } from "@/components/tickets/tickets-list-tabs";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { ticketStatusLabel } from "@/lib/ticket-status";
import { listTickets } from "@/lib/tickets";

export const metadata: Metadata = {
  title: "Tickety",
};

const ARCHIVE_STATUSES = new Set(["RESOLVED", "CLOSED"]);

export default async function TicketsPage() {
  const session = await requireAuth();
  const isAdmin = session.user.isAdmin;
  const isRestricted = session.user.isRestricted;
  const teamScope = session.user.teamId ?? "00000000-0000-0000-0000-000000000000";

  let scopedEmail = session.user.email?.trim() ?? "";
  if (isRestricted && !scopedEmail) {
    const account = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true },
    });
    scopedEmail = account?.email ?? "";
  }

  const { items: tickets } = await listTickets(
    isAdmin
      ? {}
      : isRestricted
        ? {
            scopedUser: {
              id: session.user.id,
              email: scopedEmail,
            },
          }
        : { team: teamScope },
    { page: 1, pageSize: 10_000 },
  );

  const PRIORITY_LABELS = {
    LOW: "Niski",
    MEDIUM: "Średni",
    HIGH: "Wysoki",
  } as const;

  const rows: TicketsTableRow[] = tickets.map((ticket) => {
    const requesterDisplay =
      ticket.requestedBy || ticket.requesterName || "—";
    const assigneeName = ticket.assigneeName || "Nieprzypisany";
    const teamName = ticket.teamName || "—";
    const statusLabel = ticketStatusLabel(ticket.status);
    const priorityLabel = PRIORITY_LABELS[ticket.priority];

    return {
      id: ticket.id,
      displayId: ticket.displayId,
      subject: ticket.subject,
      status: ticket.status,
      statusLabel,
      priority: ticket.priority,
      priorityLabel,
      requesterEmail: ticket.requesterEmail,
      requesterDisplay,
      assigneeName,
      teamName,
      createdAt: ticket.createdAt,
      lastMessageAt: ticket.lastMessageAt,
      closedAt: ticket.closedAt,
      searchText: [
        ticket.displayId,
        ticket.subject,
        requesterDisplay,
        ticket.requesterEmail,
        assigneeName,
        teamName,
        statusLabel,
        priorityLabel,
      ]
        .join(" ")
        .toLowerCase(),
    };
  });

  const currentRows = rows.filter(
    (ticket) => !ARCHIVE_STATUSES.has(ticket.status),
  );
  const archiveRows = rows.filter((ticket) =>
    ARCHIVE_STATUSES.has(ticket.status),
  );

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Tickety</h2>
        <p className="text-sm text-muted-foreground">
          {isRestricted
            ? "Twoje zgłoszenia (jako Zgłaszający) oraz te, w których ktoś Cię wspomniał."
            : "Zgłoszenia z e-maili przychodzących przypisane do Twojego zespołu."}
        </p>
      </div>

      <TicketsListTabs
        currentRows={currentRows}
        archiveRows={archiveRows}
        isAdmin={isAdmin}
      />
    </div>
  );
}
