'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { authService } from '@/lib/auth';
import { toast } from 'react-toastify';
import Image from 'next/image';

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await authService.login(data.email, data.password);
      authService.setAuth(response.token, response.user);
      toast.success('Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Login Form */}
      <div className="w-full lg:w-1/2 bg-white flex items-center justify-center px-8 lg:px-16 relative">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Login</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email Field */}
            <div>
              <div className="flex items-center mb-2">
                <svg className="w-5 h-5 text-gray-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <label htmlFor="email" className="text-lg font-medium text-gray-700">
                  Email
                </label>
              </div>
              <input
                id="email"
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                className="w-full px-6 py-4 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent text-gray-700"
                placeholder="user@activusdesignbuild.in"
                disabled={isLoading}
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center mb-2">
                <svg className="w-5 h-5 text-gray-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <label htmlFor="password" className="text-lg font-medium text-gray-700">
                  Password
                </label>
              </div>
              <input
                id="password"
                type="password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters'
                  }
                })}
                className="w-full px-6 py-4 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent text-gray-700"
                placeholder="••••••••"
                disabled={isLoading}
              />
              {errors.password && (
                <p className="mt-2 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-black hover:bg-gray-800 text-white font-bold text-xl py-4 px-6 rounded-full transition duration-200 flex items-center justify-center mt-8"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </>
              ) : (
                'Log in'
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Right Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-black items-center justify-center px-16 relative">
        <div className="w-full max-w-lg">
          {/* Company Logo */}
          <div className="flex flex-col items-center mb-12">
            <Image 
              src="/logo.png" 
              alt="Activus Logo" 
              width={400} 
              height={120}
              className="mb-4"
              priority
            />
          </div>

          {/* Welcome Message */}
          <h1 className="text-3xl font-bold mb-4 text-white text-center">
            Welcome to Activus ProVault Compliance Portal !
          </h1>
          <p className="text-xl text-gray-300 mb-12 text-center">
            "Protecting your Projects with Compliance at the Core."
          </p>

          {/* Illustration Placeholder */}
          <div className="mt-12 opacity-80">
            <svg className="w-full h-auto" viewBox="0 0 500 400" fill="none">
              {/* Clipboard */}
              <rect x="150" y="50" width="200" height="280" rx="10" fill="#F5F5DC" opacity="0.9"/>
              <rect x="170" y="70" width="160" height="30" rx="5" fill="#808080"/>
              <text x="250" y="90" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">COMPLIANCE</text>
              
              {/* Checkboxes */}
              <rect x="180" y="120" width="20" height="20" rx="3" fill="#808080"/>
              <path d="M185 130 L190 135 L195 125" stroke="white" strokeWidth="2" fill="none"/>
              <rect x="180" y="160" width="20" height="20" rx="3" fill="#808080"/>
              <path d="M185 170 L190 175 L195 165" stroke="white" strokeWidth="2" fill="none"/>
              <rect x="180" y="200" width="20" height="20" rx="3" fill="#808080"/>
              <path d="M185 210 L190 215 L195 205" stroke="white" strokeWidth="2" fill="none"/>
              
              {/* Abstract shapes */}
              <circle cx="100" cy="150" r="30" fill="#F5F5DC" opacity="0.3"/>
              <circle cx="400" cy="200" r="40" fill="#F5F5DC" opacity="0.2"/>
              <rect x="80" y="300" width="60" height="80" rx="5" fill="#F5F5DC" opacity="0.3"/>
            </svg>
          </div>

          {/* Support Info */}
          <div className="absolute bottom-8 right-8 flex items-center text-sm text-gray-400">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>Support - dt@activusdesignbuild.in</span>
          </div>
        </div>
      </div>
    </div>
  );
}
