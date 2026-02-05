"use client";

import { useCallback, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  UserPlus,
  Mail,
  Search,
  UserCircle,
  Users,
  ChevronDown,
  ChevronUp,
  Clock,
  Shield,
  LogIn,
  LogOut,
  Eye,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import apiFactory from "@/factories/apiFactory";
import API_ENDPOINTS from "@/lib/apiEndpoints";
import { extractErrorMessage, formatDate } from "@/lib/utils";
import { CurrentUserType } from "@/app/user/types";
import { fetchAllLogs } from "../utils";

export const getActionIcon = (action: string) => {
  switch (action) {
    case "Logged In":
      return <LogIn className="h-4 w-4 text-green-500" />;
    case "Logged Out":
      return <LogOut className="h-4 w-4 text-slate-500" />;
    case "Updated":
      return <UserCircle className="h-4 w-4 text-blue-500" />;
    case "Viewed":
      return <Eye className="h-4 w-4 text-blue-500" />;
    case "Downloaded":
      return <LogOut className="h-4 w-4 text-green-500" />;
    case "Created":
    case "Re-Invited":
      return <Mail className="h-4 w-4 text-blue-500" />;
    default:
      return <Clock className="h-4 w-4 text-slate-500" />;
  }
};

export default function UsersPage() {
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<CurrentUserType | null>(
    null
  );
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  const [searchTerm, setSearchTerm] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [userDetailsDialogOpen, setUserDetailsDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [users, setUsers] = useState([]);
  const [activity, setActivity] = useState<Record<string, any[]>>({});

  useEffect(() => {
    async function fetchUsers() {
      try {
        setIsLoading(true);
        const response: any = await apiFactory(API_ENDPOINTS.USERS.BASE, {
          method: "GET",
          params: { page: currentPage },
        });

        if (response.data) {
          setUsers(response.data);
          setTotalPages(response.meta.totalPages);
        } else {
          toast.error("Could not fetch users");
        }
      } catch (err) {
        console.error("Error fetching inventory:", err);
        toast.error("Error loading users data");
      } finally {
        setIsLoading(false);
      }
    }

    fetchUsers();
  }, [currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  /**
   * Handles inviting a new user to the app.
   *
   */
  const handleInviteNewUser = async () => {
    setIsLoading(true);
    if (!newUserEmail) {
      toast.error("Please enter a valid email address.");
      return;
    }
    try {
      const data = await apiFactory<{ message: string }>(
        API_ENDPOINTS.AUTH.SIGNUP,
        {
          method: "POST",
          body: { email: newUserEmail },
        }
      );
      setNewUserEmail("");
      toast.success("User invited successfully.");
    } catch (error: any) {
      const errorMessage = extractErrorMessage(
        "Failed to invite user: ",
        error
      );
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
      setInviteDialogOpen(false);
    }
  };

  /**
   * Handles inviting an existing user to the app.
   *
   * @param email The email address of the user to invite.
   */
  const handleInviteExistingUser = async (email: string, id: string) => {
    setLoadingUserId(id);
    try {
      const data = await apiFactory<{ message: string }>(
        API_ENDPOINTS.AUTH.INVITE,
        {
          method: "POST",
          body: { email: email },
        }
      );
      toast.success(`An invitation has been resent to ${email}`);
    } catch (error: any) {
      const errorMessage = extractErrorMessage(
        "Failed to invite user: ",
        error
      );
      toast.error(errorMessage);
    } finally {
      setLoadingUserId(null);
    }
  };

  /**
   * Updates the status of a user to either active or inactive.
   *
   * @param active Whether the user should be marked as active or inactive.
   * @param id The id of the user to update.
   */
  const updateUserStatus = async (active: boolean, id: string) => {
    setIsLoading(true);
    try {
      const data = await apiFactory<{ message: string }>(
        API_ENDPOINTS.USERS.UPDATE_PROFILE + id,
        {
          method: "PATCH",
          body: { is_active: active },
        }
      );
      setUsers((prevUsers: any) =>
        prevUsers.map((user: any) =>
          user._id === id ? { ...user, is_active: active } : user
        )
      );
      toast.success(`Marked user as ${active ? "active" : "inactive"}`);
    } catch (error: any) {
      const errorMessage = extractErrorMessage(
        "Failed to update user: ",
        error
      );
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Toggles the expansion of a user row in the users table.
   * @param userId The id of the user row to toggle.
   */
  const toggleRowExpansion = async (userId: string) => {
    if (!expandedRows[userId] && !activity[userId]) {
      const logs = await fetchAllLogs("USER", userId);

      setActivity((prev) => ({
        ...prev,
        [userId]: logs,
      }));
    }
    setExpandedRows({
      ...expandedRows,
      [userId]: !expandedRows[userId],
    });
  };

  const filteredUsers = (users as CurrentUserType[])?.filter((user) => {
    const matchesSearch = user.email
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    if (activeTab === "all") return matchesSearch;
    if (activeTab === "active") return matchesSearch && user.is_active;
    if (activeTab === "inactive") return matchesSearch && !user.is_active;

    return matchesSearch;
  });

  /**
   * Opens the user details dialog with the given user's information.
   * @param user The user whose details should be displayed in the dialog.
   */
  const openUserDetails = (user: CurrentUserType) => {
    setSelectedUser(user);
    setUserDetailsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* user invitation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
          User Management
        </h1>
        <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-[#127285] hover:bg-teal-700 transition-colors">
              <UserPlus className="h-4 w-4" />
              Invite User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite a new user</DialogTitle>
              <DialogDescription>
                Send an invitation email to a new user to join your
                organization.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  placeholder="user@example.com"
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setInviteDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                onClick={handleInviteNewUser}
                disabled={!newUserEmail || isLoading}
                className="bg-[#127285] hover:bg-teal-700"
              >
                {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Send Invitation
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-0 shadow-md rounded-xl overflow-hidden">
        <CardHeader className="pb-1 border-b">
          <CardTitle className="text-black flex items-center gap-2">
            <Users className="h-5 w-5" />
            User List
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>

            {/* Status Filter Tabs */}
            <Tabs
              defaultValue="all"
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full md:w-auto"
            >
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="inactive">Inactive</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredUsers && filteredUsers?.length > 0 &&
              (filteredUsers as CurrentUserType[]).map((user) => (
                <Card
                  key={user._id}
                  className="overflow-hidden shadow-sm hover:shadow transition-shadow"
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-medium">
                          {user.first_name} {user.last_name}
                        </h3>
                        <p className="text-sm text-slate-500">{user.email}</p>
                      </div>
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          user.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-3">
                      {user.last_login
                        ? formatDate(String(user.last_login))
                        : "N/A"}
                    </p>

                    {/* Activity Log Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-center gap-2 mb-3"
                      onClick={() => openUserDetails(user)}
                    >
                      <Clock className="h-4 w-4" />
                      View Activity
                    </Button>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1"
                        onClick={() => {
                          handleInviteExistingUser(user.email, user._id);
                        }}
                      >
                        <Mail className="h-4 w-4" />
                        <span>Send Invite</span>
                      </Button>
                      <div className="flex items-center space-x-2">
                        <Label
                          htmlFor={`user-status-mobile-${user._id}`}
                          className="text-xs"
                        >
                          {user.is_active ? "Active" : "Inactive"}
                        </Label>
                        <Switch
                          id={`user-status-mobile-${user._id}`}
                          checked={user.is_active}
                          onCheckedChange={() => {
                            updateUserStatus(!user.is_active, user._id);
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

            {filteredUsers.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                <UserCircle className="h-16 w-16 mx-auto mb-4 text-slate-300" />
                <p>No users found!</p>
              </div>
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8"></TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-8 text-slate-500"
                      >
                        <UserCircle className="h-16 w-16 mx-auto mb-4 text-slate-300" />
                        <p>No users found!</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    (filteredUsers as CurrentUserType[]).map((user) => (
                      <>
                        <TableRow
                          key={user._id}
                          className={
                            (expandedRows as Record<string, boolean>)[user._id]
                              ? "bg-muted/40"
                              : ""
                          }
                        >
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => toggleRowExpansion(user._id)}
                            >
                              {(expandedRows as Record<string, boolean>)[
                                user._id
                              ] ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </Button>
                          </TableCell>
                          {/* first name and last Name */}
                          <TableCell className="font-medium">
                            <span
                              className="cursor-pointer hover:underline"
                              onClick={() => openUserDetails(user)}
                            >
                              {user.first_name} {user.last_name}
                            </span>
                          </TableCell>
                          {/* Email */}
                          <TableCell>{user.email}</TableCell>
                          {/* user active status */}
                          <TableCell>
                            <span
                              className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                                user.is_active
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {user.is_active ? "Active" : "Inactive"}
                            </span>
                          </TableCell>
                          {/* last Login */}
                          <TableCell>
                            {user?.last_login
                              ? formatDate(String(user.last_login))
                              : "N/A"}
                          </TableCell>
                          {/* actions cell */}
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 gap-1 text-[#127285] hover:text-teal-700 hover:bg-teal-50"
                                      onClick={() => {
                                        handleInviteExistingUser(
                                          user.email,
                                          user._id
                                        );
                                      }}
                                      disabled={loadingUserId === user._id}
                                    >
                                      {loadingUserId === user._id ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Mail className="h-4 w-4" />
                                      )}
                                      <span className="sr-only md:not-sr-only md:inline-block">
                                        Send Invite
                                      </span>
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Resend invitation email</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                              <div className="flex items-center space-x-2">
                                <Switch
                                  id={`user-status-${user._id}`}
                                  checked={user.is_active}
                                  onCheckedChange={() => {
                                    updateUserStatus(!user.is_active, user._id);
                                  }}
                                />
                                <Label
                                  htmlFor={`user-status-${user._id}`}
                                  className="sr-only"
                                >
                                  Toggle user status
                                </Label>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>

                        {/* Expanded row with activity logs */}
                        {(expandedRows as Record<string, boolean>)[
                          user._id
                        ] && (
                          <TableRow>
                            <TableCell colSpan={6} className="p-0">
                              <div className="bg-muted/30 p-4">
                                <h4 className="font-semibold mb-2 flex items-center gap-2">
                                  <Clock className="h-4 w-4" />
                                  Recent Activity
                                </h4>
                                <div className="rounded border bg-card">
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Timestamp</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {activity[user._id] && activity[user._id].length > 0 &&
                                        activity[user._id].slice(0, 3).map((log: any) => (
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
                                      {!activity[user._id] && (
                                        <TableRow>
                                          <TableCell
                                            colSpan={3}
                                            className="text-center py-4 text-muted-foreground"
                                          >
                                            No activity records found
                                          </TableCell>
                                        </TableRow>
                                      )}
                                    </TableBody>
                                  </Table>
                                  {activity[user._id] && activity[user._id].length > 3 && (
                                    <div className="flex justify-center p-2 border-t">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => openUserDetails(user)}
                                        className="text-xs"
                                      >
                                        View All Activity
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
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
      </Card>

      {/* User Details Dialog */}
      <Dialog
        open={userDetailsDialogOpen}
        onOpenChange={setUserDetailsDialogOpen}
      >
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          {selectedUser && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <UserCircle className="h-5 w-5 text-[#127285]" />
                  {selectedUser.first_name}
                </DialogTitle>
                <DialogDescription>
                  User details and activity history
                </DialogDescription>
              </DialogHeader>

              <Tabs defaultValue="details" className="mt-2">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="activity">Activity Log</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="space-y-4 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">
                        Email
                      </p>
                      <p>{selectedUser.email}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">
                        Role
                      </p>
                      <p className="capitalize">{selectedUser.role}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">
                        Status
                      </p>
                      <p>
                        <span
                          className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                            selectedUser.is_active
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {selectedUser.is_active ? "Active" : "Inactive"}
                        </span>
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">
                        Last Active
                      </p>
                      <p>
                        {selectedUser.last_login
                          ? formatDate(String(selectedUser.last_login))
                          : "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-6">
                    <Button
                      variant="outline"
                      className="gap-2"
                      onClick={() => {
                        handleInviteExistingUser(
                          selectedUser.email,
                          selectedUser._id
                        );
                      }}
                      disabled={loadingUserId === selectedUser._id}
                    >
                      {loadingUserId === selectedUser._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Mail className="h-4 w-4" />
                      )}
                      Resend Invitation
                    </Button>
                    <Button
                      variant={"default"}
                      className="gap-2"
                      onClick={() => {
                        updateUserStatus(
                          !selectedUser.is_active,
                          selectedUser._id
                        );
                      }}
                    >
                      <Shield className="h-4 w-4" />
                      {selectedUser.is_active
                        ? "Deactivate User"
                        : "Activate User"}
                    </Button>
                  </div>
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
                        {activity[selectedUser._id] && activity[selectedUser._id].length > 0 && activity[selectedUser._id].map((log) => (
                          <TableRow key={log.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {getActionIcon(log.action)}
                                <span className="capitalize">
                                  {log.action.replace("_", " ")}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>{formatDate(log.createdAt)}</TableCell>
                          </TableRow>
                        ))}
                        {!activity[selectedUser._id] && (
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
    </div>
  );
}
