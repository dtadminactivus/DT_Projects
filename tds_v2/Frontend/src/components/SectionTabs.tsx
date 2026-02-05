'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

export interface Tab {
  label: string;
  href: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

interface SectionTabsProps {
  tabs: Tab[];
}

export default function SectionTabs({ tabs }: SectionTabsProps) {
  const pathname = usePathname();

  return (
    <div className="border-b border-gray-200 mb-6 animate-fade-in">
      <nav className="-mb-px flex space-x-1 overflow-x-auto" aria-label="Tabs">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/');
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={clsx(
                'group inline-flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-all duration-200',
                isActive
                  ? 'border-primary-600 text-primary-600 bg-primary-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
              )}
            >
              {tab.icon && (
                <span className={clsx(
                  'transition-transform duration-200',
                  isActive ? 'scale-110' : 'group-hover:scale-110'
                )}>
                  {tab.icon}
                </span>
              )}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className={clsx(
                  'ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold transition-all duration-200',
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-700 group-hover:bg-gray-300'
                )}>
                  {tab.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
