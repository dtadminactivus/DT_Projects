import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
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
