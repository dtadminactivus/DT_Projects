import { Injectable } from '@nestjs/common';
import * as puppeteer from 'puppeteer';

@Injectable()
export class InvoicePdfService {
  async generateInvoicePdf(invoice: any): Promise<Buffer> {
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'] 
    });
    const page = await browser.newPage();

    // Format date similar to the client-side function
    const formattedDate = new Date(invoice.created_at).toLocaleDateString(
      "en-US",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    );

    // Helper function to format currency (similar to formatCurrency in client)
    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
      }).format(amount);
    };

    // Helper function to get status badge color
    const getStatusBadgeColor = (status: string) => {
      switch (status) {
        case 'paid':
          return 'bg-green-100 text-green-800';
        case 'pending':
          return 'bg-yellow-100 text-yellow-800';
        case 'overdue':
          return 'bg-red-100 text-red-800';
        case 'cancelled':
          return 'bg-gray-100 text-gray-800';
        case 'partially_paid':
          return 'bg-blue-100 text-blue-800';
        default:
          return 'bg-gray-100 text-gray-800';
      }
    };

    // Generate HTML content similar to the React component
    const pdfContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice #${invoice.id.substring(0, 8)}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          
          body {
            font-family: 'Inter', sans-serif;
            margin: 0;
            padding: 0;
            color: #000;
            background-color: white;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          
          .max-w-4xl {
            max-width: 56rem;
          }
          
          .mx-auto {
            margin-left: auto;
            margin-right: auto;
          }
          
          .bg-white {
            background-color: white;
          }
          
          .p-8 {
            padding: 2rem;
          }
          
          .flex {
            display: flex;
          }
          
          .justify-between {
            justify-content: space-between;
          }
          
          .items-start {
            align-items: flex-start;
          }
          
          .mb-6 {
            margin-bottom: 1.5rem;
          }
          
          .border-b {
            border-bottom-width: 1px;
          }
          
          .border-gray-200 {
            border-color: #e5e7eb;
          }
          
          .pb-4 {
            padding-bottom: 1rem;
          }
          
          .w-64 {
            width: 16rem;
          }
          
          .flex-col {
            flex-direction: column;
          }
          
          .text-xl {
            font-size: 1.25rem;
            line-height: 1.75rem;
          }
          
          .font-bold {
            font-weight: 700;
          }
          
          .text-gray-800 {
            color: #1f2937;
          }
          
          .text-sm {
            font-size: 0.875rem;
            line-height: 1.25rem;
          }
          
          .text-gray-600 {
            color: #4b5563;
          }
          
          .mt-2 {
            margin-top: 0.5rem;
          }
          
          .px-2 {
            padding-left: 0.5rem;
            padding-right: 0.5rem;
          }
          
          .py-1 {
            padding-top: 0.25rem;
            padding-bottom: 0.25rem;
          }
          
          .text-xs {
            font-size: 0.75rem;
            line-height: 1rem;
          }
          
          .font-medium {
            font-weight: 500;
          }
          
          .rounded-full {
            border-radius: 9999px;
          }
          
          .font-semibold {
            font-weight: 600;
          }
          
          .mb-2 {
            margin-bottom: 0.5rem;
          }
          
          .mb-1 {
            margin-bottom: 0.25rem;
          }
          
          .border {
            border-width: 1px;
          }
          
          .border-gray-300 {
            border-color: #d1d5db;
          }
          
          .rounded-md {
            border-radius: 0.375rem;
          }
          
          .p-2 {
            padding: 0.5rem;
          }
          
          .bg-gray-50 {
            background-color: #f9fafb;
          }
          
          .break-words {
            word-wrap: break-word;
          }
          
          .border-t {
            border-top-width: 1px;
          }
          
          .pt-2 {
            padding-top: 0.5rem;
          }
          
          .mb-3 {
            margin-bottom: 0.75rem;
          }
          
          .overflow-hidden {
            overflow: hidden;
          }
          
          .min-w-full {
            min-width: 100%;
          }
          
          .bg-gray-100 {
            background-color: #f3f4f6;
          }
          
          .text-left {
            text-align: left;
          }
          
          .uppercase {
            text-transform: uppercase;
          }
          
          .tracking-wider {
            letter-spacing: 0.05em;
          }
          
          .w-6 {
            width: 1.5rem;
          }
          
          .w-24 {
            width: 6rem;
          }
          
          .w-28 {
            width: 7rem;
          }
          
          .text-center {
            text-align: center;
          }
          
          .divide-y > * + * {
            border-top-width: 1px;
          }
          
          .divide-gray-300 > * + * {
            border-color: #d1d5db;
          }
          
          .text-gray-900 {
            color: #111827;
          }
          
          .mt-1 {
            margin-top: 0.25rem;
          }
          
          .justify-end {
            justify-content: flex-end;
          }
          
          .mt-12 {
            margin-top: 3rem;
          }
          
          .text-center {
            text-align: center;
          }
          
          .text-gray-500 {
            color: #6b7280;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
          }
          
          th {
            text-align: left;
          }
          
          .bg-green-100 {
            background-color: #d1fae5;
          }
          
          .text-green-800 {
            color: #065f46;
          }
          
          .bg-yellow-100 {
            background-color: #fef3c7;
          }
          
          .text-yellow-800 {
            color: #92400e;
          }
          
          .bg-red-100 {
            background-color: #fee2e2;
          }
          
          .text-red-800 {
            color: #991b1b;
          }
          
          .bg-blue-100 {
            background-color: #dbeafe;
          }
          
          .text-blue-800 {
            color: #1e40af;
          }
          
          .logo-container {
            max-width: 14rem;
            margin-bottom: 1rem;
          }
          
          .logo-image {
            width: 100%;
            height: auto;
          }
        </style>
      </head>
      <body>
        <div class="max-w-4xl mx-auto bg-white p-8">
          <!-- Header Section -->
          <div class="flex justify-between items-start mb-6 border-b border-gray-200 pb-4">
            <!-- Left side: Logo and Invoice Info with fixed width -->
            <div class="w-64 flex flex-col">
              <div class="logo-container">
                <img src="http://localhost:8000/uploads/company_original.png" alt="Activus Logo" class="logo-image"/>
              </div>
              <div>
                <h1 class="text-xl font-bold text-gray-800">
                  Invoice #${invoice.id.substring(0, 8)}
                </h1>
                <p class="text-sm text-gray-600">Date: ${formattedDate}</p>
                <div class="mt-2">
                  <p class="text-sm">
                    <span class="font-semibold">Status: </span>
                    <span class="px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(invoice.status)}">
                      ${invoice.status.replace("_", " ")}
                    </span>
                  </p>
                </div>
                <div class="mt-2">
                  <p class="text-sm font-semibold">Created By:</p>
                  <p class="text-sm">
                    ${invoice.user?.first_name} ${invoice.user?.last_name}
                  </p>
                  <p class="text-sm">${invoice.user.email}</p>
                </div>
                ${invoice.is_partial_invoice && invoice.original_invoice_reference ? `
                <p class="text-sm mt-2">
                  <span class="font-semibold">Original Invoice: </span>#
                  ${invoice.original_invoice_reference.substring(0, 8)}
                </p>
                ` : ''}
                <p class="text-sm">
                  <span class="font-semibold">Source File: </span>
                  ${invoice.file_name}
                </p>
              </div>
            </div>

            <!-- Right side: Client/Architect and Vendor Info with fixed width -->
            <div class="w-64">
              <div class="mb-2">
                <h2 class="font-bold text-gray-800 mb-1">
                  Client & Architect
                </h2>
                <div class="border border-gray-300 rounded-md p-2 bg-gray-50">
                  <div class="mb-2">
                    <p class="font-medium text-sm">
                      <span class="font-semibold">Client:</span> 
                      ${invoice.client.name}
                    </p>
                    <p class="text-xs text-gray-600 break-words">
                      ${invoice.client.address}
                    </p>
                  </div>
                  <div class="border-t border-gray-200 pt-2 mt-2">
                    <p class="font-medium text-sm">
                      <span class="font-semibold">Architect:</span> 
                      ${invoice.architect.name}
                    </p>
                    <p class="text-xs text-gray-600 break-words">
                      ${invoice.architect.address}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h2 class="font-bold text-gray-800 mb-1">Vendor</h2>
                <div class="border border-gray-300 rounded-md p-2 bg-gray-50">
                  <p class="font-medium">${invoice.vendor.name}</p>
                  <p class="text-xs text-gray-600 mt-1">
                    <span class="font-semibold">GST:</span> 
                    ${invoice.vendor.gst_no}
                  </p>
                  <p class="text-xs text-gray-600">
                    <span class="font-semibold">PAN:</span> 
                    ${invoice.vendor.pan_no}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Items Table -->
          <div class="mb-6">
            <h2 class="font-bold text-gray-800 mb-3">Items</h2>
            <div class="border border-gray-300 rounded-md overflow-hidden">
              <table class="min-w-full">
                <thead class="bg-gray-100 border-b border-gray-300">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider w-6">
                      No.
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Item
                    </th>
                    <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider w-24">
                      Price
                    </th>
                    <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider w-24">
                      Qty
                    </th>
                    <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider w-28">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  ${invoice.items.map((item, index) => `
                  <tr class="${index % 2 === 0 ? "bg-white" : "bg-gray-50"}">
                    <td class="px-4 py-3 text-sm text-gray-700 text-center">
                      ${index + 1}
                    </td>
                    <td class="px-4 py-3">
                      <p class="text-sm font-medium text-gray-900">
                        ${item.product_id}
                      </p>
                      <p class="text-xs text-gray-600 mt-1">
                        ${item.product_name}
                      </p>
                    </td>
                    <td class="px-4 py-3 text-sm text-gray-700 text-center">
                      ${formatCurrency(item.price)}
                    </td>
                    <td class="px-4 py-3 text-sm text-gray-700 text-center">
                      ${item.quantity} ${item.unit}
                    </td>
                    <td class="px-4 py-3 text-sm font-medium text-gray-900 text-center">
                      ${formatCurrency(item.total)}
                    </td>
                  </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Summary -->
          <div class="flex justify-end">
            <div class="w-64 border border-gray-300 rounded-md overflow-hidden">
              <div class="bg-gray-100 px-4 py-2 border-b border-gray-300">
                <h3 class="font-bold text-gray-800">Summary</h3>
              </div>
              <div class="p-4 bg-white">
                <div class="flex justify-between py-2">
                  <span class="text-sm text-gray-600">Subtotal:</span>
                  <span class="text-sm font-medium">
                    ${formatCurrency(invoice.total)}
                  </span>
                </div>
                ${invoice.cgst_percentage > 0 ? `
                <div class="flex justify-between py-2">
                  <span class="text-sm text-gray-600">
                    CGST (${invoice.cgst_percentage}%):
                  </span>
                  <span class="text-sm font-medium">
                    ${formatCurrency((invoice.total * invoice.cgst_percentage) / 100)}
                  </span>
                </div>
                ` : ''}

                ${invoice.sgst_percentage > 0 ? `
                <div class="flex justify-between py-2">
                  <span class="text-sm text-gray-600">
                    SGST (${invoice.sgst_percentage}%):
                  </span>
                  <span class="text-sm font-medium">
                    ${formatCurrency((invoice.total * invoice.sgst_percentage) / 100)}
                  </span>
                </div>
                ` : ''}

                ${invoice.igst_percentage > 0 ? `
                <div class="flex justify-between py-2">
                  <span class="text-sm text-gray-600">
                    IGST (${invoice.igst_percentage}%):
                  </span>
                  <span class="text-sm font-medium">
                    ${formatCurrency((invoice.total * invoice.igst_percentage) / 100)}
                  </span>
                </div>
                ` : ''}

                ${invoice.total_gst_amount > 0 ? `
                <div class="flex justify-between py-2">
                  <span class="text-sm text-gray-600">Total GST:</span>
                  <span class="text-sm font-medium">
                    ${formatCurrency(invoice.total_gst_amount)}
                  </span>
                </div>
                ` : ''}
                <div class="flex justify-between py-2 border-t border-gray-300 mt-2 pt-2">
                  <span class="font-bold">Total:</span>
                  <span class="font-bold">
                    ${formatCurrency(invoice.total + (invoice.total_gst_amount || 0))}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="mt-12 text-center text-xs text-gray-500">
            <p>This is a computer-generated invoice.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Set the HTML content to the page
    await page.setContent(pdfContent, {
      waitUntil: 'networkidle0'
    });

    // Generate the PDF
    const pdfData = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '10mm',
        right: '10mm',
        bottom: '10mm',
        left: '10mm'
      }
    });

    // Close the browser
    await browser.close();

    return Buffer.from(pdfData);
  }
}