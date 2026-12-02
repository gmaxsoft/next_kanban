-- AlterTable
ALTER TABLE `Ticket` ADD COLUMN `closedAt` DATETIME(3) NULL;

-- CreateIndex
CREATE INDEX `Ticket_closedAt_idx` ON `Ticket`(`closedAt`);

-- Backfill: archived tickets get best-effort closedAt from last activity.
UPDATE `Ticket`
SET `closedAt` = `lastMessageAt`
WHERE `status` IN ('RESOLVED', 'CLOSED')
  AND `closedAt` IS NULL;
