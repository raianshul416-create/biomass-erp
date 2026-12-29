-- CreateEnum
CREATE TYPE "DispatchStatus" AS ENUM ('DISPATCHED', 'UNLOADED', 'SETTLED');

-- CreateTable
CREATE TABLE "Dispatch" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "termsId" TEXT,
    "status" "DispatchStatus" NOT NULL DEFAULT 'DISPATCHED',
    "vehicleNo" TEXT NOT NULL,
    "dispatchDate" TIMESTAMP(3) NOT NULL,
    "dispatchWeight" DECIMAL(10,3) NOT NULL,
    "invoiceNo" TEXT,
    "baseRate" DECIMAL(12,2) NOT NULL,
    "baseGcv" INTEGER NOT NULL,
    "finesAllowedPercent" DECIMAL(5,2) NOT NULL,
    "paymentPercent" INTEGER NOT NULL,
    "balanceDays" INTEGER NOT NULL,
    "gstPercent" DECIMAL(5,2) NOT NULL,
    "isInterState" BOOLEAN NOT NULL DEFAULT false,
    "invoiceTaxable" DECIMAL(14,2) NOT NULL,
    "invoiceGst" DECIMAL(14,2) NOT NULL,
    "invoiceTotal" DECIMAL(14,2) NOT NULL,
    "dueOnUnloading" DECIMAL(14,2) NOT NULL,
    "unloadingDate" TIMESTAMP(3),
    "unloadingWeight" DECIMAL(10,3),
    "actualGcv" INTEGER,
    "actualFinesPercent" DECIMAL(5,2),
    "adjustedRate" DECIMAL(12,2),
    "finesDeduction" DECIMAL(14,2),
    "finalTaxable" DECIMAL(14,2),
    "finalGst" DECIMAL(14,2),
    "cgst" DECIMAL(14,2),
    "sgst" DECIMAL(14,2),
    "igst" DECIMAL(14,2),
    "finalPayable" DECIMAL(14,2),
    "noteType" TEXT,
    "noteTaxable" DECIMAL(14,2),
    "noteGst" DECIMAL(14,2),
    "amountReceived" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "balanceDue" DECIMAL(14,2),
    "balanceDueDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Dispatch_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Dispatch" ADD CONSTRAINT "Dispatch_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "Buyer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dispatch" ADD CONSTRAINT "Dispatch_termsId_fkey" FOREIGN KEY ("termsId") REFERENCES "BuyerTerms"("id") ON DELETE SET NULL ON UPDATE CASCADE;
