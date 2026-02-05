'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  showBackButton?: boolean;
}

export default function Breadcrumbs({ items, showBackButton = true }: BreadcrumbsProps) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-4 mb-6 animate-fade-in">
      {showBackButton && (
        <button
          onClick={() => router.back()}
          className="flex items-center px-3 py-2 text-gray-600 hover:text-white hover:bg-primary-600 rounded-lg transition-all duration-200 group hover:shadow-md"
        >
          <svg className="w-5 h-5 mr-1 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="font-medium">Back</span>
        </button>
      )}
      
      <nav className="flex flex-1 bg-white px-4 py-3 rounded-lg shadow-sm border border-gray-200" aria-label="Breadcrumb">
        <ol className="flex items-center space-x-1 flex-wrap">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={index} className="flex items-center">
                {index > 0 && (
                  <svg
                    className="w-4 h-4 text-gray-400 mx-2 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
                {item.href ? (
                  <Link
                    href={item.href}
                    className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-primary-600 hover:underline transition-all duration-200 px-2 py-1 rounded hover:bg-primary-50"
                  >
                    {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                    <span className="truncate max-w-xs">{item.label}</span>
                  </Link>
                ) : (
                  <span className={`flex items-center gap-2 text-sm font-medium px-2 py-1 rounded ${isLast ? 'text-primary-700 bg-primary-50' : 'text-gray-900'}`}>
                    {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                    <span className="truncate max-w-xs">{item.label}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
