-- DropIndex
DROP INDEX "Organization_ownerId_idx";

-- CreateIndex
CREATE UNIQUE INDEX "Organization_ownerId_key" ON "Organization"("ownerId");
