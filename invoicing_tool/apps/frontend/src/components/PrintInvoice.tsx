"use client";

import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { formatCurrency, getStatusBadgeColor } from "@/app/invoices/utils";
import { Invoice } from "@/app/invoices/types";
import companyLogo from "../../public/logo/company_original.png";
import Image from "next/image";

type PrintServiceProps = {
  invoice: Invoice;
  onAfterPrint: any;
};

export default function PrintService({
  invoice,
  onAfterPrint,
}: PrintServiceProps) {
  const [isPrinting, setIsPrinting] = useState(true);

  useEffect(() => {
    if (!invoice || !isPrinting) return;

    // Add print-specific styles
    const style = document.createElement("style");
    style.id = "print-styles";
    style.innerHTML = `
        @media print {
          body * {
            visibility: hidden;
          }
          #print-container, #print-container * {
            visibility: visible;
          }
          #print-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page {
            size: A4;
            margin: 10mm;
          }
        }
      `;
    document.head.appendChild(style);

    // Trigger print dialog after a short delay to ensure rendering
    const printTimeout = setTimeout(() => {
      window.print();

      // Clean up after printing is complete
      setIsPrinting(false);
      if (onAfterPrint) {
        const afterPrintTimeout = setTimeout(() => {
          onAfterPrint();
          clearTimeout(afterPrintTimeout);
        }, 500);
      }
    }, 300);

    return () => {
      clearTimeout(printTimeout);
      const printStyle = document.getElementById("print-styles");
      if (printStyle) printStyle.remove();
    };
  }, [invoice, isPrinting, onAfterPrint]);

  if (!invoice || !isPrinting) return null;

  const formattedDate = new Date(invoice.created_at).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  // Use createPortal to render outside the normal flow
  return createPortal(
    <div id="print-container" className="hidden print:block">
      <div className="max-w-4xl mx-auto bg-white p-8">
        {/* Header Section */}
        <div className="flex justify-between items-start mb-6 border-b border-gray-200 pb-4">
          {/* Left side: Logo and Invoice Info with fixed width */}
          <div className="w-64 flex flex-col">
            <div className="flex-shrink-0 cursor-pointer">
              <Image
                priority
                src={companyLogo}
                alt="Activus Logo"
                className="w-56 h-auto sm:w-60 md:w-64 transition-all duration-300"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Invoice #{invoice.id.substring(0, 8)}
              </h1>
              <p className="text-sm text-gray-600">Date: {formattedDate}</p>
              <div className="mt-2">
                <p className="text-sm">
                  <span className="font-semibold">Status: </span>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(invoice.status)}`}
                  >
                    {invoice.status.replace("_", " ")}
                  </span>
                </p>
              </div>
              <div className="mt-2">
                <p className="text-sm font-semibold">Created By:</p>
                <p className="text-sm">
                  {invoice.user?.first_name} {invoice.user?.last_name}
                </p>
                <p className="text-sm">{invoice.user.email}</p>
              </div>
              {invoice.is_partial_invoice &&
                invoice.original_invoice_reference && (
                  <p className="text-sm mt-2">
                    <span className="font-semibold">Original Invoice: </span>#
                    {invoice.original_invoice_reference.substring(0, 8)}
                  </p>
                )}
              <p className="text-sm">
                <span className="font-semibold">Source File: </span>
                {invoice.file_name}
              </p>
            </div>
          </div>

          {/* Right side: Client/Architect and Vendor Info with fixed width */}
          <div className="w-64">
            <div className="mb-2">
              <h2 className="font-bold text-gray-800 mb-1">
                Client & Architect
              </h2>
              <div className="border border-gray-300 rounded-md p-2 bg-gray-50">
                <div className="mb-2">
                  <p className="font-medium text-sm">
                    <span className="font-semibold">Client:</span>{" "}
                    {invoice.client.name}
                  </p>
                  <p className="text-xs text-gray-600 break-words">
                    {invoice.client.address}
                  </p>
                </div>
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <p className="font-medium text-sm">
                    <span className="font-semibold">Architect:</span>{" "}
                    {invoice.architect.name}
                  </p>
                  <p className="text-xs text-gray-600 break-words">
                    {invoice.architect.address}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-bold text-gray-800 mb-1">Vendor</h2>
              <div className="border border-gray-300 rounded-md p-2 bg-gray-50">
                <p className="font-medium">{invoice.vendor.name}</p>
                <p className="text-xs text-gray-600 mt-1">
                  <span className="font-semibold">GST:</span>{" "}
                  {invoice.vendor.gst_no}
                </p>
                <p className="text-xs text-gray-600">
                  <span className="font-semibold">PAN:</span>{" "}
                  {invoice.vendor.pan_no}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-6">
          <h2 className="font-bold text-gray-800 mb-3">Items</h2>
          <div className="border border-gray-300 rounded-md overflow-hidden">
            <table className="min-w-full">
              <thead className="bg-gray-100 border-b border-gray-300">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider w-6">
                    No.
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Item
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider w-24">
                    Price
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider w-24">
                    Qty
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider w-28">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-300 bg-white">
                {invoice.items.map((item, index) => (
                  <tr
                    key={item.id}
                    className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="px-4 py-3 text-sm text-gray-700 text-center">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">
                        {item.product_id}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {item.product_name}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 text-center">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 text-center">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 text-center">
                      {formatCurrency(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary */}
        <div className="flex justify-end">
          <div className="w-64 border border-gray-300 rounded-md overflow-hidden">
            <div className="bg-gray-100 px-4 py-2 border-b border-gray-300">
              <h3 className="font-bold text-gray-800">Summary</h3>
            </div>
            <div className="p-4 bg-white">
              <div className="flex justify-between py-2">
                <span className="text-sm text-gray-600">Subtotal:</span>
                <span className="text-sm font-medium">
                  {formatCurrency(invoice.total)}
                </span>
              </div>
              {/* CGST Display */}
              {invoice.cgst_percentage > 0 && (
                <div className="flex justify-between py-2">
                  <span className="text-sm text-gray-600">
                    CGST ({invoice.cgst_percentage}%):
                  </span>
                  <span className="text-sm font-medium">
                    {formatCurrency(
                      (invoice.total * invoice.cgst_percentage) / 100
                    )}
                  </span>
                </div>
              )}

              {/* SGST Display */}
              {invoice.sgst_percentage > 0 && (
                <div className="flex justify-between py-2">
                  <span className="text-sm text-gray-600">
                    SGST ({invoice.sgst_percentage}%):
                  </span>
                  <span className="text-sm font-medium">
                    {formatCurrency(
                      (invoice.total * invoice.sgst_percentage) / 100
                    )}
                  </span>
                </div>
              )}

              {/* IGST Display */}
              {invoice.igst_percentage > 0 && (
                <div className="flex justify-between py-2">
                  <span className="text-sm text-gray-600">
                    IGST ({invoice.igst_percentage}%):
                  </span>
                  <span className="text-sm font-medium">
                    {formatCurrency(
                      (invoice.total * invoice.igst_percentage) / 100
                    )}
                  </span>
                </div>
              )}

              {/* Display total GST amount if any GST is applied */}
              {invoice.total_gst_amount > 0 && (
                <div className="flex justify-between py-2">
                  <span className="text-sm text-gray-600">Total GST:</span>
                  <span className="text-sm font-medium">
                    {formatCurrency(invoice.total_gst_amount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-2 border-t border-gray-300 mt-2 pt-2">
                <span className="font-bold">Total:</span>
                <span className="font-bold">
                  {formatCurrency(
                    invoice.total + (invoice.total_gst_amount || 0)
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-xs text-gray-500">
          <p>This is a computer-generated invoice.</p>
        </div>
      </div>
    </div>,
    document.body
  );
}
