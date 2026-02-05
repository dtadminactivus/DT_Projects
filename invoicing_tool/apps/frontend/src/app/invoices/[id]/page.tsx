"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  Download,
  FileText,
  Mail,
  Printer,
  User,
  Eye,
  CheckCircleIcon,
  Briefcase,
  UserPlus,
  Building,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import apiFactory from "@/factories/apiFactory";
import API_ENDPOINTS from "@/lib/apiEndpoints";
import { Invoice, InvoiceStatus, Item } from "../types";
import { useAuth } from "@/app/login/authProvider";
import { UserRole } from "@/app/users/types";
import { getStatusBadgeColor, formatCurrency } from "../utils";
import { InventoryFile } from "@/app/history/page";
import InvoicePrintComponent from "@/components/PrintInvoice";

export default function InvoiceView() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [inventory, setInventory] = useState<InventoryFile | null>(null);
  const [printMode, setPrintMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const invoiceId = params.id;

        if (!invoiceId) {
          router.push("/invoices");
          return;
        }
        const response: any = await apiFactory(
          `${API_ENDPOINTS.BILLS.BASE}/${invoiceId}`,
          {
            method: "GET",
          }
        );
        const inventoryResponse: any = await apiFactory(
          `${API_ENDPOINTS.BILLS.INVENTORY}/${response.file_name}`,
          {
            method: "GET",
          }
        );
        setInvoice(response);
        setInventory(inventoryResponse);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching invoice:", error);
        toast.error("Failed to load invoice details");
        router.push("/invoices");
      }
    };

    fetchInvoice();
  }, [params.id, router]);

  const handleApprove = async () => {
    if (!invoice) return;
    setSubmitting(true);
    try {
      await apiFactory(`${API_ENDPOINTS.BILLS.BASE}/${invoice.id}/approve`, {
        method: "PATCH",
      });

      toast.success("Invoice approved successfully!");
      setInvoice({
        ...invoice,
        status: InvoiceStatus.APPROVED,
      });
      setSubmitting(false);
    } catch (error) {
      setSubmitting(false);
      console.error("Error approving invoice:", error);
      toast.error("Failed to approve the invoice. Please try again.");
    }
  };

  const handleCreatePartialInvoice = async () => {
    if (!invoice || !inventory) return;

    // Get product names from current invoice items
    const invoiceProductNames = invoice.items.map((item) => item.product_name);

    const filteredEntries = inventory.inventoryEntries.filter(
      (entry: any) =>
        entry.remaining_quantity > 0 &&
        invoiceProductNames.includes(entry.product_name)
    );
    if (filteredEntries.length === 0) {
      toast.error("No remaining quantities available for items in the invoice");
      return;
    }
    localStorage.setItem("uploadedInventory", JSON.stringify(filteredEntries));
    localStorage.setItem("fileName", invoice.file_name);
    localStorage.setItem("originalInvoiceId", invoice.id);
    router.push("/create-invoice");
    toast.success("Products Imported");
  };

  console.log("invoice", invoice);

  const handlePrint = () => {
    setPrintMode(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 mx-auto rounded-full border-2 border-t-[#127285] border-r-[#127285] border-b-transparent border-l-transparent animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading invoice details...</p>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6 bg-white rounded-lg shadow-sm">
          <div className="h-16 w-16 mx-auto rounded-full bg-red-100 flex items-center justify-center mb-4">
            <FileText className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="text-xl font-bold mb-2">Invoice Not Found</h2>
          <p className="text-gray-600 mb-6">
            The requested invoice could not be found or has been deleted.
          </p>
          <Link href="/invoices">
            <Button className="bg-[#127285] hover:bg-[#0e5e6e] text-white">
              Return to Invoices
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen  bg-gray-50 px-8">
      <div className="container py-8">
        <div className="flex items-center mb-6">
          <Link href="/invoices" className="mr-4">
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-500 hover:text-[#127285]"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">
              Invoice #{invoice.id.substring(0, 8)}
            </h1>
            <p className="text-sm text-gray-500">
              Created on{" "}
              {new Date(invoice.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        <div className="print:block grid gap-6 md:grid-cols-[2fr_1fr]">
          <div className="space-y-6">
            {/* Invoice Details */}
            <Card className="shadow-sm border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between border-b bg-white">
                <div>
                  <CardTitle className="text-[#127285]">
                    Invoice Details
                  </CardTitle>
                  <CardDescription>
                    Invoice information and customer details
                  </CardDescription>
                </div>
                {invoice.status === InvoiceStatus.PENDING_APPROVAL &&
                  (user?.role === UserRole.SUPER_ADMIN ||
                    user?.role === UserRole.APPROVER) && (
                    <div className="print:hidden flex gap-2">
                      <Button
                        variant="outline"
                        className="border-gray-200 hover:bg-[#12728514] hover:text-[#127285] hover:border-[#127285]"
                        onClick={handleApprove}
                        disabled={submitting}
                      >
                        {submitting ? (
                          <div className="flex items-center gap-2">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Saving...</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <CheckCircleIcon className="mr-2 h-4 w-4" />
                            <span>Approve</span>
                          </div>
                        )}
                      </Button>
                    </div>
                  )}
                {invoice.status !== InvoiceStatus.PENDING_APPROVAL && (
                  <div className="print:hidden flex gap-2">
                    <Button
                      variant="outline"
                      className="border-gray-200 hover:bg-[#12728514] hover:text-[#127285] hover:border-[#127285]"
                      onClick={handlePrint}
                    >
                      <Printer className="mr-2 h-4 w-4" />
                      Print
                    </Button>
                    {inventory &&
                      inventory.inventoryEntries.some(
                        (entry) => entry.remaining_quantity > 0
                      ) && (
                        <Button
                          variant="outline"
                          className="border-gray-200 hover:bg-[#12728514] hover:text-[#127285] hover:border-[#127285]"
                          onClick={handleCreatePartialInvoice}
                        >
                          <FileText className="mr-2 h-4 w-4" />
                          Create Partial Invoice
                        </Button>
                      )}
                  </div>
                )}
              </CardHeader>
              <CardContent className="">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Building className="h-4 w-4 text-[#127285]" />
                      <h3 className="font-semibold text-gray-900">
                        Vendor Information
                      </h3>
                    </div>
                    <div className="space-y-2">
                      <p className="font-medium text-gray-800">
                        {invoice?.vendor.name}
                      </p>
                      <p className="text-gray-700 break-words">
                        <span className="text-gray-600">GST No:</span>{" "}
                        {invoice?.vendor.gst_no}
                      </p>
                      <p className="text-gray-700">
                        <span className="text-gray-600">PAN No:</span>{" "}
                        {invoice?.vendor.pan_no}
                      </p>
                      <p className="text-gray-700">
                        <span className="text-gray-600">Email:</span>{" "}
                        {invoice?.vendor.primary_email}
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <User className="h-4 w-4 text-[#127285]" />
                      <h3 className="font-semibold text-gray-900">
                        Client & Architect Information
                      </h3>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4">
                      <div className="space-y-2">
                        <p className="font-medium text-gray-800">
                          Client: {invoice.client.name}
                        </p>
                        <p className="text-gray-700 break-words">
                          <span className="text-gray-600">Address:</span>{" "}
                          {invoice.client.address}
                        </p>
                        <p className="text-gray-700">
                          <span className="text-gray-600">Client ID:</span> #
                          {invoice.client.id.substring(0, 8)}
                        </p>
                      </div>
                      <div className="space-y-2">
                        <p className="font-medium text-gray-800">
                          Architect: {invoice.architect.name}
                        </p>
                        <p className="text-gray-700 break-words">
                          <span className="text-gray-600">Address:</span>{" "}
                          {invoice.architect.address}
                        </p>
                        <p className="text-gray-700">
                          <span className="text-gray-600">Architect ID:</span> #
                          {invoice.architect.id.substring(0, 8)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <FileText className="h-4 w-4 text-[#127285]" />
                      <h3 className="font-semibold text-gray-900">
                        Invoice Information
                      </h3>
                    </div>
                    <div className="space-y-2">
                      {invoice?.is_partial_invoice && (
                        <>
                          {invoice?.original_invoice_reference && (
                            <p className="text-gray-700">
                              <span className="text-gray-600">
                                Original Invoice:
                              </span>{" "}
                              #
                              {invoice.original_invoice_reference.substring(
                                0,
                                8
                              )}
                              <Link
                                href={`/invoices/${invoice.original_invoice_reference}`}
                                className="ml-2 text-[#127285] hover:underline"
                              >
                                View
                              </Link>
                            </p>
                          )}
                          <p className="text-gray-700">
                            <span className="text-gray-600">
                              Partial Invoice No:
                            </span>{" "}
                            RA{invoice.partial_status}
                          </p>
                        </>
                      )}
                      <p className="text-gray-700">
                        <span className="text-gray-600">Invoice ID:</span> #
                        {invoice.id.substring(0, 8)}
                      </p>
                      <p className="text-gray-700 break-words">
                        <span className="text-gray-600">Source File:</span>{" "}
                        {invoice.file_name}
                      </p>
                      <p className="text-gray-700">
                        <span className="text-gray-600">Status:</span>{" "}
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(invoice.status)}`}
                        >
                          {invoice.status.replace("_", " ")}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <UserPlus className="h-4 w-4 text-[#127285]" />
                      <h3 className="font-semibold text-gray-900">
                        Created By
                      </h3>
                    </div>
                    <div className="space-y-2">
                      {invoice.user.first_name && invoice.user.last_name && (
                        <p className="font-medium text-gray-800">
                          {invoice.user.first_name} {invoice.user.last_name}
                        </p>
                      )}

                      <div className="flex items-center gap-1 text-gray-600">
                        <Mail className="h-3 w-3" />
                        <p>{invoice.user.email}</p>
                      </div>
                      <p className="text-gray-700">
                        <span className="text-gray-600">Date:</span>{" "}
                        {new Date(invoice.created_at).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            {/* Product Details */}
            <Card className="shadow-sm border-gray-200">
              <CardHeader className="border-b bg-white">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-[#127285]">Products</CardTitle>
                    <CardDescription>
                      Items included in this invoice
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                      {invoice.items.length}{" "}
                      {invoice.items.length === 1 ? "item" : "items"}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-4">
                <div className="rounded-md">
                  <Table>
                    <TableHeader className="bg-gray-50">
                      <TableRow>
                        <TableHead className="text-[#127285]">
                          Item Name
                        </TableHead>
                        <TableHead className="text-[#127285] w-36 text-center">
                          Price
                        </TableHead>
                        <TableHead className="text-[#127285] w-36 text-center">
                          Quantity
                        </TableHead>
                        <TableHead className="text-[#127285] w-36 text-center">
                          Total
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoice.items.map((item) => (
                        <TableRow key={item.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium w-60 whitespace-normal break-words">
                            {item.product_name}
                          </TableCell>
                          <TableCell className="w-36 text-center">
                            {formatCurrency(item.price)}
                          </TableCell>
                          <TableCell className="w-36 text-center">
                            {item.quantity} {item.unit}
                          </TableCell>
                          <TableCell className="font-medium w-36 text-center">
                            {formatCurrency(item.total)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="shadow-sm border-gray-200 sticky top-6">
              <CardHeader className="border-b bg-white">
                <CardTitle className="text-[#127285]">
                  Invoice Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(invoice.total)}</span>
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
                  <div className="border-t border-dashed pt-4 mt-4">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total:</span>
                      <span className="text-[#127285]">
                        {formatCurrency(
                          invoice.total + (invoice.total_gst_amount || 0)
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-gray-50 rounded-b-lg border-t">
                <div className="w-full">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Status:</span>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(invoice.status)}`}
                    >
                      {invoice.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              </CardFooter>
            </Card>
          </div>
          {printMode && (
            <InvoicePrintComponent
              invoice={invoice}
              onAfterPrint={() => setPrintMode(false)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
