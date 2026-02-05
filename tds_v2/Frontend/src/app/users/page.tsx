'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { User } from '@/lib/types';
import { toast } from 'react-toastify';
import { authService } from '@/lib/auth';
import Link from 'next/link';

interface InviteUserForm {
  email: string;
  name: string;
  phone?: string;
  designation?: string;
  role?: string;
}

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const hasFetched = useRef(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<InviteUserForm>();

  // TDS016 & TDS017: Filter states
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Initialize currentUser once
  useEffect(() => {
    const user = authService.getUser();
    setCurrentUser(user);
    
    if (!user?.isSuperAdmin) {
      toast.error('Access denied');
      router.push('/dashboard');
    }
  }, [router]);

  // Fetch users only once when currentUser is confirmed as super admin
  useEffect(() => {
    if (currentUser?.isSuperAdmin && !hasFetched.current) {
      hasFetched.current = true;
      fetchUsers();
    }
  }, [currentUser]);

  // Apply filters when users or filter values change
  useEffect(() => {
    applyFilters();
  }, [users, selectedRoleFilter, searchQuery]);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get<User[]>('/users');
      setUsers(data);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...users];

    // Filter by role
    if (selectedRoleFilter !== 'all') {
      if (selectedRoleFilter === 'no_role') {
        filtered = filtered.filter(u => !u.role && !u.isSuperAdmin);
      } else {
        filtered = filtered.filter(u => u.role === selectedRoleFilter);
      }
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(u => 
        u.name.toLowerCase().includes(query) || 
        u.email.toLowerCase().includes(query) ||
        (u.designation && u.designation.toLowerCase().includes(query))
      );
    }

    setFilteredUsers(filtered);
  };

  const onSubmit = async (data: InviteUserForm) => {
    setIsInviting(true);
    try {
      await api.post('/users/invite', data);
      toast.success('Invitation sent successfully!');
      setShowInviteForm(false);
      reset();
      fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to send invitation');
    } finally {
      setIsInviting(false);
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      await api.patch(`/users/${userId}`, { isActive: !currentStatus });
      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  if (isLoading) {
    return <div className="p-8"><div className="animate-pulse h-64 bg-gray-200 rounded"></div></div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">User Management</h1>
          <p className="text-gray-600">Invite and manage system users</p>
        </div>
        <div className="flex gap-3">
          <Link href="/users/bulk-upload" className="btn-secondary">
            <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Bulk Upload
          </Link>
        </div>
      </div>

      {/* TDS016 & TDS017: Filter Section */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Users</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Role Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Role
            </label>
            <select
              value={selectedRoleFilter}
              onChange={(e) => setSelectedRoleFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">All Users</option>
              <option value="CLIENT">Client</option>
              <option value="CONTRACTOR">Contractor</option>
              <option value="CONSULTANT">Consultant</option>
              <option value="ADMIN">Admin (Super Admin Only)</option>
              <option value="no_role">Project-Specific (No Global Role)</option>
            </select>
          </div>

          {/* Search Filter */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Users
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or designation..."
              className="input-field"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
          <p>
            Showing <span className="font-semibold">{filteredUsers.length}</span> of <span className="font-semibold">{users.length}</span> users
          </p>
          {(selectedRoleFilter !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedRoleFilter('all');
                setSearchQuery('');
              }}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Invite Form */}
      {showInviteForm ? (
        <form onSubmit={handleSubmit(onSubmit)} className="card mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Invite New User</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
              <input
                type="text"
                {...register('name', { required: 'Name is required' })}
                className="input-field"
                placeholder="John Doe"
                disabled={isInviting}
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
              <input
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                className="input-field"
                placeholder="john@example.com"
                disabled={isInviting}
              />
              {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                {...register('phone')}
                className="input-field"
                placeholder="+91 1234567890"
                disabled={isInviting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Designation</label>
              <input
                type="text"
                {...register('designation')}
                className="input-field"
                placeholder="Project Manager"
                disabled={isInviting}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Global Role (Optional)</label>
              <select
                {...register('role')}
                className="input-field"
                disabled={isInviting}
                defaultValue=""
              >
                <option value="">-- No Global Role --</option>
                <option value="CLIENT">Client</option>
                <option value="CONTRACTOR">Contractor</option>
                <option value="CONSULTANT">Consultant</option>
                <option value="ADMIN">Admin (Super Admin Only)</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">Select only if user needs global access. For project-specific roles (PM/SME/BH/Approver), leave blank.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <button type="submit" disabled={isInviting} className="btn-primary">
              {isInviting ? 'Sending...' : 'Send Invitation'}
            </button>
            <button
              type="button"
              onClick={() => { setShowInviteForm(false); reset(); }}
              className="btn-secondary"
              disabled={isInviting}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button onClick={() => setShowInviteForm(true)} className="btn-primary mb-6">
          <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Invite User
        </button>
      )}

      {/* Users Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone / Designation
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Login
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No users found matching the current filters.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                          <span className="text-primary-700 font-semibold">
                            {user.name.charAt(0)}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{user.phone || 'N/A'}</div>
                      <div className="text-sm text-gray-500">{user.designation || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.isSuperAdmin ? (
                        <span className="badge bg-yellow-100 text-yellow-800">Super Admin</span>
                      ) : user.role ? (
                        <span className="badge bg-blue-100 text-blue-800">{user.role}</span>
                      ) : (
                        <span className="badge badge-gray">Project-Specific</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.isActive ? (
                        <span className="badge badge-success">Active</span>
                      ) : (
                        <span className="badge badge-danger">Inactive</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.lastLogin
                        ? new Date(user.lastLogin).toLocaleDateString()
                        : 'Never'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {!user.isSuperAdmin && user.id !== currentUser?.id && (
                        <button
                          onClick={() => toggleUserStatus(user.id, user.isActive)}
                          className={`${user.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                        >
                          {user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
