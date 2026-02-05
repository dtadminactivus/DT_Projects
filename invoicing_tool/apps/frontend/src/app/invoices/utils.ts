import apiFactory from "@/factories/apiFactory";
import API_ENDPOINTS from "@/lib/apiEndpoints";
import { toast } from "sonner";

export const fetchInvoices = async (
  _: {},
  page: number = 1,
  pageSize: number = 10
) => {
  try {
    const response: any = await apiFactory(
      `${API_ENDPOINTS.BILLS.BASE}?page=${page}&limit=${pageSize}`,
      {
        method: "GET",
      }
    );
    return response;
  } catch (error) {
    toast.error("Failed to fetch invoices");
    return [];
  }
};

export const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case "PENDING_APPROVAL":
      return "bg-yellow-100 text-yellow-800";
    case "APPROVED":
      return "bg-green-100 text-green-800";
    case "CLOSED":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};
