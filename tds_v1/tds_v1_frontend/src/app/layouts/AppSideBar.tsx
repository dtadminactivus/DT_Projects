"use client"
import Link from "next/link";
import Logo from "../../../public/activus-footer-logo.webp";
import Image from "next/image";
import AppHeader from "./AppHeader";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { getDecodedToken } from "@app/core/helpers/storage";
import Dashboard from "@app/shared/icons/Dashboard";
import Project from "@app/shared/icons/Project";

export default function AppSidebar() {
  const pathname = usePathname();
  const paths = ["/dashboard", "/add-user", "/projects", "/clients", "/add-employee"];
  const hide = paths.includes(pathname) ||
    pathname.startsWith("/add-employee/") 
  const router = useRouter()

  useEffect(() => {
    const token = getDecodedToken();
    if (!token) {
      router.replace('/')
    }
  }, [router])

  return (
    <>
      <AppHeader hide={hide} />
      <aside className={`bg-primary-color text-white w-64 h-[30rem]  h-screen ${hide ? "fixed" : "hidden"}`}>
        <div className="p-2 flex gap-2 items-center">
          <Image src={Logo} alt="" className="w-[50px] h-[50px]" />
          <h1 className="font-bold text-2xl">Activus</h1>
        </div>
        <nav className="mt-6">
          <ul className="p-4">
            <li className={`flex items-center ${pathname === "/dashboard" ? "bg-white rounded-md text-primary-color" : ""}`}>
              <Dashboard color={pathname === "/dashboard" ? "#127285" : "#ffffff"} />
              <Link href="/dashboard" className="font-bold block py-2.5 px-4 hover:bg-gray-700">
                Dashboard
              </Link>
            </li>
            <li className={`mt-2 flex items-center ${pathname === "/projects" ? "bg-white rounded-md text-primary-color" : ""}`}>
              <Project color={pathname === "/projects" ? "#127285" : "#ffffff"} />
              <Link href="/projects" className="font-bold block py-2.5 px-4 hover:bg-gray-700">
                Projects
              </Link>
            </li>
            <li className={`mt-2 flex items-center ${pathname === "/clients" ? "bg-white rounded-md text-primary-color " : ""}`}>
              <Project color={pathname === "/clients" ? "#127285" : "#ffffff"} />
              <Link href="/clients" className="font-bold block py-2.5 px-4 hover:bg-gray-700">
                Clients
              </Link>
            </li>
          </ul>
        </nav>
      </aside>
    </>
  );
};
