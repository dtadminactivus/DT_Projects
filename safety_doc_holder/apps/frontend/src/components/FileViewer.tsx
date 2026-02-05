import React, { useState, useEffect } from "react";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import * as XLSX from "xlsx";
import {
  Loader,
  File,
  FileText,
  FileImage,
  FileSpreadsheet,
} from "lucide-react";

// Function to get file icon and color (moved to separate utility)
export const getFileIcon = (fileType) => {
  const type = fileType ? fileType.toLowerCase() : "";

  switch (type) {
    case "pdf":
      return <File className="h-4 w-4 text-red-500" />;
    case "doc":
    case "docx":
      return <FileText className="h-4 w-4 text-blue-500" />;
    case "xls":
    case "xlsx":
      return <FileSpreadsheet className="h-4 w-4 text-green-500" />;
    case "ppt":
    case "pptx":
      return <File className="h-4 w-4 text-orange-500" />;
    case "jpg":
    case "jpeg":
    case "png":
      return <FileImage className="h-4 w-4 text-purple-500" />;
    default:
      return <File className="h-4 w-4 text-gray-500" />;
  }
};

const FileViewer = ({ document, s3 }) => {
  const [loading, setLoading] = useState(false);
  const [fileData, setFileData] = useState(null);
  const [xlsxData, setXlsxData] = useState(null);
  const [activeSheet, setActiveSheet] = useState(null);

  useEffect(() => {
    const loadFile = async () => {
      if (!document) return;

      setFileData(null);
      setXlsxData(null);
      setActiveSheet(null);
      setLoading(true);

      try {
        // Get file extension
        const fileType = document.type?.toLowerCase();

        if (fileType === "xlsx") {
          // For Excel files, we need to fetch and parse
          await fetchAndParseXlsx(document);
        } else if (
          ["jpg", "jpeg", "png", "pdf", "docx", "pptx"].includes(fileType)
        ) {
          // For other supported file types, create a secure blob URL
          await fetchAndCreateSecureUrl(document);
        }
      } catch (error) {
        console.error("Error opening file:", error);
      } finally {
        setLoading(false);
      }
    };

    loadFile();

    // Cleanup function
    return () => {
      if (fileData) {
        URL.revokeObjectURL(fileData);
      }
    };
  }, [document, s3]);

  // Fetch and parse xlsx files
  const fetchAndParseXlsx = async (doc) => {
    try {
      // Create a GetObject command
      const command = new GetObjectCommand({
        Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
        Key: getFullKey(doc),
      });

      // Send the command to get the file
      const response = await s3.send(command);

      // Convert the stream to an array buffer
      const arrayBuffer = await streamToArrayBuffer(response.Body);

      // Parse the Excel file
      const workbook = XLSX.read(new Uint8Array(arrayBuffer), {
        type: "array",
      });

      // Extract all sheets
      const sheets = {};
      workbook.SheetNames.forEach((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        sheets[sheetName] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      });

      setXlsxData(sheets);
      setActiveSheet(workbook.SheetNames[0]);
    } catch (error) {
      console.error("Error parsing XLSX file:", error);
    }
  };

  // Fetch file and create a secure blob URL
  const fetchAndCreateSecureUrl = async (doc) => {
    try {
      // Create a GetObject command
      const command = new GetObjectCommand({
        Bucket: process.env.NEXT_PUBLIC_AWS_BUCKET_NAME,
        Key: getFullKey(doc),
      });

      // Send the command to get the file
      const response = await s3.send(command);

      // Convert the stream to a blob
      const blob = await streamToBlob(response.Body, getMimeType(doc.type));

      // Create a blob URL that expires and can't be inspected
      const objectUrl = URL.createObjectURL(blob);
      setFileData(objectUrl);
    } catch (error) {
      console.error("Error fetching file:", error);
    }
  };

  // Helper to get the full key if it's nested in folders
  const getFullKey = (doc) => {
    // Extract key from document URL or structure
    if (doc.url) {
      const urlParts = doc.url.split(
        `https://${process.env.NEXT_PUBLIC_AWS_BUCKET_NAME}.s3.${process.env.NEXT_PUBLIC_AWS_REGION}.amazonaws.com/`
      );
      if (urlParts.length > 1) {
        return urlParts[1];
      }
    }

    return doc.name;
  };

  // Helper to convert S3 stream to ArrayBuffer
  const streamToArrayBuffer = async (stream) => {
    const chunks = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }

    // Concatenate chunks
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const result = new Uint8Array(totalLength);
    let offset = 0;

    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.length;
    }

    return result.buffer;
  };

  // Helper to convert S3 stream to Blob
  const streamToBlob = async (
    stream,
    mimeType = "application/octet-stream"
  ) => {
    const chunks = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }

    return new Blob(chunks, { type: mimeType });
  };

  // Get MIME type from file extension
  const getMimeType = (fileType) => {
    const type = fileType ? fileType.toLowerCase() : "";

    switch (type) {
      case "pdf":
        return "application/pdf";
      case "docx":
        return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      case "xlsx":
        return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
      case "pptx":
        return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
      case "jpg":
      case "jpeg":
        return "image/jpeg";
      case "png":
        return "image/png";
      default:
        return "application/octet-stream";
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[90vh] bg-gray-100 rounded">
        <Loader className="h-8 w-8 text-primary animate-spin mb-4" />
        <p>Loading file...</p>
      </div>
    );
  }

  if (!document) return null;

  const type = document.type ? document.type.toLowerCase() : "";

  // Handle images
  if (["jpg", "jpeg", "png"].includes(type) && fileData) {
    return (
      <div className="flex justify-center p-4 bg-gray-100 rounded" onContextMenu={(e) => e.preventDefault()}>
        <div className="relative w-full h-[80vh] flex justify-center items-center select-none pointer-events-none">
          <img
            src={fileData}
            alt={document.name}
            className="max-h-full max-w-full object-contain"
            style={{
              pointerEvents: "none",
              userSelect: "none",
            }}
            onContextMenu={(e) => e.preventDefault()}
            draggable={false}
          />
        </div>
      </div>
    );
  }

  // Handle PDF
  if (type === "pdf" && fileData) {
    return (
      <div className="w-full h-[80vh] bg-gray-100 rounded overflow-hidden">
        <embed
          src={fileData + "#toolbar=0"}
          type="application/pdf"
          width="100%"
          height="100%"
          className="w-full h-full"
        ></embed>
      </div>
    );
  }

  // Handle XLSX
  if (type === "xlsx" && xlsxData && activeSheet) {
    return (
      <div
        className="w-full bg-white rounded overflow-auto"
        style={{ maxHeight: "80vh" }}
      >
        <div className="sticky top-0 px-4 py-2 bg-gray-100 border-b z-10">
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {/* Tab buttons for sheets */}
            {Object.keys(xlsxData).map((sheetName) => (
              <button
                key={sheetName}
                className={`px-3 py-1 text-sm rounded ${
                  activeSheet === sheetName
                    ? "bg-blue-100 text-blue-800"
                    : "bg-white hover:bg-gray-50"
                }`}
                onClick={() => setActiveSheet(sheetName)}
              >
                {sheetName}
              </button>
            ))}
          </div>
        </div>
        <div className="p-2 overflow-auto">
          <table className="min-w-full border-collapse border border-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                {/* Add column index header */}
                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border border-gray-200">
                  #
                </th>
                {/* Headers or first row */}
                {xlsxData[activeSheet][0]?.map((cell, idx) => (
                  <th
                    key={idx}
                    className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border border-gray-200"
                  >
                    {cell !== undefined ? cell.toString() : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {/* Rows (skip header row) */}
              {xlsxData[activeSheet].slice(1).map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className={rowIdx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  {/* Row index */}
                  <td className="px-2 py-2 whitespace-nowrap text-sm text-gray-500 font-medium border border-gray-200">
                    {rowIdx + 1}
                  </td>
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className="px-3 py-2 text-sm text-gray-500 border border-gray-200"
                    >
                      {cell !== undefined ? cell.toString() : ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Handle PPTX/DOCX using object tag
  if ((type === "pptx" || type === "docx") && fileData) {
    return (
      <div className="w-full h-[80vh] bg-gray-100 rounded overflow-hidden">
        <iframe
          src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(document.url)}`}
          width="100%"
          height="100%"
          frameBorder="0"
          className="w-full h-full"
        >
          This browser does not support Office Web Viewer
        </iframe>
      </div>
    );
  }

  // Fallback message for unsupported file types or loading errors
  return (
    <div className="flex flex-col items-center justify-center h-[80vh] bg-gray-100 rounded p-4">
      <div className="text-5xl mb-4">{getFileIcon(type)}</div>
      <h3 className="text-xl font-semibold mb-2">{document.name}</h3>
      <p className="text-gray-500">This file type cannot be previewed.</p>
    </div>
  );
};

export default FileViewer;
