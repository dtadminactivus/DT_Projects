import AdminSidebar from "@/components/sideBar/admin"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen w-full bg-slate-50">
      <AdminSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6 pt-20 md:pt-6">
          {children}
        </main>
      </div>
    </div>
  )
}