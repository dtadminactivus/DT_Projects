"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import Link from "next/link";
import {
  FileText,
  Upload,
  Package2,
  ArchiveX,
  Clock,
  Loader2,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import apiFactory from "@/factories/apiFactory";
import API_ENDPOINTS from "@/lib/apiEndpoints";
import { toast } from "sonner";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useRouter } from "next/navigation";

export interface InventoryEntry {
  id: string;
  product_id: string;
  product_name: string;
  price: number;
  unit: string;
  original_quantity: number;
  remaining_quantity: number;
  file_name: string;
}

export interface InventoryFile {
  file_name: string;
  created_at: string;
  created_by: number;
  inventoryEntries: InventoryEntry[];
}

export default function HistoryPage() {
  const router = useRouter();
  const [inventoryFiles, setInventoryFiles] = useState<InventoryFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedCards, setExpandedCards] = useState<{
    [key: string]: boolean;
  }>({});

  useEffect(() => {
    async function fetchInventory() {
      try {
        setLoading(true);
        const response: any = await apiFactory(API_ENDPOINTS.BILLS.INVENTORY, {
          method: "GET",
          params: { page: currentPage },
        });

        if (response.data) {
          setInventoryFiles(response.data);
          setTotalPages(response.meta.totalPages);

          // Initialize expandedCards state with all cards collapsed
          const expandedState: { [key: string]: boolean } = {};
          response.data.forEach((file: InventoryFile) => {
            expandedState[file.file_name] = false;
          });
          setExpandedCards(expandedState);
        } else {
          setError("Failed to fetch inventory data");
          toast.error("Could not load inventory history");
        }
      } catch (err) {
        console.error("Error fetching inventory:", err);
        setError("An error occurred while loading data");
        toast.error("Error loading inventory data");
      } finally {
        setLoading(false);
      }
    }

    fetchInventory();
  }, [currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const toggleCardExpansion = (fileName: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [fileName]: !prev[fileName],
    }));
  };

  // Calculate remaining quantity percentage for progress bars
  const calculatePercentage = (remaining: number, total: number) => {
    if (total === 0) return 0;
    return (remaining / total) * 100;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 px-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-[#127285]" />
          <p className="text-slate-500">Loading inventory history...</p>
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
          <Package2 className="h-6 w-6 mr-3 text-[#127285]" />
          <h1 className="text-3xl font-bold text-slate-800">
            Inventory History
          </h1>
        </div>

        {error && (
          <div className="bg-red-50 p-4 rounded-md mb-6 border border-red-200 text-red-700">
            {error}
          </div>
        )}

        {inventoryFiles.length === 0 && !loading && !error ? (
          <Card className="shadow-md border-slate-200">
            <CardContent className="py-16 text-center">
              <div className="flex flex-col items-center">
                <ArchiveX className="h-16 w-16 mb-4 text-slate-300" />
                <p className="text-slate-500 mb-6 text-lg">
                  No inventory files found.
                </p>
                <Link href="/" className="mt-4 inline-block">
                  <Button className="bg-[#127285] hover:bg-[#0d5a69] text-white px-6 py-6 rounded-lg shadow-md flex items-center">
                    <Upload className="h-5 w-5 mr-2" />
                    <span className="font-medium">Upload Excel File</span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {inventoryFiles.map((file) => (
              <Card
                key={file.file_name}
                className="shadow-md border-slate-200 overflow-hidden"
              >
                <CardHeader
                  className="text-black cursor-pointer"
                  onClick={() => toggleCardExpansion(file.file_name)}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      {expandedCards[file.file_name] ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                      <FileText className="h-5 w-5 mr-2" />
                      <CardTitle>{file.file_name}</CardTitle>
                    </div>
                    {file.inventoryEntries.some(
                      (entry) => entry.remaining_quantity > 0
                    ) && (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          className="bg-[#127285] hover:bg-[#0d5a69] text-white"
                          onClick={(e) => {
                            e.stopPropagation();
                            const filteredEntries =
                              file.inventoryEntries.filter(
                                (entry) => entry.remaining_quantity > 0
                              );
                            localStorage.setItem(
                              "uploadedInventory",
                              JSON.stringify(filteredEntries)
                            );
                            localStorage.setItem("fileName", file.file_name);
                            router.push("/create-invoice");
                            toast.success("Products Imported");
                          }}
                        >
                          Generate Invoice
                        </Button>
                      </div>
                    )}
                  </div>
                  <CardDescription className="flex items-center">
                    <span className="inline-flex items-center bg-[#127285] text-white px-3 py-1 rounded-full text-xs font-medium mr-3">
                      {file.inventoryEntries.length}{" "}
                      {file.inventoryEntries.length === 1 ? "item" : "items"}
                    </span>
                    <Clock className="h-4 w-4 mr-1" />
                    <span>Uploaded on {formatDate(file.created_at)}</span>
                  </CardDescription>
                </CardHeader>

                {expandedCards[file.file_name] && (
                  <CardContent className="pt-2">
                    <div className="rounded-md border border-slate-200 overflow-hidden">
                      <Table>
                        <TableHeader className="bg-slate-50">
                          <TableRow>
                            <TableHead className="font-semibold">
                              Product Name
                            </TableHead>
                            <TableHead className="font-semibold w-36 text-center">
                              Total Quantity
                            </TableHead>
                            <TableHead className="font-semibold w-36 text-center">
                              Used Quantity
                            </TableHead>
                            <TableHead className="font-semibold w-36 text-center">
                              Remaining
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {file.inventoryEntries.map((item) => {
                            const usedQuantity =
                              item.original_quantity - item.remaining_quantity;
                            const percentage = calculatePercentage(
                              item.remaining_quantity,
                              item.original_quantity
                            );
                            let statusColor = "bg-green-500";

                            if (percentage <= 25) {
                              statusColor = "bg-red-500";
                            } else if (percentage <= 50) {
                              statusColor = "bg-amber-500";
                            }

                            return (
                              <TableRow
                                key={item.id}
                                className="hover:bg-slate-50"
                              >
                                <TableCell className="font-medium text-slate-700 w-60 whitespace-normal break-words">
                                  {item.product_name}
                                </TableCell>
                                <TableCell className="w-36 text-center">
                                  {item.original_quantity} {item.unit}
                                </TableCell>
                                <TableCell className="w-36 text-center">
                                  {usedQuantity} {item.unit}
                                </TableCell>
                                <TableCell className="w-36 text-center">
                                  <div className="flex items-center justify-center">
                                    <span className="font-medium mr-2">
                                      {item.remaining_quantity} {item.unit}
                                    </span>
                                    <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                                      <div
                                        className={`h-full ${statusColor}`}
                                        style={{ width: `${percentage}%` }}
                                      ></div>
                                    </div>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
      {totalPages > 1 && (
        <div className="flex justify-center mt-8">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => handlePageChange(currentPage - 1)}
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      isActive={page === currentPage}
                      onClick={() => handlePageChange(page)}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={() => handlePageChange(currentPage + 1)}
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
