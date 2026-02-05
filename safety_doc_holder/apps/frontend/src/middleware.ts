import { NextResponse, NextRequest } from "next/server"

export function middleware(req: NextRequest) {
  const authToken = req.cookies.get("auth_token")?.value
  const userRole = req.cookies.get("user_role")?.value

  const publicRoutes = [ "/login", "/login/verify-otp"]
  const adminRoutes = ["/admin/users", "/admin/documents", "/admin/logs"]
  const userRoutes = ["/user/documents"]

  const url = req.nextUrl.pathname

  // Prevent logged-in users from accessing login pages
  if (authToken && publicRoutes.includes(url)) {
    return NextResponse.redirect(new URL("/user/documents", req.url))
  }

  // Protect private routes
  if (!authToken && !publicRoutes.includes(url)) {
    return NextResponse.redirect(new URL( "/login", req.url))
  }

  // Prevent users from accessing admin pages
  if (String(userRole) === "USER" && authToken && adminRoutes.some(route => url.startsWith(route))) {
    return NextResponse.redirect(new URL("/user/documents", req.url))
  }

  // Prevent admins from accessing user pages
  if (String(userRole) === "ADMIN" && authToken && userRoutes.some(route => url.startsWith(route))) {
    return NextResponse.redirect(new URL("/admin/users", req.url))
  }

  return NextResponse.next()
}

// Apply middleware to protected routes
export const config = {
  matcher: ["/admin/:path*", "/user/:path*",  "/login", "/login/verify-otp"],
}
