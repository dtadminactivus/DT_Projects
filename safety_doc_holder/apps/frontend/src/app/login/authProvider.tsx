"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import ROUTES from "@/lib/routes";
import Cookies from "js-cookie";
import { toast } from "sonner";
import apiFactory from "@/factories/apiFactory";
import API_ENDPOINTS from "@/lib/apiEndpoints";
import { ACTIVITY_STATUS, extractErrorMessage, postLog } from "@/lib/utils";
import { CurrentUserType } from "../user/types";

type AuthContextType = {
  user: CurrentUserType | null;
  login: (email: string) => Promise<void>;
  verifyOtp: (otp: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  token: string | null;
  updateUser: (updatedUser: Partial<CurrentUserType>) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUserType | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Load user from cookies if available
    const storedUser = Cookies.get("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  // Protect routes
  useEffect(() => {
    if (!isLoading) {
      const publicPaths = [ROUTES.AUTH.LOGIN, ROUTES.AUTH.OTP_VERIFY];
      const isPublicPath = publicPaths.includes(pathname);
      const otpRequested = Cookies.get("otp_requested");
      if (!user) {
        if (!isPublicPath) {
          router.push(ROUTES.AUTH.LOGIN);
        } else if (pathname === ROUTES.AUTH.OTP_VERIFY && !otpRequested) {
          router.push(ROUTES.AUTH.LOGIN);
        }
      } else if (user.role && isPublicPath) {
        router.push(
          user.role === "ADMIN" ? ROUTES.ADMIN.USERS : ROUTES.USER.DOCUMENTS
        );
      }
    }
  }, [user, isLoading, pathname, router]);

  const login = async (email: string) => {
    setIsLoading(true);
    Cookies.set("email", email, { expires: 6 / (24 * 60) });
    try {
      const data = await apiFactory<{ message: string }>(
        API_ENDPOINTS.AUTH.LOGIN,
        {
          method: "POST",
          body: { email },
        }
      );

      // Store OTP request flag in cookies
      Cookies.set("otp_requested", "true", { expires: 6 / (24 * 60) });

      router.push(ROUTES.AUTH.OTP_VERIFY);
      toast.success(data.message);
    } catch (error: any) {
      const errorMessage = extractErrorMessage("Failed to send OTP: ", error);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (otp: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const data: any = await apiFactory<{ message: string }>(
        API_ENDPOINTS.AUTH.OTP_VERIFY,
        {
          method: "POST",
          body: { email: Cookies.get("email"), otp },
        }
      );
      setUser(data?.user);
      setToken(data?.token);
      Cookies.set("user", JSON.stringify(data?.user), { expires: 1 });
      Cookies.set("auth_token", data?.token, { expires: 1 });
      Cookies.set("user_role", data?.user.role, { expires: 1 });
      Cookies.remove("otp_requested");
      Cookies.remove("email");
      router.push(
        data?.user.role === "ADMIN" ? ROUTES.ADMIN.USERS : ROUTES.USER.DOCUMENTS
      );

      return true;
    } catch (error) {
      const errorMessage = extractErrorMessage("Failed to verify OTP: ", error);
      toast.error(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    await postLog({ action: ACTIVITY_STATUS.LOGGED_OUT })
    router.push(ROUTES.AUTH.LOGIN);
    toast.warning("You have been logged out.");
    setUser(null);
    Cookies.remove("auth_token");
    Cookies.remove("user_role");
    Cookies.remove("user");
  };

  const updateUser = (updatedUser: Partial<CurrentUserType>) => {
    setUser((prevUser) =>
      prevUser ? { ...prevUser, ...updatedUser } : prevUser
    );
    Cookies.set("user", JSON.stringify({ ...user, ...updatedUser }));
  };

  return (
    <AuthContext.Provider
      value={{ user, login, verifyOtp, logout, isLoading, token, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * React hook to access the authentication context.
 *
 * @returns The authentication context with user details, login, logout, verify OTP functions and loading state.
 *
 * @throws Error if used outside of an AuthProvider.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
