'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { authService } from '@/lib/auth';
import clsx from 'clsx';
import { useState } from 'react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  requireSuperAdmin?: boolean;
}

const navigation: NavItem[] = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    name: 'Projects',
    href: '/projects',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
  },
  {
    name: 'Users',
    href: '/users',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    requireSuperAdmin: true,
  },
  {
    name: 'Audit Logs',
    href: '/audit',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const user = authService.getUser();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const filteredNavigation = navigation.filter(
    item => !item.requireSuperAdmin || user?.isSuperAdmin
  );

  return (
    <div 
      className={clsx(
        'bg-primary-600 min-h-screen flex flex-col transition-all duration-300 ease-in-out relative',
        isCollapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Collapse Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-8 z-10 bg-primary-700 hover:bg-primary-800 text-white rounded-full p-1.5 shadow-lg transition-all duration-200 hover:scale-110"
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <svg 
          className={clsx('w-4 h-4 transition-transform duration-300', isCollapsed ? 'rotate-180' : '')}
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Header with Logo */}
      <div className={clsx('p-6 flex items-center transition-all duration-300 bg-primary-700', isCollapsed ? 'justify-center' : 'justify-start')}>
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-primary-600 font-bold text-sm">
              A
            </div>
            <h1 className="text-lg font-bold text-white">Activus TDS</h1>
          </div>
        )}
        {isCollapsed && (
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-primary-600 font-bold text-sm">
            A
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className={clsx('flex-1 space-y-2 transition-all duration-300', isCollapsed ? 'px-2' : 'px-4')}>
        {filteredNavigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 rounded-lg transition-all duration-200 group relative',
                isCollapsed ? 'px-3 py-3 justify-center' : 'px-4 py-3',
                isActive
                  ? 'bg-primary-800 text-white shadow-lg transform scale-105'
                  : 'text-white/80 hover:bg-primary-700 hover:text-white hover:shadow-md hover:transform hover:scale-105'
              )}
              title={isCollapsed ? item.name : undefined}
            >
              <div className={clsx('transition-transform duration-200', isActive ? 'scale-110' : 'group-hover:scale-110')}>
                {item.icon}
              </div>
              {!isCollapsed && <span className="font-medium">{item.name}</span>}
              
              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-3 py-2 bg-primary-800 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                  {item.name}
                  <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-primary-800"></div>
                </div>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
