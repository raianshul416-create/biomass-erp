-- CreateTable
CREATE TABLE "Buyer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gstin" TEXT,
    "state" TEXT NOT NULL,
    "address" TEXT,
    "contact" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Buyer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BuyerTerms" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "baseRate" DECIMAL(12,2) NOT NULL,
    "baseGcv" INTEGER NOT NULL DEFAULT 3400,
    "finesAllowedPercent" DECIMAL(5,2) NOT NULL DEFAULT 5,
    "paymentPercent" INTEGER NOT NULL DEFAULT 70,
    "balanceDays" INTEGER NOT NULL DEFAULT 15,
    "gstPercent" DECIMAL(5,2) NOT NULL DEFAULT 5,
    "effectiveFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BuyerTerms_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "BuyerTerms" ADD CONSTRAINT "BuyerTerms_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "Buyer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
