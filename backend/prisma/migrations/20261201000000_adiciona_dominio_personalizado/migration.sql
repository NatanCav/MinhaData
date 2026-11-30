-- AlterTable
ALTER TABLE "Espaco" ADD COLUMN     "dominioPersonalizado" TEXT,
ADD COLUMN     "dominioToken" TEXT,
ADD COLUMN     "dominioVerificado" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "Espaco_dominioPersonalizado_key" ON "Espaco"("dominioPersonalizado");
