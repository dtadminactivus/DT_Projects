import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import apiFactory from "@/factories/apiFactory";
import API_ENDPOINTS from "./apiEndpoints";
import { toast } from "sonner";

const s3 = new S3Client({
  region: process.env.NEXT_PUBLIC_AWS_REGION!,
  credentials: {
    accessKeyId: process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY!,
  },
});

export const ACTIVITY_STATUS = {
  LOGGED_IN: 'Logged In',
  CREATED: 'Created',
  RE_INVITED: 'Re-Invited',
  UPDATED: 'Updated',
  VIEWED: 'Viewed',
  DOWNLOADED: 'Downloaded',
  LOGGED_OUT: 'Logged Out',
} as const;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatDate = (
  date: string | null,
  formatType: "date" | "time" | "full" = "full"
) => {
  if (!date) return "";
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };

  if (formatType === "date") {
    delete options.hour;
    delete options.minute;
    delete options.hour12;
  } else if (formatType === "time") {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  return new Date(date).toLocaleDateString("en-US", options);
};

export const extractErrorMessage = (
  errorMessage: string = "An error occurred: ",
  error: any
): string => {
  // Case 1: Error is an Axios error with a response
  if (error?.response?.data?.message) {
    return errorMessage + error.response.data.message;
  }

  // Case 2: Error message is a JSON string
  if (typeof error?.message === "string") {
    try {
      const parsedError = JSON.parse(error.message);
      if (parsedError.message) {
        return errorMessage + parsedError.message;
      }
    } catch (e) {
      // Not a valid JSON string, continue checking
    }
  }

  // Case 3: Error has a plain message property
  if (error?.message) {
    return errorMessage + error.message;
  }

  // Case 4: Error is a string
  if (typeof error === "string") {
    return errorMessage + error;
  }

  return errorMessage;
};

export const getPresignedUrl = async (file: any) => {
  try {
    const { url, fields } = await createPresignedPost(s3, {
      Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME!,
      Key: file.name,
      Fields: { "Content-Type": file.type },
      Expires: 60,
    });

    return { url, fields };
  } catch (error) {
    console.error(error);
    return { url: undefined, fields: error };
  }
};

export const getDocumentsFromS3 = async () => {
  try {
    const command = new ListObjectsV2Command({
      Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
    });

    const response = await s3.send(command);

    return (
      response.Contents?.map((item) => ({
        name: item.Key?.split("/").pop(),
        type: item.Key?.split(".").pop()?.toUpperCase(),
        size: (item.Size! / 1024).toFixed(2) + " KB",
        createdAt: item.LastModified,
        url: `https://${process.env.NEXT_PUBLIC_AWS_BUCKET_NAME}.s3.${process.env.NEXT_PUBLIC_AWS_REGION}.amazonaws.com/${item.Key}`,
      })) || []
    );
  } catch (error) {
    console.error("Error fetching documents from S3:", error);
    return [];
  }
};

export const fetchAllUsers = async () => {
  try {
    // First fetch to get total count and metadata
    const initialResponse: any = await apiFactory(
      `${API_ENDPOINTS.USERS.BASE}?page=1&limit=30`,
      {
        method: "GET",
      }
    );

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
        apiFactory(
          `${API_ENDPOINTS.USERS.BASE}?page=${page}&limit=${pageSize}`,
          {
            method: "GET",
          }
        )
      );
    }

    // Wait for all pages to load
    const responses = await Promise.all(pagePromises);

    // Combine all users from all pages
    const allUsers = responses.flatMap((response: any) => response?.data || []);

    return allUsers;
  } catch (err) {
    toast.error(`Failed to fetch users: ${err}`);
    return [];
  }
};

export const getFileColor = (type: string) => {
  const typeMap: Record<string, string> = {
    "PDF": "text-red-500",
    "DOC": "text-blue-500",
    "DOCX": "text-blue-500",
    "XLS": "text-green-500",
    "XLSX": "text-green-500",
    "JPG": "text-amber-500",
    "JPEG": "text-amber-500",
    "PNG": "text-purple-500",
    "TXT": "text-gray-500"
  };
  
  return typeMap[type] || "text-gray-500";
};

export const postLog = async (data: any) => {
  try {
    const response = await apiFactory(API_ENDPOINTS.LOGS.BASE, {
      method: "POST",
      body: data,
    });
    return response;
  } catch (error) {
    console.error(error);
    toast.error("Failed to post log");
  }
};

export const formatFileSize = (bytes: any) => {
  if (bytes < 1024) return bytes + ' bytes';
  else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  else return (bytes / 1048576).toFixed(1) + ' MB';
};