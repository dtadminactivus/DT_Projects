'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { authService } from '@/lib/auth';
import { toast } from 'react-toastify';
import Image from 'next/image';
import Link from 'next/link';

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await authService.login(data.email, data.password);
      authService.setAuth(response.token, response.user);
      toast.success('Login successful!');
      router.push('/dashboard');
    } catch {
      toast.error('Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* LEFT PANEL */}
      <div className="w-full lg:w-1/2 flex items-center justify-center">
        <div className="w-full max-w-md px-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-12">Login</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
            {/* EMAIL */}
            <div>
              <label className="flex items-center gap-2 text-sm text-gray-700 mb-3">
                Email
              </label>
              <input
                type="email"
                placeholder="user@activusdesignbuild.in"
                {...register('email', { required: 'Email is required' })}
                className="w-full h-14 px-6 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-[#00777E]"
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* PASSWORD */}
            <div>
              <label className="flex items-center gap-2 text-sm text-gray-700 mb-3">
                Enter Password
              </label>
              <input
                type="password"
                placeholder="******"
                {...register('password', { required: true })}
                className="w-full h-14 px-6 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-[#00777E]"
              />

              <div className="mt-3 text-right">
                <Link
                  href="/forgot-password"
                  className="text-sm text-[#00777E] font-medium hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-16 bg-[#00777E] hover:bg-[#006069] text-white text-lg font-medium rounded-full transition"
            >
              {isLoading ? 'Signing in...' : 'Log in'}
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT SIDE BACKGROUND */}
      <div className="hidden lg:flex lg:w-1/2 bg-white items-center justify-center">
        {/* CARD */}
        <div className="bg-[#00777E] rounded-[40px] w-[90%] max-w-[560px] h-[90%] overflow-hidden flex flex-col items-center justify-between px-10 py-10 shadow-lg">
          {/* LOGO */}
          <Image
            src="/logo.png"
            alt="Activus Logo"
            width={360}
            height={100}
            className="object-contain"
            priority
          />

          {/* TEXT */}
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white leading-snug mb-3">
              Welcome to Activus ProVault
              <br />
              Compliance Portal !
            </h2>
            <p className="text-white/90 text-base">
              “Protecting your Projects with Compliance at the Core.”
            </p>
          </div>

          {/* ILLUSTRATION */}
          <div className="flex-1 w-full flex items-center justify-center overflow-hidden">
            <Image
              src="/compliance.png"
              alt="Compliance Illustration"
              width={520}
              height={420}
              className="w-full max-w-[420px] max-h-[320px] object-contain"
              priority
            />
          </div>


          {/* SUPPORT */}
          <div className="mt-6 text-white text-sm shrink-0 hidden lg:block">
            Support – dt@activusdesignbuild.in
            </div>
        </div>
      </div>
    </div>
  );
}
