'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { Project, ProjectMember, User } from '@/lib/types';
import { toast } from 'react-toastify';
import { authService } from '@/lib/auth';

interface AddMemberForm {
  userId: string;
  role: string;
}

export default function ProjectMembersPage() {
  const params = useParams();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const user = authService.getUser();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<AddMemberForm>();

  useEffect(() => {
    if (!user?.isSuperAdmin) {
      toast.error('Access denied');
      router.push(`/projects/${params.id}`);
      return;
    }
    if (params.id) {
      fetchData();
    }
  }, [params.id, user, router]);

  useEffect(() => {
    // Apply role filter
    if (roleFilter === 'ALL') {
      setUsers(allUsers);
    } else {
      setUsers(allUsers.filter(u => u.role === roleFilter));
    }
  }, [roleFilter, allUsers]);

  const fetchData = async () => {
    try {
      const [projectRes, usersRes] = await Promise.all([
        api.get<Project>(`/projects/${params.id}`),
        api.get<User[]>('/users')
      ]);
      setProject(projectRes.data);
      const filteredUsers = usersRes.data.filter(u => !u.isSuperAdmin);
      setAllUsers(filteredUsers);
      setUsers(filteredUsers);
    } catch (error: any) {
      toast.error('Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: AddMemberForm) => {
    setIsAdding(true);
    try {
      await api.post(`/projects/${params.id}/members`, data);
      toast.success('Member added successfully!');
      setShowAddForm(false);
      reset();
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to add member');
    } finally {
      setIsAdding(false);
    }
  };

  const [editingMember, setEditingMember] = useState<string | null>(null);
  const [newRole, setNewRole] = useState<string>('');

  const removeMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) return;

    try {
      await api.delete(`/projects/${params.id}/members/${memberId}`);
      toast.success('Member removed successfully!');
      fetchData();
    } catch (error: any) {
      toast.error('Failed to remove member');
    }
  };

  const startEditRole = (member: ProjectMember) => {
    setEditingMember(member.id);
    setNewRole(member.role);
  };

  const saveRoleChange = async (memberId: string) => {
    try {
      await api.patch(`/projects/${params.id}/members/${memberId}`, { role: newRole });
      toast.success('Role updated successfully!');
      setEditingMember(null);
      fetchData();
    } catch (error: any) {
      toast.error('Failed to update role');
    }
  };

  const cancelEdit = () => {
    setEditingMember(null);
    setNewRole('');
  };

  const getRoleBadge = (role: string) => {
    const badges: Record<string, string> = {
      PM: 'badge badge-info',
      SME: 'badge badge-success',
      BH: 'badge badge-warning',
      L1_APPROVER: 'badge bg-purple-100 text-purple-800',
      L2_APPROVER: 'badge bg-purple-100 text-purple-800',
      L3_APPROVER: 'badge bg-purple-100 text-purple-800',
      CONTRACTOR: 'badge bg-orange-100 text-orange-800',
    };
    return badges[role] || 'badge badge-gray';
  };

  if (isLoading) {
    return <div className="p-8"><div className="animate-pulse h-64 bg-gray-200 rounded"></div></div>;
  }

  if (!project) return null;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Team Members</h1>
        <p className="text-gray-600">{project.name}</p>
      </div>

      {/* Role Filter */}
      <div className="mb-6 flex items-center gap-4">
        <label className="text-sm font-medium text-gray-700">Filter by Role:</label>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="input-field w-auto min-w-[200px]"
        >
          <option value="ALL">All Roles</option>
          <option value="CLIENT">Client</option>
          <option value="CONTRACTOR">Contractor</option>
          <option value="CONSULTANT">Consultant</option>
        </select>
        <span className="text-sm text-gray-500">
          Showing {users.length} user{users.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Add Member Form */}
      {showAddForm ? (
        <form onSubmit={handleSubmit(onSubmit)} className="card mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Add Team Member</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">User *</label>
              <select
                {...register('userId', { required: 'User is required' })}
                className="input-field"
                disabled={isAdding}
              >
                <option value="">Select user</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
              {errors.userId && <p className="mt-1 text-sm text-red-600">{errors.userId.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role *</label>
              <select
                {...register('role', { required: 'Role is required' })}
                className="input-field"
                disabled={isAdding}
              >
                <option value="">Select role</option>
                <option value="PM">Project Manager</option>
                <option value="SME">Subject Matter Expert</option>
                <option value="BH">Business Head</option>
                <option value="L1_APPROVER">Level 1 Approver</option>
                <option value="L2_APPROVER">Level 2 Approver</option>
                <option value="L3_APPROVER">Level 3 Approver</option>
                <option value="CONTRACTOR">Contractor</option>
              </select>
              {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>}
            </div>
          </div>
          <div className="flex gap-4">
            <button type="submit" disabled={isAdding} className="btn-primary">
              {isAdding ? 'Adding...' : 'Add Member'}
            </button>
            <button
              type="button"
              onClick={() => { setShowAddForm(false); reset(); }}
              className="btn-secondary"
              disabled={isAdding}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button onClick={() => setShowAddForm(true)} className="btn-primary mb-6">
          <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Member
        </button>
      )}

      {/* Members List */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Current Members</h2>
        {project.members && project.members.length > 0 ? (
          <div className="space-y-3">
            {project.members.map((member: ProjectMember) => (
              <div key={member.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-700 font-semibold text-lg">
                      {member.user?.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{member.user?.name}</p>
                    <p className="text-sm text-gray-500">{member.user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {editingMember === member.id ? (
                    <>
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                        className="input-field py-1 text-sm"
                      >
                        <option value="PM">Project Manager</option>
                        <option value="SME">Subject Matter Expert</option>
                        <option value="BH">Business Head</option>
                        <option value="L1_APPROVER">Level 1 Approver</option>
                        <option value="L2_APPROVER">Level 2 Approver</option>
                        <option value="L3_APPROVER">Level 3 Approver</option>
                        <option value="CONTRACTOR">Contractor</option>
                      </select>
                      <button
                        onClick={() => saveRoleChange(member.id)}
                        className="text-green-600 hover:text-green-700"
                        title="Save"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="text-gray-600 hover:text-gray-700"
                        title="Cancel"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </>
                  ) : (
                    <>
                      <span className={getRoleBadge(member.role)}>
                        {member.role.replace('_', ' ')}
                      </span>
                      <button
                        onClick={() => startEditRole(member)}
                        className="text-primary-600 hover:text-primary-700"
                        title="Change role"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => removeMember(member.id)}
                        className="text-red-600 hover:text-red-700"
                        title="Remove member"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No team members assigned yet</p>
        )}
      </div>
    </div>
  );
}
