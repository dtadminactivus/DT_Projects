/*
  Warnings:

  - You are about to drop the `Bill` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `BillItem` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('PENDING_APPROVAL', 'APPROVED', 'CLOSED');

-- DropForeignKey
ALTER TABLE "Bill" DROP CONSTRAINT "Bill_architect_id_fkey";

-- DropForeignKey
ALTER TABLE "Bill" DROP CONSTRAINT "Bill_client_id_fkey";

-- DropForeignKey
ALTER TABLE "Bill" DROP CONSTRAINT "Bill_created_by_fkey";

-- DropForeignKey
ALTER TABLE "BillItem" DROP CONSTRAINT "BillItem_bill_id_fkey";

-- DropTable
DROP TABLE "Bill";

-- DropTable
DROP TABLE "BillItem";

-- DropEnum
DROP TYPE "BillStatus";

-- CreateTable
CREATE TABLE "Invoice" (
    "id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" INTEGER NOT NULL,
    "file_name" TEXT NOT NULL,
    "total" DOUBLE PRECISION NOT NULL,
    "sgst_percentage" INTEGER NOT NULL,
    "cgst_percentage" INTEGER NOT NULL,
    "igst_percentage" INTEGER NOT NULL,
    "total_gst_amount" DOUBLE PRECISION,
    "client_id" TEXT NOT NULL,
    "architect_id" TEXT NOT NULL,
    "vendor_id" TEXT NOT NULL,
    "is_partial_invoice" BOOLEAN NOT NULL DEFAULT false,
    "partial_status" INTEGER,
    "original_invoice_reference" TEXT,
    "status" "InvoiceStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',

    CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvoiceItem" (
    "id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "invoice_id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "product_name" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "total" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "InvoiceItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vendor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gst_no" TEXT NOT NULL,
    "pan_no" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "primary_email" TEXT NOT NULL,
    "secondary_email" TEXT,
    "primary_contact" TEXT,
    "secondary_contact" TEXT,

    CONSTRAINT "Vendor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Invoice_client_id_idx" ON "Invoice"("client_id");

-- CreateIndex
CREATE INDEX "Invoice_architect_id_idx" ON "Invoice"("architect_id");

-- CreateIndex
CREATE INDEX "Invoice_file_name_idx" ON "Invoice"("file_name");

-- CreateIndex
CREATE INDEX "Invoice_created_by_idx" ON "Invoice"("created_by");

-- CreateIndex
CREATE INDEX "InvoiceItem_invoice_id_idx" ON "InvoiceItem"("invoice_id");

-- CreateIndex
CREATE INDEX "InvoiceItem_product_id_idx" ON "InvoiceItem"("product_id");

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_gst_no_key" ON "Vendor"("gst_no");

-- CreateIndex
CREATE UNIQUE INDEX "Vendor_pan_no_key" ON "Vendor"("pan_no");

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_architect_id_fkey" FOREIGN KEY ("architect_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "Vendor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvoiceItem" ADD CONSTRAINT "InvoiceItem_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "Invoice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
