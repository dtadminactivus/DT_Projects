"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PlusCircle,
  Loader2,
  User,
  Building,
  ArrowUpDown,
  Edit,
  Trash2,
} from "lucide-react";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import apiFactory from "@/factories/apiFactory";
import API_ENDPOINTS from "@/lib/apiEndpoints";
import { toast } from "sonner";
import { fetchVendors } from "./utils";
import { formatDate } from "@/lib/utils";
import { usePagination } from "@/hooks/usePagination";
import { useAuth } from "../login/authProvider";
import { Vendor } from "./types";



const VendorManagement: React.FC = () => {
  const {
    data: vendors,
    loading,
    pageCount,
    currentPage,
    goToPage,
    meta,
    refetch,
  } = usePagination({
    fetchFn: fetchVendors,
    pageSize: 10,
  });

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const columns: ColumnDef<Vendor>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      accessorKey: "gst_no",
      header: "GST No.",
      cell: ({ row }) => (
        <div className="max-w-[300px] truncate">{row.original.gst_no}</div>
      ),
    },
    {
      accessorKey: "pan_no",
      header: "PAN No.",
      cell: ({ row }) => (
        <div className="max-w-[300px] truncate">{row.original.pan_no}</div>
      ),
    },
    {
      accessorKey: "primary_email",
      header: "Primary Email",
      cell: ({ row }) => (
        <div className="max-w-[300px] truncate">
          {row.original.primary_email}
        </div>
      ),
    },
    {
      accessorKey: "created_at",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Created
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => formatDate(row.original.created_at),
    },
  ];

  const handleCreateVendor = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      setIsSubmitting(true);
      const vendorData = {
        name: formData.get("name") as string,
        gst_no: formData.get("gst_no") as string,
        pan_no: formData.get("pan_no") as string,
        primary_email: formData.get("primary_email") as string,
        secondary_email: (formData.get("secondary_email") as string) || null,
        primary_contact: (formData.get("primary_contact") as string) || null,
        secondary_contact:
          (formData.get("secondary_contact") as string) || null,
      };

      await apiFactory(API_ENDPOINTS.USERS.VENDOR, {
        method: "POST",
        body: vendorData,
      });

      toast.success("Vendor created successfully");
      await refetch();
      setIsCreateOpen(false);
    } catch (err) {
      toast.error(`Failed to create: ${err}`);
    } finally {
      setIsSubmitting(false);
      form.reset();
    }
  };

  const VendorForm = ({ vendor, isEdit = false, onSubmit }: any) => (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="space-y-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            name="name"
            defaultValue={vendor?.name || ""}
            placeholder="Enter name"
            required
          />
        </div>
        <div>
          <Label htmlFor="gst_no">GST Number*</Label>
          <Input
            id="gst_no"
            name="gst_no"
            defaultValue={vendor?.gst_no || ""}
            placeholder="Enter GST number"
            required
          />
        </div>
        <div>
          <Label htmlFor="pan_no">PAN Number*</Label>
          <Input
            id="pan_no"
            name="pan_no"
            defaultValue={vendor?.pan_no || ""}
            placeholder="Enter PAN number"
            required
          />
        </div>
        <div>
          <Label htmlFor="primary_email">Primary Email*</Label>
          <Input
            id="primary_email"
            name="primary_email"
            type="email"
            defaultValue={vendor?.primary_email || ""}
            placeholder="Enter primary email"
            required
          />
        </div>
        <div>
          <Label htmlFor="secondary_email">Secondary Email</Label>
          <Input
            id="secondary_email"
            name="secondary_email"
            type="email"
            defaultValue={vendor?.secondary_email || ""}
            placeholder="Enter secondary email (optional)"
          />
        </div>
        <div>
          <Label htmlFor="primary_contact">Primary Contact</Label>
          <Input
            id="primary_contact"
            name="primary_contact"
            defaultValue={vendor?.primary_contact || ""}
            placeholder="Enter primary contact number (optional)"
          />
        </div>
        <div>
          <Label htmlFor="secondary_contact">Secondary Contact</Label>
          <Input
            id="secondary_contact"
            name="secondary_contact"
            defaultValue={vendor?.secondary_contact || ""}
            placeholder="Enter secondary contact number (optional)"
          />
        </div>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEdit ? "Update" : "Create"}
        </Button>
      </DialogFooter>
    </form>
  );

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="relative mb-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">
              Vendors
            </h2>
            <p className="text-sm text-gray-500">
              Manage your Vendors
            </p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button
                className="group relative overflow-hidden bg-primary transition-all hover:bg-primary/90"
                size="lg"
              >
                <PlusCircle className="mr-2 h-5 w-5" />
                Add New
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Vendor</DialogTitle>
              </DialogHeader>
              <VendorForm onSubmit={handleCreateVendor} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={vendors as Vendor[]}
        searchKey="name"
        searchPlaceholder="Search by name..."
        pagination={{
          pageCount,
          currentPage,
          onPageChange: goToPage,
        }}
      />
    </div>
  );
};

export default VendorManagement;
