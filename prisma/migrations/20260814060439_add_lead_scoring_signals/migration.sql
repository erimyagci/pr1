-- AlterTable
ALTER TABLE "leads" ADD COLUMN     "askedAboutPricing" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "matchesTargetProfile" BOOLEAN NOT NULL DEFAULT false;
