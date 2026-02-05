'use client';

import React from 'react';

interface SectionHeaderProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  badge?: {
    text: string;
    variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  };
}

export default function SectionHeader({ 
  title, 
  description, 
  icon, 
  actions,
  badge 
}: SectionHeaderProps) {
  const getBadgeClasses = (variant: string = 'primary') => {
    const variants = {
      primary: 'bg-primary-100 text-primary-800',
      success: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      danger: 'bg-red-100 text-red-800',
      info: 'bg-blue-100 text-blue-800',
    };
    return variants[variant as keyof typeof variants] || variants.primary;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4 flex-1">
          {icon && (
            <div className="flex-shrink-0 w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600">
              {icon}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-gray-900 truncate">
                {title}
              </h2>
              {badge && (
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getBadgeClasses(badge.variant)}`}>
                  {badge.text}
                </span>
              )}
            </div>
            {description && (
              <p className="text-gray-600 text-sm mt-1">
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex-shrink-0 ml-4">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
