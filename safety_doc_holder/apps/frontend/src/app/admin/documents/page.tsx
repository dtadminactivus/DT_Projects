"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { FileSpreadsheet, FileText, FileUp, Image, Search } from "lucide-react";
import { toast } from "sonner";
import {
  fetchAllUsers,
  formatDate,
  formatFileSize,
  getDocumentsFromS3,
  getPresignedUrl,
} from "@/lib/utils";
import apiFactory from "@/factories/apiFactory";
import { CurrentUserType } from "@/app/user/types";
import { MultiSelectUsers } from "@/components/MultiSelectUser";
import API_ENDPOINTS from "@/lib/apiEndpoints";
import { DocumentFileType } from "./types";
import DocumentsTable from "@/components/DocumentsTable";
import { fetchAllLogs } from "../utils";
import { getActionIcon } from "../users/page";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [accessLevel, setAccessLevel] = useState("VIEW");
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [users, setUsers] = useState<CurrentUserType[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [userPermissions, setUserPermissions] = useState<
    Record<string, { view: boolean; download: boolean }>
  >({});
  const [searchTerm, setSearchTerm] = useState("");
  const [editDocument, setEditDocument] = useState<DocumentFileType | null>(
    null
  );
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [activity, setActivity] = useState<Record<string, any[]>>({});

  const resetStates = () => {
    setAccessLevel("VIEW");
    setSelectedUsers([]);
    setUserPermissions({});
    setEditDocument(null);
  };

  useEffect(() => {
    if (accessLevel === "CUSTOM" && users.length === 0) {
      const loadUsers = async () => {
        setIsLoadingUsers(true);
        try {
          const usersData = await fetchAllUsers();
          setUsers(usersData);
        } catch (error) {
          setIsLoadingUsers(false);
          toast.error("Failed to load users");
          console.error(error);
        } finally {
          setIsLoadingUsers(false);
        }
      };
      loadUsers();
    }
  }, [accessLevel]);

  const fetchDocuments = async () => {
    try {
      const docs = await getDocumentsFromS3();
      setDocuments(docs as any);
    } catch (error) {
      toast.error("Failed to fetch documents");
      console.error(error);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const allowedFileTypes = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "image/jpeg",
    "image/png",
  ];

  const fileTypeMap = {
    "application/pdf": "PDF",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      "DOCX",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation":
      "PPTX",
    "image/jpeg": "JPEG",
    "image/png": "PNG",
  };

  const checkFileExists = (fileName: string): boolean => {
    // Check if any document in the existing documents state has the same name
    if (documents && Array.isArray(documents)) {
      return documents.some((doc: any) => doc.name === fileName);
    }

    return false;
  };

  /**
   * Handles the document upload process by capturing the file from the input element,
   * generating a presigned URL, and uploading the file to the server.
   *
   * @param {Event} e - The event triggered by the form submission, which is prevented
   *                    to allow custom handling.
   */
  const handleUploadDocument = async (e: any) => {
    e.preventDefault();
    const fileInput = document.getElementById(
      "file-upload"
    ) as HTMLInputElement;

    if (!fileInput || !fileInput.files || fileInput.files.length === 0) return;

    const file = fileInput.files[0];
    if (!allowedFileTypes.includes(file.type)) {
      toast.error(
        "Invalid file type! Allowed formats: DOCX, XLSX, PDF, PPTX, JPEG & PNG."
      );
      return;
    }

    // Check if a file with the same name already exists
    if (checkFileExists(file.name)) {
      toast.error(
        "A file with this name already exists. Please rename your file and try again."
      );
      return;
    }

    const { url, fields } = await getPresignedUrl(file);

    if (!url) {
      toast.error("Failed to generate presigned URL: " + fields);
      return;
    }

    const formData = new FormData();
    Object.entries(fields).forEach(([key, value]) => {
      formData.append(key, value as string);
    });
    formData.append("file", file);

    const uploadResponse = await fetch(url, {
      method: "POST",
      body: formData,
    });

    if (uploadResponse.ok) {
      const fileUrl = `${url}${fields.key}`;

      const permissionData = Object.entries(userPermissions).map(
        ([userId, permissions]) => ({
          user: userId,
          canView: permissions.view || false,
          canDownload: permissions.download || false,
        })
      );

      const documentData = {
        name: file.name,
        type: fileTypeMap[file.type] || file.type,
        size: file.size,
        url: fileUrl,
        accessLevel,
        permissions: permissionData,
      };

      const response: any = await apiFactory(
        `${API_ENDPOINTS.DOCUMENTS.BASE}`,
        {
          method: "POST",
          body: documentData,
        }
      );
      if (response?._id) {
        toast.success("Document uploaded successfully & Meta Data Saved.");
      } else {
        toast.error(
          "Document uploaded successfully but Failed to save document data."
        );
      }
      setAccessLevel("VIEW");
      setSelectedUsers([]);
      setUserPermissions({});
      setUploadDialogOpen(false);
      fetchDocuments();
    } else {
      toast.error("Failed to upload document.");
    }
  };

  // Initialize permissions when opening the dialog
  const openPermissionsDialog = async (document: string) => {
    const response: any = await apiFactory(
      `${API_ENDPOINTS.DOCUMENTS.BASE}/${document}`,
      {
        method: "GET",
      }
    );
    if (!activity[response._id]) {
      const logs = await fetchAllLogs("DOCUMENT", undefined, response._id);

      setActivity((prev) => ({
        ...prev,
        [response._id]: logs,
      }));
    }
    setEditDocument(response);
    setAccessLevel(response.accessLevel);
    if (response.accessLevel === "CUSTOM" && response.permissions?.length > 0) {
      const userIds = response.permissions.map((p: any) =>
        typeof p.user === "object" ? p.user._id : p.user
      );
      setSelectedUsers(userIds);

      // Create permissions object mapping
      const permissionsMap = {};
      response.permissions.forEach((p: any) => {
        const userId = typeof p.user === "object" ? p.user._id : p.user;
        permissionsMap[userId] = {
          view: p.canView || false,
          download: p.canDownload || false,
        };
      });
      setUserPermissions(permissionsMap);
    } else {
      // Reset selections if not CUSTOM
      setSelectedUsers([]);
      setUserPermissions({});
    }
    setPermissionsDialogOpen(true);
  };

  const handleUpdatePermissions = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Start loading state
      setIsUpdating(true);

      // Prepare update data based on selected access level
      const updateData: {
        accessLevel: string;
        permissions?: Array<{
          user: string;
          canView: boolean;
          canDownload: boolean;
        }>;
      } = {
        accessLevel: accessLevel,
      };

      // Only include permissions if access level is CUSTOM
      if (accessLevel === "CUSTOM") {
        updateData.permissions = selectedUsers.map((userId) => ({
          user: userId,
          canView: userPermissions[userId]?.view || false,
          canDownload: userPermissions[userId]?.download || false,
        }));
      }

      // Make API call to update document permissions
      const response: any = await apiFactory(
        `${API_ENDPOINTS.DOCUMENTS.BASE}/${editDocument?._id}`,
        {
          method: "PATCH",
          body: updateData,
        }
      );

      if (response?._id) {
        toast.success("Document permissions updated successfully");
        setPermissionsDialogOpen(false);
      } else {
        toast.error("Failed to update document permissions");
      }
    } catch (error) {
      console.error("Error updating document permissions:", error);
      toast.error(
        error instanceof Error
          ? `Error: ${error.message}`
          : "An unexpected error occurred"
      );
    } finally {
      // End loading state
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col  sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
          Document Management
        </h1>
        {/* Upload dialog */}
        <Button
          onClick={() => {
            resetStates();
            setUploadDialogOpen(true);
          }}
          className="gap-2 bg-[#127285] hover:bg-teal-700 transition-colors"
        >
          <FileUp className="h-4 w-4" />
          Upload Document
        </Button>
        <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload New Document</DialogTitle>
              <DialogDescription>
                Upload a new safety document to the system.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUploadDocument}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="file-upload">File</Label>
                  <Input
                    id="file-upload"
                    type="file"
                    required
                    accept=".pdf, .doc, .docx, .xls, .xlsx, .ppt, .pptx, .jpg, .jpeg, .png"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="access-level">Access Level</Label>
                  <Select
                    defaultValue="VIEW"
                    onValueChange={(value) => setAccessLevel(value)}
                  >
                    <SelectTrigger id="access-level">
                      <SelectValue placeholder="Select access level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="VIEW">
                        All Users can only view
                      </SelectItem>
                      <SelectItem value="DOWNLOAD">
                        All Users can view and download
                      </SelectItem>
                      <SelectItem value="CUSTOM">Custom Permissions</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {accessLevel === "CUSTOM" && (
                  <>
                    <div className="grid gap-2">
                      <Label>Assign Users</Label>
                      <MultiSelectUsers
                        users={users}
                        selectedUsers={selectedUsers}
                        onSelect={setSelectedUsers}
                        placeholder="Select users to assign permissions..."
                      />
                    </div>

                    {selectedUsers.length > 0 && (
                      <div className="grid gap-2 mt-2">
                        <Label>User Permissions</Label>
                        <div className=" overflow-hidden w-full">
                          <div className="relative">
                            {/* Fixed Header */}
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead className="bg-white text-left w-1/2">
                                    User
                                  </TableHead>
                                  <TableHead className="bg-white text-right w-1/4">
                                    View
                                  </TableHead>
                                  <TableHead className="bg-white text-right w-1/4">
                                    Download
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                            </Table>

                            {/* Scrollable Body */}
                            <div className="max-h-36 overflow-y-auto w-full">
                              <Table>
                                <TableBody>
                                  {selectedUsers.map((userId) => {
                                    const user = users.find(
                                      (u) => u._id.toString() === userId
                                    );
                                    return user ? (
                                      <TableRow key={userId}>
                                        <TableCell className="font-medium w-1/2">
                                          <div>
                                            <div>{user.first_name}</div>
                                            <div className="text-sm text-muted-foreground">
                                              {user.email}
                                            </div>
                                          </div>
                                        </TableCell>
                                        <TableCell className="text-right w-1/4">
                                          <div className="flex justify-end">
                                            <input
                                              type="checkbox"
                                              checked={
                                                userPermissions[userId]?.view ||
                                                false
                                              }
                                              onChange={(e) =>
                                                setUserPermissions({
                                                  ...userPermissions,
                                                  [userId]: {
                                                    ...userPermissions[userId],
                                                    view: e.target.checked,
                                                  },
                                                })
                                              }
                                              className="h-4 w-4"
                                            />
                                          </div>
                                        </TableCell>
                                        <TableCell className="text-right w-1/4">
                                          <div className="flex justify-end">
                                            <input
                                              type="checkbox"
                                              checked={
                                                userPermissions[userId]
                                                  ?.download || false
                                              }
                                              onChange={(e) =>
                                                setUserPermissions({
                                                  ...userPermissions,
                                                  [userId]: {
                                                    ...userPermissions[userId],
                                                    download: e.target.checked,
                                                  },
                                                })
                                              }
                                              className="h-4 w-4"
                                            />
                                          </div>
                                        </TableCell>
                                      </TableRow>
                                    ) : null;
                                  })}
                                </TableBody>
                              </Table>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setAccessLevel("VIEW");
                    setSelectedUsers([]);
                    setUserPermissions({});
                    setUploadDialogOpen(false);
                  }}
                  type="button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-[#127285] hover:bg-teal-700"
                  disabled={isLoadingUsers}
                >
                  Upload
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-0 shadow-md rounded-xl overflow-hidden">
        <CardHeader className="pb-1 border-b">
          <CardTitle>Documents</CardTitle>
          <CardDescription>
            Manage your safety documents and monitor access
          </CardDescription>
        </CardHeader>
        <CardContent className="px-4 md:px-6">
          <div className="mb-4 flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
          <DocumentsTable
            documents={documents}
            openPermissionsDialog={openPermissionsDialog}
          />
          {/* edit dialog */}
          <Dialog
            open={permissionsDialogOpen}
            onOpenChange={setPermissionsDialogOpen}
          >
            <DialogContent>
              {editDocument && (
                <>
                  <DialogHeader>
                    <DialogTitle>
                      Edit Document Permissions/View Activity
                    </DialogTitle>
                  </DialogHeader>
                  <Tabs defaultValue="details" className="mt-2">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="details">
                        Update Permission
                      </TabsTrigger>
                      <TabsTrigger value="activity">Activity Log</TabsTrigger>
                    </TabsList>
                    <TabsContent value="details" className="space-y-4 mt-4">
                      <form onSubmit={handleUpdatePermissions}>
                        <div className="grid gap-4 py-4">
                          {/* Document Information */}
                          <div className="grid gap-2">
                            <div className="flex items-center gap-3 p-3 border rounded-md bg-slate-50">
                              <div className="p-2 rounded-md bg-slate-200">
                                {editDocument.type === "PDF" && (
                                  <FileText className="h-6 w-6 text-slate-700" />
                                )}
                                {(editDocument.type === "DOC" ||
                                  editDocument.type === "DOCX") && (
                                  <FileText className="h-6 w-6 text-blue-700" />
                                )}
                                {(editDocument.type === "XLS" ||
                                  editDocument.type === "XLSX") && (
                                  <FileSpreadsheet className="h-6 w-6 text-green-700" />
                                )}
                                {(editDocument.type === "PPT" ||
                                  editDocument.type === "PPTX") && (
                                  <FileText className="h-6 w-6 text-orange-700" />
                                )}
                                {(editDocument.type === "JPG" ||
                                  editDocument.type === "JPEG" ||
                                  editDocument.type === "PNG") && (
                                  <Image className="h-6 w-6 text-purple-700" />
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium">
                                  {editDocument.name}
                                </div>
                                <div className="text-sm text-muted-foreground flex items-center gap-2">
                                  <span>
                                    {formatFileSize(editDocument.size)}
                                  </span>
                                  <span className="inline-block w-1 h-1 rounded-full bg-slate-300"></span>
                                  <span>
                                    Uploaded{" "}
                                    {formatDate(editDocument.createdAt)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Access Level */}
                          <div className="grid gap-2">
                            <Label htmlFor="access-level">Access Level</Label>
                            <Select
                              defaultValue={editDocument.accessLevel}
                              onValueChange={(value) => setAccessLevel(value)}
                            >
                              <SelectTrigger id="access-level">
                                <SelectValue placeholder="Select access level" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="VIEW">
                                  All Users can only view
                                </SelectItem>
                                <SelectItem value="DOWNLOAD">
                                  All Users can view and download
                                </SelectItem>
                                <SelectItem value="CUSTOM">
                                  Custom Permissions
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Custom Permissions */}
                          {accessLevel === "CUSTOM" && (
                            <>
                              <div className="grid gap-2">
                                <Label>Assign Users</Label>
                                <MultiSelectUsers
                                  users={users}
                                  selectedUsers={selectedUsers}
                                  onSelect={setSelectedUsers}
                                  placeholder="Select users to assign permissions..."
                                />
                              </div>

                              {selectedUsers.length > 0 && (
                                <div className="grid gap-2 mt-2">
                                  <Label>User Permissions</Label>
                                  <div className="overflow-hidden w-full">
                                    <div className="relative">
                                      {/* Fixed Header */}
                                      <Table>
                                        <TableHeader>
                                          <TableRow>
                                            <TableHead className="bg-white text-left w-1/2">
                                              User
                                            </TableHead>
                                            <TableHead className="bg-white text-right w-1/4">
                                              View
                                            </TableHead>
                                            <TableHead className="bg-white text-right w-1/4">
                                              Download
                                            </TableHead>
                                          </TableRow>
                                        </TableHeader>
                                      </Table>

                                      {/* Scrollable Body */}
                                      <div className="max-h-36 overflow-y-auto w-full">
                                        <Table>
                                          <TableBody>
                                            {selectedUsers.map((userId) => {
                                              const user = users.find(
                                                (u) =>
                                                  u._id.toString() === userId
                                              );
                                              return user ? (
                                                <TableRow key={userId}>
                                                  <TableCell className="font-medium w-1/2">
                                                    <div>
                                                      <div>
                                                        {user.first_name}
                                                      </div>
                                                      <div className="text-sm text-muted-foreground">
                                                        {user.email}
                                                      </div>
                                                    </div>
                                                  </TableCell>
                                                  <TableCell className="text-right w-1/4">
                                                    <div className="flex justify-end">
                                                      <input
                                                        type="checkbox"
                                                        checked={
                                                          userPermissions[
                                                            userId
                                                          ]?.view || false
                                                        }
                                                        onChange={(e) =>
                                                          setUserPermissions({
                                                            ...userPermissions,
                                                            [userId]: {
                                                              ...userPermissions[
                                                                userId
                                                              ],
                                                              view: e.target
                                                                .checked,
                                                            },
                                                          })
                                                        }
                                                        className="h-4 w-4"
                                                      />
                                                    </div>
                                                  </TableCell>
                                                  <TableCell className="text-right w-1/4">
                                                    <div className="flex justify-end">
                                                      <input
                                                        type="checkbox"
                                                        checked={
                                                          userPermissions[
                                                            userId
                                                          ]?.download || false
                                                        }
                                                        onChange={(e) =>
                                                          setUserPermissions({
                                                            ...userPermissions,
                                                            [userId]: {
                                                              ...userPermissions[
                                                                userId
                                                              ],
                                                              download:
                                                                e.target
                                                                  .checked,
                                                            },
                                                          })
                                                        }
                                                        className="h-4 w-4"
                                                      />
                                                    </div>
                                                  </TableCell>
                                                </TableRow>
                                              ) : null;
                                            })}
                                          </TableBody>
                                        </Table>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setPermissionsDialogOpen(false);
                            }}
                            type="button"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            className="bg-[#127285] hover:bg-teal-700"
                            disabled={isLoadingUsers || isUpdating}
                          >
                            {isUpdating ? "Saving..." : "Save Changes"}
                          </Button>
                        </DialogFooter>
                      </form>
                    </TabsContent>

                    <TabsContent value="activity" className="mt-4">
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Action</TableHead>
                              <TableHead>Timestamp</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {activity[editDocument._id] &&
                              activity[editDocument._id].length > 0 &&
                              activity[editDocument._id].map((log) => (
                                <TableRow key={log.id}>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      {getActionIcon(log.action)}
                                      <span className="capitalize">
                                        {log.action.replace("_", " ")}
                                      </span>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    {formatDate(log.createdAt)}
                                  </TableCell>
                                </TableRow>
                              ))}
                            {!activity[editDocument._id] && (
                              <TableRow>
                                <TableCell
                                  colSpan={3}
                                  className="text-center py-6 text-muted-foreground"
                                >
                                  No activity records found for this user
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </TabsContent>
                  </Tabs>
                </>
              )}
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
