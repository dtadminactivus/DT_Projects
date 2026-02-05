/*
  Warnings:

  - The primary key for the `Product` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `productId` on the `ProductInventory` table. All the data in the column will be lost.
  - Added the required column `file_name` to the `ProductInventory` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ProductInventory" DROP CONSTRAINT "ProductInventory_productId_fkey";

-- AlterTable
ALTER TABLE "Product" DROP CONSTRAINT "Product_pkey",
DROP COLUMN "id",
ADD CONSTRAINT "Product_pkey" PRIMARY KEY ("file_name");

-- AlterTable
ALTER TABLE "ProductInventory" DROP COLUMN "productId",
ADD COLUMN     "file_name" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "ProductInventory" ADD CONSTRAINT "ProductInventory_file_name_fkey" FOREIGN KEY ("file_name") REFERENCES "Product"("file_name") ON DELETE RESTRICT ON UPDATE CASCADE;
