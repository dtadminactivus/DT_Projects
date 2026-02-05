"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowLeft,
  Eye,
  FileText,
  Plus,
  Loader2,
  ArchiveX,
  ArrowUpDown,
} from "lucide-react";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/utils";
import { DataTable } from "@/components/DataTable";
import { usePagination } from "@/hooks/usePagination";
import { fetchInvoices } from "./utils";
import { Invoice } from "./types";

const InvoicesPage: React.FC = () => {
  const router = useRouter();
  const {
    data: invoices,
    loading,
    pageCount,
    currentPage,
    goToPage,
    meta,
    refetch,
  } = usePagination({
    fetchFn: fetchInvoices,
    pageSize: 10,
  });

  const columns: ColumnDef<Invoice>[] = [
    {
      accessorKey: "id",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Invoice ID
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded bg-[#12728516] flex items-center justify-center">
            <FileText className="h-3.5 w-3.5 text-[#127285]" />
          </div>
          #{row.original.id.substring(0, 8)} {row.original?.partial_status && `- RA${row.original.partial_status}`}
        </div>
      ),
    },
    {
      accessorKey: "created_at",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => formatDate(row.original.created_at),
    },
    {
      accessorKey: "file_name",
      header: "Source File",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1 max-w-xs truncate">
          {row.original.file_name}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            row.original.status === "APPROVED"
              ? "bg-green-100 text-green-800"
              : row.original.status === "PENDING_APPROVAL"
                ? "bg-amber-100 text-amber-800"
                : "bg-slate-100 text-slate-800"
          }`}
        >
          {row.original.status.replace("_", " ")}
        </span>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          className="text-slate-500 hover:text-[#127285] hover:bg-[#12728514]"
          onClick={() => router.push(`/invoices/${row.original.id}`)}
        >
          <Eye className="h-4 w-4" />
          <span className="sr-only">View</span>
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 px-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-[#127285]" />
          <p className="text-slate-500">Loading invoices...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-8">
      <div className="container py-8">
        <div className="flex items-center mb-8">
          <Link href="/" className="mr-4">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full shadow-sm hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <FileText className="h-6 w-6 mr-3 text-[#127285]" />
          <h1 className="text-3xl font-bold text-slate-800">Invoices</h1>
        </div>

        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-slate-500">
            Manage and view all your generated invoices
          </p>
          <Link href="/">
            <Button className="bg-[#127285] hover:bg-[#0d5a69] text-white">
              <Plus className="mr-2 h-4 w-4" />
              Create New Invoice
            </Button>
          </Link>
        </div>

        {invoices && invoices.length === 0 ? (
          <Card className="shadow-md border-slate-200">
            <div className="py-16 text-center">
              <div className="flex flex-col items-center">
                <ArchiveX className="h-16 w-16 mb-4 text-slate-300" />
                <p className="text-slate-500 mb-6 text-lg">No invoices found.</p>
                <Link href="/" className="mt-4 inline-block">
                  <Button className="bg-[#127285] hover:bg-[#0d5a69] text-white px-6 py-6 rounded-lg shadow-md flex items-center">
                    <Plus className="h-5 w-5 mr-2" />
                    <span className="font-medium">Create New Invoice</span>
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        ) : (
          <div className="bg-white rounded-lg shadow-sm">
            <DataTable
              columns={columns}
              data={invoices as Invoice[]}
              searchKey="file_name"
              searchPlaceholder="Search invoices..."
              pagination={{
                pageCount,
                currentPage,
                onPageChange: goToPage,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default InvoicesPage;