'use client';

import { useState, useEffect } from 'react';
import { Project } from '@/lib/types';

interface ProjectFiltersProps {
  projects: Project[];
  onFilterChange: (filtered: Project[]) => void;
}

export default function ProjectFilters({ projects, onFilterChange }: ProjectFiltersProps) {
  const [filters, setFilters] = useState({
    status: [] as string[],
    client: [] as string[],
    dateRange: 'all' as string,
    search: ''
  });

  useEffect(() => {
    applyFilters();
  }, [filters, projects]);

  const applyFilters = () => {
    let filtered = [...projects];

    // Filter by status
    if (filters.status.length > 0) {
      filtered = filtered.filter(p => filters.status.includes(p.status));
    }

    // Filter by client
    if (filters.client.length > 0) {
      filtered = filtered.filter(p => 
        p.client && filters.client.includes(p.client.name)
      );
    }

    // Filter by date range
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      
      if (filters.dateRange === 'week') {
        filterDate.setDate(now.getDate() - 7);
      } else if (filters.dateRange === 'month') {
        filterDate.setMonth(now.getMonth() - 1);
      } else if (filters.dateRange === 'quarter') {
        filterDate.setMonth(now.getMonth() - 3);
      } else if (filters.dateRange === 'year') {
        filterDate.setFullYear(now.getFullYear() - 1);
      }
      
      filtered = filtered.filter(p => 
        new Date(p.createdAt) >= filterDate
      );
    }

    // Search filter
    if (filters.search.trim()) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchLower) ||
        p.projectCode.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower) ||
        p.client?.name.toLowerCase().includes(searchLower)
      );
    }

    onFilterChange(filtered);
  };

  const handleStatusToggle = (status: string) => {
    setFilters(prev => ({
      ...prev,
      status: prev.status.includes(status)
        ? prev.status.filter(s => s !== status)
        : [...prev.status, status]
    }));
  };

  const handleClientToggle = (clientName: string) => {
    setFilters(prev => ({
      ...prev,
      client: prev.client.includes(clientName)
        ? prev.client.filter(c => c !== clientName)
        : [...prev.client, clientName]
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: [],
      client: [],
      dateRange: 'all',
      search: ''
    });
  };

  const hasActiveFilters = 
    filters.status.length > 0 ||
    filters.client.length > 0 ||
    filters.dateRange !== 'all' ||
    filters.search.trim() !== '';

  // Get unique clients
  const uniqueClients = Array.from(
    new Set(projects.map(p => p.client?.name).filter(Boolean))
  ) as string[];

  // Status options
  const statusOptions = [
    { value: 'active', label: 'Active', color: 'green' },
    { value: 'pending_activation', label: 'Pending Activation', color: 'yellow' },
    { value: 'completed', label: 'Completed', color: 'blue' },
    { value: 'archived', label: 'Archived', color: 'gray' },
    { value: 'rejected', label: 'Rejected', color: 'red' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-teal-600 hover:text-teal-700 font-medium"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Search */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Search
        </label>
        <input
          type="text"
          value={filters.search}
          onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
          placeholder="Search by name, code, or client..."
          className="input-field"
        />
      </div>

      {/* Status Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Status
        </label>
        <div className="space-y-2">
          {statusOptions.map(option => (
            <label key={option.value} className="flex items-center">
              <input
                type="checkbox"
                checked={filters.status.includes(option.value)}
                onChange={() => handleStatusToggle(option.value)}
                className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
              />
              <span className="ml-2 text-sm text-gray-700">{option.label}</span>
              <span className={`ml-auto px-2 py-0.5 text-xs rounded-full bg-${option.color}-100 text-${option.color}-800`}>
                {projects.filter(p => p.status === option.value).length}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Client Filter */}
      {uniqueClients.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Client
          </label>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {uniqueClients.map(client => (
              <label key={client} className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.client.includes(client)}
                  onChange={() => handleClientToggle(client)}
                  className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                />
                <span className="ml-2 text-sm text-gray-700">{client}</span>
                <span className="ml-auto text-xs text-gray-500">
                  {projects.filter(p => p.client?.name === client).length}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Date Range Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Created Date
        </label>
        <select
          value={filters.dateRange}
          onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
          className="input-field"
        >
          <option value="all">All Time</option>
          <option value="week">Last 7 Days</option>
          <option value="month">Last Month</option>
          <option value="quarter">Last 3 Months</option>
          <option value="year">Last Year</option>
        </select>
      </div>

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-2">Active Filters:</p>
          <div className="flex flex-wrap gap-2">
            {filters.status.map(status => (
              <span key={status} className="badge bg-teal-100 text-teal-800 flex items-center gap-1">
                {statusOptions.find(s => s.value === status)?.label}
                <button onClick={() => handleStatusToggle(status)} className="hover:text-teal-900">
                  ×
                </button>
              </span>
            ))}
            {filters.client.map(client => (
              <span key={client} className="badge bg-blue-100 text-blue-800 flex items-center gap-1">
                {client}
                <button onClick={() => handleClientToggle(client)} className="hover:text-blue-900">
                  ×
                </button>
              </span>
            ))}
            {filters.dateRange !== 'all' && (
              <span className="badge bg-purple-100 text-purple-800 flex items-center gap-1">
                {filters.dateRange === 'week' ? 'Last 7 Days' :
                 filters.dateRange === 'month' ? 'Last Month' :
                 filters.dateRange === 'quarter' ? 'Last 3 Months' :
                 'Last Year'}
                <button onClick={() => setFilters(prev => ({ ...prev, dateRange: 'all' }))} className="hover:text-purple-900">
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
