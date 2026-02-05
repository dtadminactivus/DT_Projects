'use client';

import { useEffect, useState } from 'react';
import { authService } from '@/lib/auth';
import api from '@/lib/api';
import { Project } from '@/lib/types';
import Link from 'next/link';
import { toast } from 'react-toastify';
import PMDashboard from '@/components/dashboard/PMDashboard';
import SMEDashboard from '@/components/dashboard/SMEDashboard';
import ClientDashboard from '@/components/dashboard/ClientDashboard';

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const user = authService.getUser();

  useEffect(() => {
    fetchUserRole();
  }, []);

  const fetchUserRole = async () => {
    try {
      // Get user's primary role from their project memberships
      const { data: memberships } = await api.get('/users/me/role').catch(() => ({ data: null }));
      
      if (memberships?.role) {
        setUserRole(memberships.role);
      } else {
        // Fallback: determine role from user object or default
        setUserRole(user?.isSuperAdmin ? 'SUPER_ADMIN' : 'CLIENT');
      }
    } catch (error) {
      console.error('Role fetch error:', error);
      setUserRole('CLIENT');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Show role-specific dashboard
  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  // Super Admin gets the default comprehensive dashboard
  if (user?.isSuperAdmin) {
    return <DefaultDashboard />;
  }

  // Role-based dashboard segregation (TDS018)
  if (userRole === 'PM') {
    return <PMDashboard />;
  }
  
  if (userRole === 'SME') {
    return <SMEDashboard />;
  }
  
  if (userRole === 'CLIENT' || userRole === 'CONTRACTOR' || !userRole) {
    return <ClientDashboard />;
  }

  // Default fallback
  return <ClientDashboard />;
}

// Default comprehensive dashboard for Super Admin
function DefaultDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const user = authService.getUser();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data } = await api.get<Project[]>('/projects');
      setProjects(data);
    } catch (error: any) {
      toast.error('Failed to fetch projects');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      draft: 'badge badge-gray',
      active: 'badge badge-success',
      completed: 'badge badge-info',
      archived: 'badge badge-warning',
    };
    return badges[status] || 'badge badge-gray';
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user?.name}!</p>
      </div>

      {/* Pending Activation Alert for Super Admin */}
      {user?.isSuperAdmin && projects.filter((p: any) => p.status === 'pending_activation').length > 0 && (
        <div className="mb-6 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm text-yellow-700">
                <span className="font-medium">{projects.filter((p: any) => p.status === 'pending_activation').length} project(s)</span> pending your activation approval.
              </p>
            </div>
            <div className="ml-auto pl-3">
              <Link href="/projects/pending-activation" className="text-sm font-medium text-yellow-700 hover:text-yellow-600 underline">
                Review Now →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Projects</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{projects.length}</p>
            </div>
            <div className="p-3 bg-primary-100 rounded-lg">
              <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Projects</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {projects.filter(p => p.status === 'active').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {user?.isSuperAdmin && (
          <div className="card">
            <Link href="/projects/pending-activation" className="flex items-center justify-between cursor-pointer hover:bg-gray-50 -m-6 p-6 rounded-lg transition">
              <div>
                <p className="text-sm text-gray-600">Pending Activation</p>
                <p className="text-3xl font-bold text-yellow-600 mt-1">
                  {projects.filter((p: any) => p.status === 'pending_activation').length}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </Link>
          </div>
        )}

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {projects.filter(p => p.status === 'completed').length}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Projects */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Your Projects</h2>
          <Link href="/projects" className="text-primary-600 hover:text-primary-700 font-medium">
            View All →
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="card text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No projects yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              {user?.isSuperAdmin
                ? 'Get started by creating a new project.'
                : 'Projects you have access to will appear here.'}
            </p>
            {user?.isSuperAdmin && (
              <div className="mt-6">
                <Link href="/projects/new" className="btn-primary">
                  Create Project
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => {
              const startDate = project.startDate ? new Date(project.startDate) : null;
              const endDate = project.endDate ? new Date(project.endDate) : null;
              const now = new Date();
              
              let progress = 0;
              let daysRemaining = 0;
              
              if (startDate && endDate) {
                const total = endDate.getTime() - startDate.getTime();
                const elapsed = now.getTime() - startDate.getTime();
                progress = Math.min(Math.max((elapsed / total) * 100, 0), 100);
                daysRemaining = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              }

              return (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <div className="card hover:shadow-lg transition-shadow cursor-pointer h-full">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{project.name}</h3>
                        <p className="text-sm text-gray-500">{project.projectCode}</p>
                      </div>
                      <span className={
                        project.status === 'active' ? 'badge bg-green-100 text-green-800' :
                        project.status === 'pending_activation' ? 'badge bg-yellow-100 text-yellow-800' :
                        project.status === 'rejected' ? 'badge bg-red-100 text-red-800' :
                        project.status === 'completed' ? 'badge bg-blue-100 text-blue-800' :
                        project.status === 'archived' ? 'badge bg-gray-100 text-gray-800' :
                        'badge badge-gray'
                      }>
                        {project.status === 'pending_activation' ? 'Pending Activation' :
                         project.status === 'rejected' ? 'Rejected' :
                         project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                      </span>
                    </div>

                    {project.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{project.description}</p>
                    )}

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center text-sm">
                        <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="text-gray-600">Client: </span>
                        <span className="ml-1 font-medium text-gray-900">{project.client?.name || 'N/A'}</span>
                      </div>

                      {startDate && endDate && (
                        <>
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center">
                              <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span className="text-gray-600">{startDate.toLocaleDateString()}</span>
                            </div>
                            <span className="text-gray-400">→</span>
                            <span className="text-gray-600">{endDate.toLocaleDateString()}</span>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                              <span>Progress</span>
                              <span className="font-medium">
                                {daysRemaining > 0 ? `${daysRemaining} days left` : 'Overdue'}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full transition-all ${
                                  progress >= 100 ? 'bg-red-500' :
                                  progress >= 75 ? 'bg-yellow-500' :
                                  'bg-primary-600'
                                }`}
                                style={{ width: `${Math.min(progress, 100)}%` }}
                              />
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="pt-3 border-t border-gray-200">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Created {new Date(project.createdAt).toLocaleDateString()}</span>
                        <span className="text-primary-600 font-medium hover:text-primary-700">
                          View Details →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
