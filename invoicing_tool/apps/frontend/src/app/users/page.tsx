"use client";

import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UsersPage from "./UsersPage";
import PersonManagement from "./PersonManagement";
import { Users, UserCircle, UserSquare } from "lucide-react";
import VendorManagement from "./VendorManagement";

const ManagementTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState("users");

  return (
    <div className="bg-gradient-to-b from-white to-gray-50 min-h-screen">
      <div className="mx-auto max-w-7xl px-1 py-8 sm:px-3 lg:px-8">
        <Tabs
          defaultValue="users"
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="grid w-full md:w-[500px] grid-cols-3 mb-6">
            <TabsTrigger value="users" className="flex gap-2 items-center">
              <Users className="h-4 w-4" />
              <span>Users</span>
            </TabsTrigger>
            <TabsTrigger value="persons" className="flex gap-2 items-center">
              <UserCircle className="h-4 w-4" />
              <span>Clients/Architects</span>
            </TabsTrigger>
            <TabsTrigger value="vendors" className="flex gap-2 items-center">
              <UserSquare className="h-4 w-4" />
              <span>Vendors</span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="users" className="mt-0">
            <UsersPage />
          </TabsContent>
          <TabsContent value="persons" className="mt-0">
            <PersonManagement />
          </TabsContent>
          <TabsContent value="vendors" className="mt-0">
            <VendorManagement />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ManagementTabs;