import apiFactory from "@/factories/apiFactory";
import API_ENDPOINTS from "@/lib/apiEndpoints";
import { toast } from "sonner";

export const fetchAllLogs = async (
  type: "USER" | "DOCUMENT" = "USER",
  userId?: string,
  docId?: string
) => {
  try {
    let url;

    if (type === "USER") {
      url = `${API_ENDPOINTS.LOGS.USER_LOGS}/${userId}`;
    } else {
      url = `${API_ENDPOINTS.LOGS.DOCUMENT_LOGS}/${docId}`;
    }
    // First fetch to get total count and metadata
    const initialResponse: any = await apiFactory(`${url}?page=1&limit=30`, {
      method: "GET",
    });

    const totalCount = initialResponse?.meta?.total || 0;
    const pageSize = 30;
    const totalPages = Math.ceil(totalCount / pageSize);

    // If only one page is needed, return that data
    if (totalPages <= 1) {
      return initialResponse.data || [];
    }

    // Create an array of promises for all pages
    const pagePromises = [];
    for (let page = 1; page <= totalPages; page++) {
      pagePromises.push(
        apiFactory(`${url}?page=${page}&limit=${pageSize}`, {
          method: "GET",
        })
      );
    }

    // Wait for all pages to load
    const responses = await Promise.all(pagePromises);

    // Combine all logs from all pages
    const allLogs = responses.flatMap((response: any) => response?.data || []);

    return allLogs;
  } catch (err) {
    toast.error(`Failed to fetch logs: ${err}`);
    return [];
  }
};
