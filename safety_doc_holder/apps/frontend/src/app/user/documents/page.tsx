"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, FileText, Eye, Download, FileLock2, Calendar, HardDrive, Info, X } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { DocumentFileType } from "@/app/admin/documents/types"
import { getFileIcon } from "@/components/FileViewer"
import { ACTIVITY_STATUS, formatDate, postLog } from "@/lib/utils"
import apiFactory from "@/factories/apiFactory"
import API_ENDPOINTS from "@/lib/apiEndpoints"
import { toast } from "sonner"
import { usePagination } from "@/hooks/usePagination"
import FileViewer from "@/components/FileViewer"
import { S3Client } from "@aws-sdk/client-s3"


export default function UserDocumentsPage() {

  const fetchDocuments = useCallback(
    async (_: {}, page: number = 1, pageSize: number = 10) => {
      try {
        const response: any = await apiFactory(
          `${API_ENDPOINTS.DOCUMENTS.BASE}?page=${page}&limit=${pageSize}`,
          { method: "GET" }
        );
        return response;
      } catch (err) {
        toast.error(`Failed to fetch Docs: ${err}`);
        return { data: [], meta: { totalPages: 0, currentPage: 1 } };
      }
    },
    []
  );

  const {
    data: documents = [],
    loading,
    pageCount,
    currentPage,
    goToPage,
    meta,
    refetch,
  } = usePagination({
    fetchFn: fetchDocuments,
    pageSize: 10,
  });

  const [s3, setS3] = useState(null)
  const [selectedDocument, setSelectedDocument] = useState(null)
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const initS3 = () => {
      const client = new S3Client({
        region: process.env.NEXT_PUBLIC_AWS_REGION || "",
        credentials: {
          accessKeyId: process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID || "",
          secretAccessKey: process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY || "",
        },
      })
      setS3(client as any)
    }

    initS3()
  }, [])

  
  const filteredDocuments = (documents as DocumentFileType[])?.filter((doc) =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  )
  
  const handleViewDocument = async (doc: DocumentFileType) => {
    setSelectedDocument(doc)
    await postLog({ action: ACTIVITY_STATUS.VIEWED, docId: doc._id })
    setIsViewerOpen(true)
  }
  
  const handleCloseViewer = () => {
    setIsViewerOpen(false)
    setSelectedDocument(null)
  }
  
  const handleDownloadDocument = async (doc: DocumentFileType) => {
    try {
      if (!doc || (doc.accessLevel !== "DOWNLOAD" && !doc?.permissions[0]?.canDownload)) {
        toast.error("You don't have permission to download this document");
        return;
      }
      
      const downloadPromise = async () => {
        // Fetch the file from the S3 URL
        const response = await fetch(doc.url);
        
        if (!response.ok) {
          throw new Error(`Failed to download: ${response.statusText}`);
        }
        
        // Convert response to blob
        const blob = await response.blob();
        
        // Create object URL for the blob
        const url = window.URL.createObjectURL(blob);
        
        // Create temporary link element to trigger download
        const link = document.createElement('a');
        link.href = url;
        link.download = doc.name;
        
        // Append to body, click to trigger download, then clean up
        document.body.appendChild(link);
        link.click();
        
        // Clean up
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        return doc;
      };
      
      toast.promise(downloadPromise, {
        loading: `Downloading ${doc.name}...`,
        success: (data) => `${data.name} downloaded successfully`,
        error: (err) => `Failed to download: ${err.message}`
      });

      await postLog({ action: ACTIVITY_STATUS.DOWNLOADED, docId: doc._id })
      
    } catch (error) {
      console.error("Download error:", error);
      toast.error(`Failed to download: ${error.message}`);
    }
  }

  return (
    <div className="p-4 pt-3 md:pt-4 md:p-6 max-w-7xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-teal-700 to-[#127285] rounded-xl shadow-lg p-6 text-white transition-all duration-300 hover:shadow-xl">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">My Documents</h1>
        <p className="mt-2 text-teal-100">Access and manage your assigned documentation</p>
      </div>
      
      <div className="relative">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-400" />
        </div>
        <Input
          placeholder="Search documents by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 py-6 border-slate-200 rounded-lg shadow-sm focus:border-[#127285] focus:ring focus:ring-teal-200 focus:ring-opacity-50 transition-all w-full md:max-w-md"
        />
      </div>
      
      <Card className="border-0 shadow-lg rounded-xl overflow-hidden">
        <CardHeader className="border-b pb-2.5">
          <CardTitle className="text-black flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Assigned Documents
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 md:px-6">
          {filteredDocuments.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <FileText className="h-16 w-16 mx-auto mb-4 text-slate-300" />
              <p>No documents match your search</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredDocuments.map((doc: DocumentFileType) => (
                <Card key={doc._id} className="overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 group rounded-xl">
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-center justify-center group-hover:bg-slate-100 transition-colors">
                    <div className="h-14 w-14 transition-transform group-hover:scale-110">
                      {getFileIcon(doc.type)}
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <div className="mb-3">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <h3 className="font-medium text-lg text-slate-800 line-clamp-1">{doc.name}</h3>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{doc.name}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <div className="flex flex-col space-y-1 mt-2">
                        <div className="flex items-center text-xs text-slate-500">
                          <HardDrive className="h-3 w-3 mr-1.5" />
                          <span>{doc.type} • {doc.size}</span>
                        </div>
                        <div className="flex items-center text-xs text-slate-500">
                          <Calendar className="h-3 w-3 mr-1.5" />
                          <span>{formatDate(String(doc.createdAt))}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      {doc?.accessLevel === "VIEW" || doc?.accessLevel === "DOWNLOAD" || doc?.permissions[0]?.canView ? (
                        <Button 
                          size="sm" 
                          className="flex-1 gap-1 bg-[#127285] hover:bg-teal-700 transition-colors"
                          onClick={() => handleViewDocument(doc)}
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" className="flex-1 gap-1" disabled>
                          <FileLock2 className="h-4 w-4" />
                          No Access
                        </Button>
                      )}
                      {doc?.accessLevel === "DOWNLOAD" || doc?.permissions[0]?.canDownload ? (
                        <Button 
                          size="sm" 
                          variant="outline"
                          className="flex-1 gap-1 border-[#127285] text-[#127285] hover:bg-teal-50"
                          onClick={() => handleDownloadDocument(doc)}
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" className="flex-1 gap-1" disabled>
                          <FileLock2 className="h-4 w-4" />
                          No Download
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Document Viewer Modal */}
      {isViewerOpen && selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="text-xl font-medium text-slate-800 line-clamp-1 flex items-center gap-2">
                {getFileIcon(selectedDocument.type)}
                <span>{selectedDocument.name}</span>
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCloseViewer}
                className="hover:bg-slate-100 rounded-full"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-hidden">
              {s3 ? (
                <FileViewer document={selectedDocument} s3={s3} />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p>Loading document viewer...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}