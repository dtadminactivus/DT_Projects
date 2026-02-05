'use client';

import { useState, useEffect } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
  isActive?: boolean;
  createdAt: string;
}

interface UserFiltersProps {
  users: User[];
  onFilterChange: (filtered: User[]) => void;
}

export default function UserFilters({ users, onFilterChange }: UserFiltersProps) {
  const [filters, setFilters] = useState({
    role: [] as string[],
    status: 'all' as string,
    search: ''
  });

  const [sortBy, setSortBy] = useState<'name' | 'email' | 'date'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    applyFilters();
  }, [filters, sortBy, sortOrder, users]);

  const applyFilters = () => {
    let filtered = [...users];

    // Filter by role
    if (filters.role.length > 0) {
      filtered = filtered.filter(u => u.role && filters.role.includes(u.role));
    }

    // Filter by status
    if (filters.status !== 'all') {
      const isActive = filters.status === 'active';
      filtered = filtered.filter(u => u.isActive === isActive);
    }

    // Search filter
    if (filters.search.trim()) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(u =>
        u.name.toLowerCase().includes(searchLower) ||
        u.email.toLowerCase().includes(searchLower) ||
        u.role?.toLowerCase().includes(searchLower)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'email':
          comparison = a.email.localeCompare(b.email);
          break;
        case 'date':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    onFilterChange(filtered);
  };

  const handleRoleToggle = (role: string) => {
    setFilters(prev => ({
      ...prev,
      role: prev.role.includes(role)
        ? prev.role.filter(r => r !== role)
        : [...prev.role, role]
    }));
  };

  const clearFilters = () => {
    setFilters({
      role: [],
      status: 'all',
      search: ''
    });
    setSortBy('name');
    setSortOrder('asc');
  };

  const hasActiveFilters = 
    filters.role.length > 0 ||
    filters.status !== 'all' ||
    filters.search.trim() !== '';

  // Get unique roles
  const uniqueRoles = Array.from(
    new Set(users.map(u => u.role).filter(Boolean))
  ) as string[];

  // Role display mapping
  const roleLabels: Record<string, string> = {
    'PM': 'Project Manager',
    'SME': 'Subject Matter Expert',
    'BH': 'Business Head',
    'L1_APPROVER': 'L1 Approver',
    'L2_APPROVER': 'L2 Approver',
    'L3_APPROVER': 'L3 Approver',
    'CONTRACTOR': 'Contractor',
    'CLIENT': 'Client'
  };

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
          placeholder="Search by name or email..."
          className="input-field"
        />
      </div>

      {/* Role Filter */}
      {uniqueRoles.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Role
          </label>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {uniqueRoles.map(role => (
              <label key={role} className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.role.includes(role)}
                  onChange={() => handleRoleToggle(role)}
                  className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                />
                <span className="ml-2 text-sm text-gray-700">
                  {roleLabels[role] || role}
                </span>
                <span className="ml-auto text-xs text-gray-500">
                  {users.filter(u => u.role === role).length}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Status Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Status
        </label>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="radio"
              name="status"
              checked={filters.status === 'all'}
              onChange={() => setFilters(prev => ({ ...prev, status: 'all' }))}
              className="text-teal-600 focus:ring-teal-500"
            />
            <span className="ml-2 text-sm text-gray-700">All Users</span>
            <span className="ml-auto text-xs text-gray-500">{users.length}</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="status"
              checked={filters.status === 'active'}
              onChange={() => setFilters(prev => ({ ...prev, status: 'active' }))}
              className="text-teal-600 focus:ring-teal-500"
            />
            <span className="ml-2 text-sm text-gray-700">Active</span>
            <span className="ml-auto text-xs text-gray-500">
              {users.filter(u => u.isActive !== false).length}
            </span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="status"
              checked={filters.status === 'inactive'}
              onChange={() => setFilters(prev => ({ ...prev, status: 'inactive' }))}
              className="text-teal-600 focus:ring-teal-500"
            />
            <span className="ml-2 text-sm text-gray-700">Inactive</span>
            <span className="ml-auto text-xs text-gray-500">
              {users.filter(u => u.isActive === false).length}
            </span>
          </label>
        </div>
      </div>

      {/* Sort Options */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sort By
        </label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'name' | 'email' | 'date')}
          className="input-field mb-2"
        >
          <option value="name">Name</option>
          <option value="email">Email</option>
          <option value="date">Date Added</option>
        </select>
        
        <div className="flex gap-2">
          <button
            onClick={() => setSortOrder('asc')}
            className={`flex-1 px-3 py-2 text-sm rounded-lg border ${
              sortOrder === 'asc'
                ? 'bg-teal-50 border-teal-600 text-teal-700'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
            Ascending
          </button>
          <button
            onClick={() => setSortOrder('desc')}
            className={`flex-1 px-3 py-2 text-sm rounded-lg border ${
              sortOrder === 'desc'
                ? 'bg-teal-50 border-teal-600 text-teal-700'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
            Descending
          </button>
        </div>
      </div>

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-2">Active Filters:</p>
          <div className="flex flex-wrap gap-2">
            {filters.role.map(role => (
              <span key={role} className="badge bg-teal-100 text-teal-800 flex items-center gap-1">
                {roleLabels[role] || role}
                <button onClick={() => handleRoleToggle(role)} className="hover:text-teal-900">
                  ×
                </button>
              </span>
            ))}
            {filters.status !== 'all' && (
              <span className="badge bg-blue-100 text-blue-800 flex items-center gap-1">
                {filters.status === 'active' ? 'Active Users' : 'Inactive Users'}
                <button onClick={() => setFilters(prev => ({ ...prev, status: 'all' }))} className="hover:text-blue-900">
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
