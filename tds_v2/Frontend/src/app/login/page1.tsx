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
      {/* LEFT PANEL - Login Form (White Background) */}
      <div className="w-full lg:w-1/2 bg-white flex items-center justify-center px-8 lg:px-16">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-bold text-gray-900 mb-10">Login</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00777E] focus:border-transparent"
                placeholder="Enter your email"
                disabled={isLoading}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00777E] focus:border-transparent"
                placeholder="Enter your password"
                disabled={isLoading}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
              
              {/* Forgot Password Link */}
              <div className="mt-2 text-right">
                <Link href="/forgot-password" className="text-sm text-[#00777E] hover:text-[#006069] font-medium">
                  Forgot Password?
                </Link>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#00777E] hover:bg-[#006069] text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center mt-6"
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
                'Login'
              )}
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT PANEL - Brand Panel (Teal Background) */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#00777E] flex-col items-center justify-center px-12 py-12 relative">
        <div className="w-full max-w-lg">
          {/* Logo (Full - as provided) */}
          <div className="mb-8 flex justify-center">
            <Image 
              src="/logo.png" 
              alt="Activus Logo" 
              width={650} 
              height={500}
              className="object-contain"
              priority
            />
          </div>

          {/* Branding Text - EXACT COPY */}
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4 text-center leading-tight">
            Welcome to Activus Digital TDS (URCAP)
          </h1>
          <p className="text-base lg:text-lg text-white/90 leading-relaxed mb-8 text-center">
            Unified Repository for Compliance and Approval Process - A comprehensive Technical Data Sheet management system for seamless project compliance
          </p>

          {/* Illustration */}
          <div className="mt-12 relative">
            <svg className="w-full h-auto" viewBox="0 0 600 450" fill="none">
              {/* Large organic background shape */}
              <path d="M100 350 Q150 100 350 150 T550 300 Q500 400 300 380 T100 350" fill="#5BA3A8" opacity="0.4"/>
              
              {/* Mobile phone with TDS checklist */}
              <rect x="240" y="80" width="160" height="280" rx="20" fill="#f0f4f4" stroke="#00777E" strokeWidth="2"/>
              <rect x="250" y="95" width="140" height="250" rx="12" fill="#00777E"/>
              
              {/* TDS header */}
              <rect x="260" y="105" width="120" height="35" rx="6" fill="#2c3e50"/>
              <text x="320" y="128" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">TDS</text>
              
              {/* Checkboxes with checks */}
              <rect x="270" y="155" width="20" height="20" rx="4" fill="white"/>
              <path d="M274 165 L278 169 L286 159" stroke="#00777E" strokeWidth="2.5" fill="none"/>
              <rect x="298" y="158" width="70" height="8" rx="2" fill="white" opacity="0.7"/>
              
              <rect x="270" y="190" width="20" height="20" rx="4" fill="white"/>
              <path d="M274 200 L278 204 L286 194" stroke="#00777E" strokeWidth="2.5" fill="none"/>
              <rect x="298" y="193" width="60" height="8" rx="2" fill="white" opacity="0.7"/>
              
              <rect x="270" y="225" width="20" height="20" rx="4" fill="white"/>
              <path d="M274 235 L278 239 L286 229" stroke="#00777E" strokeWidth="2.5" fill="none"/>
              <rect x="298" y="228" width="65" height="8" rx="2" fill="white" opacity="0.7"/>
              
              <rect x="270" y="260" width="20" height="20" rx="4" fill="white"/>
              <path d="M274 270 L278 274 L286 264" stroke="#00777E" strokeWidth="2.5" fill="none"/>
              <rect x="298" y="263" width="55" height="8" rx="2" fill="white" opacity="0.7"/>
              
              <rect x="270" y="295" width="20" height="20" rx="4" fill="white"/>
              <path d="M274 305 L278 309 L286 299" stroke="#00777E" strokeWidth="2.5" fill="none"/>
              <rect x="298" y="298" width="70" height="8" rx="2" fill="white" opacity="0.7"/>
              
              {/* Person working on left */}
              <ellipse cx="140" cy="290" rx="25" ry="30" fill="#5DADE2"/>
              <circle cx="140" cy="260" r="18" fill="#F4D03F"/>
              <rect x="130" y="290" width="20" height="35" fill="#5DADE2"/>
              
              {/* Laptop on left */}
              <rect x="110" y="320" width="60" height="35" rx="3" fill="#34495E"/>
              <rect x="115" y="325" width="50" height="25" fill="#7ED3EF"/>
              
              {/* Person on right */}
              <ellipse cx="460" cy="280" rx="22" ry="28" fill="#E67E22"/>
              <circle cx="460" cy="252" r="16" fill="#F4D03F"/>
              <rect x="452" y="280" width="16" height="30" fill="#E67E22"/>
              
              {/* Floating icons */}
              <circle cx="130" cy="180" r="25" fill="white" opacity="0.9"/>
              <rect x="118" y="172" width="24" height="16" fill="#00777E"/>
              
              <circle cx="480" cy="160" r="28" fill="white" opacity="0.9"/>
              <path d="M465 155 L475 165 L495 145" stroke="#00777E" strokeWidth="3" fill="none"/>
              
              <circle cx="500" cy="240" r="22" fill="white" opacity="0.9"/>
              <circle cx="500" cy="240" r="10" fill="#E74C3C"/>
              
              <circle cx="110" cy="250" r="20" fill="white" opacity="0.8"/>
              <rect x="105" y="245" width="10" height="10" fill="#3498DB"/>
              
              {/* Books/Documents at bottom */}
              <rect x="180" y="360" width="50" height="60" fill="#E67E22" opacity="0.8"/>
              <rect x="190" y="350" width="50" height="60" fill="#F39C12" opacity="0.9"/>
              
              {/* Plant decoration */}
              <ellipse cx="420" cy="390" rx="15" ry="8" fill="#34495E"/>
              <rect x="417" y="370" width="6" height="20" fill="#27AE60"/>
              <ellipse cx="420" cy="360" rx="18" ry="12" fill="#2ECC71"/>
              <ellipse cx="410" cy="365" rx="12" ry="8" fill="#27AE60"/>
              <ellipse cx="430" cy="365" rx="12" ry="8" fill="#27AE60"/>
              
              {/* Arrow up icon */}
              <circle cx="480" cy="350" r="30" fill="white" opacity="0.8"/>
              <path d="M480 365 L480 340 M470 350 L480 340 L490 350" stroke="#00777E" strokeWidth="3" fill="none"/>
            </svg>
          </div>

          {/* Support Info */}
          <div className="absolute bottom-8 right-8 flex items-center text-sm text-white">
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
