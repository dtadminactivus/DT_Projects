"use client";

import { useState } from "react";
import { useAuth } from "@/app/login/authProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ShieldCheck } from "lucide-react";
import Image from "next/image";

export default function VerifyOtpPage() {
  const [otp, setOtp] = useState("");
  const { verifyOtp, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp) {
      await verifyOtp(otp);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-200 p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-lg border-0">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-600 to-cyan-800 h-24 flex items-center justify-start">
            <Image
              src="/logo/company_white.svg"
              alt="Company Logo"
              width={120}
              height={64}
              className="w-auto h-auto pl-5"
              priority
            />
          </div>

          <CardHeader className="relative space-y-1 pt-16 pb-6">
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white p-4 rounded-full shadow-md">
              <ShieldCheck className="h-12 w-12 text-cyan-700" />
            </div>
            <CardTitle className="text-2xl md:text-3xl font-bold text-center mt-4">
              Verify OTP
            </CardTitle>
            <CardDescription className="text-center text-sm md:text-base">
              Enter the one-time password sent to your email
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 md:px-8">
            <form onSubmit={handleSubmit}>
              <div className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="otp" className="text-sm font-medium">
                    One-Time Password
                  </Label>
                  <Input
                    id="otp"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    className="h-11 px-4 rounded-md border-slate-200 focus:border-cyan-700 focus:ring focus:ring-cyan-200 focus:ring-opacity-50 transition-all text-center text-lg tracking-wider"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 bg-cyan-700 hover:bg-cyan-800 text-white font-medium rounded-md transition-colors"
                  disabled={isLoading}
                >
                  {isLoading ? "Verifying..." : "Verify"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
