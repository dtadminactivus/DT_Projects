"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import apiFactory from "@/factories/apiFactory";
import API_ENDPOINTS from "@/lib/apiEndpoints";
import { extractErrorMessage } from "@/lib/utils";

export function FileUpload() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.warning("Please select a excel file to upload");
      return;
    }

    setIsUploading(true);

    try {
      // Read the Excel file
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];

      // Convert the worksheet to JSON with header: 1 to get raw rows
      const rawData = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: "",
      });

      // Find the header row dynamically
      let headerRowIndex = -1;
      for (let i = 0; i < rawData.length; i++) {
        const row = rawData[i] as string[];
        // Look for row that contains key headers like "Sl. No." or "Description Of Item"
        if (
          row.some(
            (cell) =>
              typeof cell === "string" &&
              (cell.includes("Sl. No.") ||
                cell.includes("Description") ||
                cell.includes("Qty"))
          )
        ) {
          headerRowIndex = i;
          break;
        }
      }

      if (headerRowIndex === -1) {
        toast.error("Could not identify a header row in the file");
        setIsUploading(false);
        return;
      }

      // Extract header names
      const headers = rawData[headerRowIndex] as string[];

      // Map standard expected columns to their position in the file
      const columnMap: Record<string, number> = {};
      headers.forEach((header, index) => {
        let headerStr = String(header)
          .toLowerCase()
          .replace(/\s*\/\s*/g, "/") // remove spaces around slashes
          .replace(/\s+/g, " ") // normalize multiple spaces
          .trim();
        if (headerStr.includes("sl") || headerStr.includes("no")) {
          columnMap.sl_no = index;
        } else if (headerStr.includes("desc") || headerStr.includes("item")) {
          columnMap.description = index;
        } else if (
          headerStr.includes("qty") ||
          headerStr.includes("quantity")
        ) {
          columnMap.qty = index;
        } else if (headerStr.startsWith("unit")) {
          columnMap.unit = index;
        } else if (headerStr.startsWith("rate")) {
          columnMap.rate = index;
        } else if (headerStr.includes("amount")) {
          columnMap.amount = index;
        }
      });

      // Check if we have all required columns
      const requiredColumns = ["qty", "unit", "rate"];
      const missingColumns = requiredColumns.filter(
        (col) => !(col in columnMap)
      );

      if (missingColumns.length > 0) {
        toast.error(
          `The file is missing these columns: ${missingColumns.join(", ")}`
        );
        setIsUploading(false);
        return;
      }

      // Process data rows (after the header row)
      const jsonData = [];
      for (let i = headerRowIndex + 1; i < rawData.length; i++) {
        const row = rawData[i] as any[];

        // Skip empty rows
        if (!row.some((cell) => cell !== "")) continue;

        const rowData: Record<string, any> = {};

        // Map values based on identified columns
        for (const [key, colIndex] of Object.entries(columnMap)) {
          rowData[key] = row[colIndex] || "";
        }

        // Only include rows that have values in all required columns
        const hasAllRequiredValues =
          requiredColumns.every((col) => {
            const value = rowData[col];
            return value !== undefined && value !== null && value !== "";
          }) &&
          !isNaN(parseFloat(rowData.qty)) &&
          !isNaN(parseFloat(rowData.rate));

        if (hasAllRequiredValues) {
          // Generate a product_id
          rowData.product_id = rowData.sl_no || `item-${i}`;
          jsonData.push(rowData);
        }
      }

      if (jsonData.length === 0) {
        toast.error(
          "No rows with complete product information were found in the file"
        );
        setIsUploading(false);
        return;
      }
      localStorage.setItem("fileName", file.name);

      // Create inventory entries aligned with ProductInventory schema
      const inventory = jsonData.map((item: any) => ({
        product_id: item.product_id,
        product_name: item.description || "Unknown Item",
        price: Number.parseFloat(item.rate || 0),
        unit: item.unit || "pcs",
        original_quantity: parseFloat(item.qty || 0),
        remaining_quantity: parseFloat(item.qty || 0),
        file_name: file.name,
      }));

      const postData = {
        file_name: file.name,
        inventoryEntries: inventory,
      };

      const response: any = await apiFactory(API_ENDPOINTS.BILLS.INVENTORY, {
        method: "POST",
        body: postData,
      });

      if (response.success) {
        // Store formatted inventory data matching the schema
        localStorage.setItem("uploadedInventory", JSON.stringify(inventory));
        toast.success(
          `${jsonData.length} valid products loaded from ${file.name}`
        );

        // Navigate to the invoice creation page
        router.push("/create-invoice");
      } else {
        const errorMessage = extractErrorMessage("Error updating inventory: ", response);
        toast.error(errorMessage);
      }
    } catch (error) {
      const errorMessage = extractErrorMessage("Please make sure you've uploaded a valid Excel file: ", error);
      console.error("Error processing file:", error);
      toast.error(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Upload Excel File</CardTitle>
        <CardDescription>
          Upload an Excel file containing your data to generate invoices
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid w-full gap-4">
          <div className="grid gap-2">
            <Label htmlFor="file">Excel File</Label>
            <div className="flex items-center gap-2">
              <Input
                id="file"
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="flex-1"
              />
            </div>
            {file && (
              <p className="text-sm text-muted-foreground">
                Selected: {file.name}
              </p>
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleUpload}
          disabled={!file || isUploading}
          className="w-full"
        >
          {isUploading ? "Processing..." : "Upload and Continue"}
          {!isUploading && <Upload className="ml-2 h-4 w-4" />}
        </Button>
      </CardFooter>
    </Card>
  );
}
