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
import { PersonRole } from "./types";
import { fetchPersons } from "./utils";
import { formatDate } from "@/lib/utils";
import { usePagination } from "@/hooks/usePagination";
import { useAuth } from "../login/authProvider";

interface Person {
  id: string;
  name: string;
  address: string;
  type: PersonRole;
  created_at: string;
}

const PersonManagement: React.FC = () => {
  const {
    data: persons,
    loading,
    pageCount,
    currentPage,
    goToPage,
    meta,
    refetch,
  } = usePagination({
    fetchFn: fetchPersons,
    pageSize: 10,
  });
console.log("persons", persons);
  const { user } = useAuth();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const columns: ColumnDef<Person>[] = [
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
      accessorKey: "address",
      header: "Address",
      cell: ({ row }) => (
        <div className="max-w-[300px] truncate">{row.original.address}</div>
      ),
    },
    {
      accessorKey: "type",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Type
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.type === "CLIENT" ? (
            <User className="h-4 w-4 text-blue-500" />
          ) : (
            <Building className="h-4 w-4 text-green-500" />
          )}
          <span>{row.original.type}</span>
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

  const handleCreatePerson = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      setIsSubmitting(true);
      const personData = {
        name: formData.get("name"),
        address: formData.get("address"),
        type: formData.get("type"),
      };

      await apiFactory(API_ENDPOINTS.USERS.PERSON, {
        method: "POST",
        body: personData,
      });

      toast.success(
        `${personData.type === "CLIENT" ? "Client" : "Architect"} created successfully`
      );
      await refetch();
      setIsCreateOpen(false);
    } catch (err) {
      toast.error(`Failed to create: ${err}`);
    } finally {
      setIsSubmitting(false);
      form.reset();
    }
  };

  const PersonForm = ({ person, isEdit = false, onSubmit }: any) => (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="space-y-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            name="name"
            defaultValue={person?.name || ""}
            placeholder="Enter name"
            required
          />
        </div>
        <div>
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            name="address"
            defaultValue={person?.address || ""}
            placeholder="Enter address"
            required
          />
        </div>
        <div>
          <Label htmlFor="type">Type</Label>
          <select
            id="type"
            name="type"
            defaultValue={person?.type || "CLIENT"}
            className="w-full border rounded-md px-3 py-2 text-sm"
            required
          >
            <option value="CLIENT">Client</option>
            <option value="ARCHITECT">Architect</option>
          </select>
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
              Clients & Architects
            </h2>
            <p className="text-sm text-gray-500">
              Manage your clients and architects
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
                <DialogTitle>Add New Client/Architect</DialogTitle>
              </DialogHeader>
              <PersonForm onSubmit={handleCreatePerson} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={persons as Person[]}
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

export default PersonManagement;