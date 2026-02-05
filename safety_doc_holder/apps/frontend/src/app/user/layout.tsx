import UserSidebar from "@/components/sideBar/user"

export default function UserLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen w-full bg-slate-50">
      <UserSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto pt-20 md:pt-4">
          {children}
        </main>
      </div>
    </div>
  )
}