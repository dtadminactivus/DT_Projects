"use client";

import { FileUpload } from "@/components/fileUpload";
import { useEffect } from "react";
import { redirect } from "next/navigation";
import ROUTES from "@/lib/routes";
import { useAuth } from "./login/authProvider";
import ProfileCompletionModal from "./users/ProfileCompletionModal";

export default function Home() {
  const { user } = useAuth();
  useEffect(() => {
    if (!user) {
      redirect(ROUTES.AUTH.LOGIN);
    }
  }, []);

  return (
    <div className="flex flex-col min-h-screen w-full bg-gray-50">
      <main className="flex-1 w-full">
        <div className="container mx-auto grid items-center gap-8 pb-12 py-4 px-4">
          <div className="w-full mx-auto text-center">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tighter md:text-4xl lg:text-5xl mb-2">
              Generate Invoices from{" "}
              <span className="text-[#127285]">Excel Data</span>
            </h1>
          </div>

          <div className="bg-white rounded-xl border shadow-sm max-w-3xl mx-auto w-full p-4">
            <FileUpload />
          </div>

          <div className="flex flex-col md:flex-row gap-6 max-w-3xl mx-auto w-full">
            <div className="flex-1 bg-white p-6 rounded-lg border shadow-sm">
              <div className="h-10 w-10 rounded-full bg-[#12728516] flex items-center justify-center mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#127285"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </div>
              <h3 className="font-semibold mb-2">Generate Partial Invoices</h3>
              <p className="text-sm text-gray-600">
                Create invoices for specific items or clients from your Excel data.
              </p>
            </div>
            <div className="flex-1 bg-white p-6 rounded-lg border shadow-sm">
              <div className="h-10 w-10 rounded-full bg-[#12728516] flex items-center justify-center mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#127285"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <h3 className="font-semibold mb-2">Track History</h3>
              <p className="text-sm text-gray-600">
                View and manage your invoice history with comprehensive tracking.
              </p>
            </div>
          </div>

          {user && !user.profile_complete && <ProfileCompletionModal />}
        </div>
      </main>
    </div>
  );
}
