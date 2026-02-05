"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/app/login/authProvider";
import {
  ShieldCheck,
  FileText,
  LogOut,
  User,
  Settings,
  Bell,
  HelpCircle,
  Menu,
  X,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Image from "next/image";
import ROUTES from "@/lib/routes";
import ProfileCompletionModal from "@/app/user/ProfileCompletionModal";

export default function UserSidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    {
      name: "My Documents",
      href: ROUTES.USER.DOCUMENTS,
      icon: FileText,
    },
  ];

  const SidebarContent = () => (
    <>
      <div className="flex h-20 items-center border-b px-6 bg-gradient-to-r from-teal-700 to-[#127285]">
        <Image
          src="/logo/company_white.svg"
          alt="Company Logo"
          width={120}
          height={64}
          className="w-auto h-auto"
          priority
        />
      </div>

      <div className="flex-1 overflow-auto py-6">
        <div className="px-6 mb-6">
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 shadow-sm">
            <div className="font-medium text-slate-800">
              {user?.first_name} {user?.last_name}
            </div>
            <div className="text-sm text-slate-500">
              {user?.email || "user@example.com"}
            </div>
          </div>
        </div>
        <nav className="flex flex-col space-y-1 px-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-md px-4 py-3 text-sm font-medium transition-colors",
                pathname === link.href
                  ? "bg-teal-50 text-[#127285] border-l-4 border-[#127285]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <link.icon
                className={cn(
                  "h-5 w-5",
                  pathname === link.href ? "text-[#127285]" : "text-slate-400"
                )}
              />
              {link.name}
            </Link>
          ))}
        </nav>
      </div>

      <div className="border-t p-4">
        <Button
          variant="outline"
          className="w-full justify-start gap-2 border-slate-200 text-slate-700 hover:bg-red-50 bg-slate-50 hover:text-slate-900 py-5"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
        <Link
          href={ROUTES.USER.DOCUMENTS}
          className="flex items-center space-x-2 pt-4"
        >
          <div className="bg-white p-1.5 rounded-full">
            <ShieldCheck className="h-6 w-6 text-[#127285]" />
          </div>
          <span className="font-bold text-black">Safety Doc Holder</span>
        </Link>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Sidebar with Sheet component */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between p-4 bg-gradient-to-r from-teal-700 to-[#127285] text-white h-16 shadow-md">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-teal-600"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-0">
            <div className="h-full flex flex-col">
              <SidebarContent />
            </div>
          </SheetContent>
        </Sheet>

        <div className="flex items-center">
          <Image
            src="/logo/company_white.svg"
            alt="Company Logo"
            width={120}
            height={64}
            className="w-auto h-auto max-w-[120px] max-h-[64px] sm:max-w-[100px] md:max-w-[120px] lg:max-w-[150px]"
            priority
          />
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full w-64 flex-col border-r bg-white shadow-md z-10">
        <SidebarContent />
      </div>

      {/* Profile completion modal */}
      {user && !user.isVerified && <ProfileCompletionModal />}
    </>
  );
}
