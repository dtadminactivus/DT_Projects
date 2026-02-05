'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { toast } from 'react-toastify';
import { authService } from '@/lib/auth';

interface Project {
  id: string;
  name: string;
  projectCode: string;
  description?: string;
  status: string;
  activationStatus?: string;
  rejectionReason?: string;
  createdAt: string;
  client?: { id: string; name: string; email: string };
  createdBy?: { id: string; name: string; email: string };
  contractor?: { id: string; name: string; email: string };
}

export default function PendingActivationPage() {
  const router = useRouter();
  const user = authService.getUser();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actioningProjectId, setActioningProjectId] = useState<string | null>(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectProjectId, setRejectProjectId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    if (!user?.isSuperAdmin) {
      toast.error('Access denied. Super Admin only.');
      router.push('/dashboard');
      return;
    }
    fetchPendingProjects();
  }, []);

  const fetchPendingProjects = async () => {
    try {
      const { data } = await api.get<Project[]>('/projects/pending/activation');
      setProjects(data);
    } catch (error: any) {
      toast.error('Failed to fetch pending projects');
    } finally {
      setIsLoading(false);
    }
  };

  const handleActivate = async (projectId: string) => {
    if (!confirm('Are you sure you want to activate this project?')) {
      return;
    }

    setActioningProjectId(projectId);
    try {
      await api.post(`/projects/${projectId}/activate`);
      toast.success('Project activated successfully!');
      fetchPendingProjects();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to activate project');
    } finally {
      setActioningProjectId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setActioningProjectId(rejectProjectId);
    try {
      await api.post(`/projects/${rejectProjectId}/reject`, {
        rejectionReason
      });
      toast.success('Project rejected');
      setRejectModalOpen(false);
      setRejectionReason('');
      setRejectProjectId(null);
      fetchPendingProjects();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to reject project');
    } finally {
      setActioningProjectId(null);
    }
  };

  const openRejectModal = (projectId: string) => {
    setRejectProjectId(projectId);
    setRejectModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Projects Pending Activation</h1>
        <p className="text-gray-600">
          Review and activate or reject projects created by clients
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="card text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No pending projects</h3>
          <p className="mt-1 text-sm text-gray-500">
            All projects have been reviewed
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {projects.map((project) => (
            <div key={project.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <h3 className="text-xl font-semibold text-gray-900 mr-3">{project.name}</h3>
                    <span className="badge bg-yellow-100 text-yellow-800">Pending Activation</span>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">Code: {project.projectCode}</p>
                  
                  {project.description && (
                    <p className="text-gray-700 mb-4">{project.description}</p>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-sm">
                    <div>
                      <span className="text-gray-600">Created by:</span>
                      <p className="font-medium text-gray-900">{project.createdBy?.name}</p>
                      <p className="text-gray-500 text-xs">{project.createdBy?.email}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Client:</span>
                      <p className="font-medium text-gray-900">{project.client?.name || 'N/A'}</p>
                      <p className="text-gray-500 text-xs">{project.client?.email || ''}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Contractor:</span>
                      <p className="font-medium text-gray-900">{project.contractor?.name || 'N/A'}</p>
                      <p className="text-gray-500 text-xs">{project.contractor?.email || ''}</p>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500">
                    Created on {new Date(project.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="ml-6 flex gap-3">
                  <button
                    onClick={() => handleActivate(project.id)}
                    disabled={actioningProjectId === project.id}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actioningProjectId === project.id ? 'Activating...' : 'Activate'}
                  </button>
                  <button
                    onClick={() => openRejectModal(project.id)}
                    disabled={actioningProjectId === project.id}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rejection Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject Project</h3>
            <p className="text-sm text-gray-600 mb-4">
              Please provide a reason for rejecting this project. The client will be notified.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 mb-4"
              rows={4}
              placeholder="Enter rejection reason..."
              autoFocus
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setRejectModalOpen(false);
                  setRejectionReason('');
                  setRejectProjectId(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectionReason.trim() || actioningProjectId === rejectProjectId}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {actioningProjectId === rejectProjectId ? 'Rejecting...' : 'Reject Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
