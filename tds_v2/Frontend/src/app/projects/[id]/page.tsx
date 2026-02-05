'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Project, ProjectMember } from '@/lib/types';
import { toast } from 'react-toastify';
import Link from 'next/link';
import { authService } from '@/lib/auth';
import Breadcrumbs from '@/components/Breadcrumbs';

interface WorkflowStatus {
  currentStatus: string;
  statusDisplayName: string;
  pendingWith: {
    userId: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    roleDisplayName: string;
  } | null;
  pendingDuration: string | null;
  nextAction: string;
  canApprove: boolean;
  canReject: boolean;
  isCurrentUserPending: boolean;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [workflowStatus, setWorkflowStatus] = useState<WorkflowStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const hasFetched = useRef(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const user = authService.getUser();
    setCurrentUser(user);
  }, []);

  useEffect(() => {
    if (params.id && !hasFetched.current) {
      hasFetched.current = true;
      fetchProject();
      fetchWorkflowStatus();
    }
  }, [params.id]);

  const fetchProject = async () => {
    try {
      const { data } = await api.get<Project>(`/projects/${params.id}`);
      setProject(data);
    } catch (error: any) {
      toast.error('Failed to fetch project details');
      router.push('/projects');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWorkflowStatus = async () => {
    try {
      const { data } = await api.get(`/projects/${params.id}/workflow-status`);
      setWorkflowStatus(data);
    } catch (error) {
      console.error('Failed to fetch workflow status:', error);
    }
  };

  const handleSubmitForApproval = async () => {
    try {
      setActionLoading(true);
      await api.post(`/projects/${params.id}/workflow/submit`);
      toast.success('Project submitted for approval!');
      fetchProject();
      fetchWorkflowStatus();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to submit');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      setActionLoading(true);
      await api.post(`/projects/${params.id}/workflow/approve`, { comments: '' });
      toast.success('Approved successfully!');
      fetchProject();
      fetchWorkflowStatus();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to approve');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    try {
      setActionLoading(true);
      await api.post(`/projects/${params.id}/workflow/reject`, { reason: rejectReason });
      toast.success('Rejected successfully');
      setShowRejectModal(false);
      setRejectReason('');
      fetchProject();
      fetchWorkflowStatus();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to reject');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    if (status.includes('REJECTED')) return 'bg-red-100 text-red-800 border-red-200';
    if (status.includes('COMPLETED')) return 'bg-green-100 text-green-800 border-green-200';
    if (status.includes('APPROVED') || status === 'ACTIVATED') return 'bg-blue-100 text-blue-800 border-blue-200';
    if (status.includes('PENDING')) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getRoleBadge = (role: string) => {
    const badges: Record<string, string> = {
      'CL_L1': 'bg-purple-100 text-purple-800',
      'CL_L2': 'bg-purple-100 text-purple-800',
      'CL_L3': 'bg-purple-100 text-purple-800',
      'CS_L1': 'bg-teal-100 text-teal-800',
      'CS_L2': 'bg-teal-100 text-teal-800',
      'CS_L3': 'bg-teal-100 text-teal-800',
      'CR_L1': 'bg-orange-100 text-orange-800',
      'CR_L2': 'bg-orange-100 text-orange-800',
      'CR_L3': 'bg-orange-100 text-orange-800',
      'PM': 'bg-blue-100 text-blue-800',
      'SME': 'bg-green-100 text-green-800',
      'BH': 'bg-yellow-100 text-yellow-800',
    };
    return badges[role] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="p-8">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Projects', href: '/projects' },
          { label: project.name }
        ]}
      />

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
            </div>
            <p className="text-gray-600">{project.projectCode}</p>
          </div>
          
          {/* Submit for Approval button - only show if CREATED status */}
          {workflowStatus?.currentStatus === 'CREATED' && currentUser?.isSuperAdmin && (
            <button
              onClick={handleSubmitForApproval}
              disabled={actionLoading}
              className="bg-primary-600 text-white py-2 px-6 rounded-lg hover:bg-primary-700 disabled:opacity-50 font-medium"
            >
              {actionLoading ? 'Submitting...' : 'Submit for Approval'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Workflow Status Card */}
          <div className="card border-2 border-primary-200 bg-primary-50">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              Workflow Status
            </h2>
            
            {workflowStatus && (
              <div className="space-y-4">
                {/* Current Status */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Current Status</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(workflowStatus.currentStatus)}`}>
                    {workflowStatus.statusDisplayName}
                  </span>
                </div>

                {/* Pending With - Only show if there's someone pending */}
                {workflowStatus.pendingWith && (
                  <div className="bg-white p-4 rounded-lg border border-yellow-200">
                    <div className="flex items-center gap-2 mb-3">
                      <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-semibold text-yellow-700">Pending With</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-gray-500">Name</p>
                        <p className="font-medium text-gray-900">{workflowStatus.pendingWith.name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Role</p>
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getRoleBadge(workflowStatus.pendingWith.role)}`}>
                          {workflowStatus.pendingWith.roleDisplayName}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="text-sm text-gray-700">{workflowStatus.pendingWith.email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Phone</p>
                        <p className="text-sm text-gray-700">{workflowStatus.pendingWith.phone}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-gray-500">Pending Since</p>
                        <p className="text-sm font-medium text-orange-600">{workflowStatus.pendingDuration}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Next Action */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Next Action</span>
                  <span className="text-sm text-gray-600">{workflowStatus.nextAction}</span>
                </div>

                {/* Action Buttons - Only visible to the person who needs to act */}
                {workflowStatus.isCurrentUserPending && (
                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <button
                      onClick={handleApprove}
                      disabled={actionLoading}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium"
                    >
                      {actionLoading ? 'Processing...' : 'Approve'}
                    </button>
                    <button
                      onClick={() => setShowRejectModal(true)}
                      disabled={actionLoading}
                      className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50 font-medium"
                    >
                      Reject
                    </button>
                  </div>
                )}
                
                {/* Show disabled buttons for others to see the workflow */}
                {!workflowStatus.isCurrentUserPending && workflowStatus.pendingWith && (
                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <button
                      disabled
                      className="flex-1 bg-gray-300 text-gray-500 py-2 px-4 rounded-lg cursor-not-allowed font-medium"
                      title={`Waiting for ${workflowStatus.pendingWith.name} to approve`}
                    >
                      Approve
                    </button>
                    <button
                      disabled
                      className="flex-1 bg-gray-300 text-gray-500 py-2 px-4 rounded-lg cursor-not-allowed font-medium"
                      title={`Waiting for ${workflowStatus.pendingWith.name} to take action`}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Link
                href={`/projects/${project.id}/tds`}
                className="flex flex-col items-center justify-center p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all hover:shadow-md"
              >
                <svg className="w-8 h-8 text-primary-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span className="text-sm font-medium text-gray-900">TDS Requests</span>
              </Link>

              <Link
                href={`/projects/${project.id}/members`}
                className="flex flex-col items-center justify-center p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all hover:shadow-md"
              >
                <svg className="w-8 h-8 text-primary-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <span className="text-sm font-medium text-gray-900">Stakeholders</span>
              </Link>

              <Link
                href={`/projects/${project.id}/resources`}
                className="flex flex-col items-center justify-center p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all hover:shadow-md"
              >
                <svg className="w-8 h-8 text-primary-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm font-medium text-gray-900">Documents</span>
              </Link>

              <Link
                href={`/audit?projectId=${project.id}`}
                className="flex flex-col items-center justify-center p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all hover:shadow-md"
              >
                <svg className="w-8 h-8 text-primary-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span className="text-sm font-medium text-gray-900">Audit Logs</span>
              </Link>
            </div>
          </div>

          {/* Project Details */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Project Details</h2>
            <div className="space-y-4">
              {project.description && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <p className="text-gray-900 mt-1">{project.description}</p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4">
                {project.function && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Function</label>
                    <p className="text-gray-900 mt-1">{project.function}</p>
                  </div>
                )}
                {project.industryType && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Industry Type</label>
                    <p className="text-gray-900 mt-1">{project.industryType}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {project.startDate && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Start Date</label>
                    <p className="text-gray-900 mt-1">
                      {new Date(project.startDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
                {project.endDate && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">End Date</label>
                    <p className="text-gray-900 mt-1">
                      {new Date(project.endDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Created</label>
                <p className="text-gray-900 mt-1">
                  {new Date(project.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Stakeholders</h2>
              {currentUser?.isSuperAdmin && (
                <Link
                  href={`/projects/${project.id}/members`}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  Manage →
                </Link>
              )}
            </div>
            {project.members && project.members.length > 0 ? (
              <div className="space-y-3">
                {project.members.map((member: ProjectMember) => (
                  <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-primary-700 font-semibold">
                          {member.user?.name?.charAt(0) || 'U'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{member.user?.name}</p>
                        <p className="text-sm text-gray-500">{member.user?.email}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getRoleBadge(member.role)}`}>
                      {member.role.replace(/_/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No stakeholders assigned yet</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stakeholder Summary */}
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">Stakeholder Groups</h3>
            <div className="space-y-4">
              {/* Client Group */}
              <div className="p-3 bg-purple-50 rounded-lg">
                <h4 className="font-semibold text-purple-800 text-sm mb-2">Client (CL)</h4>
                <div className="space-y-1 text-xs">
                  {project.members?.filter((m: ProjectMember) => m.role.startsWith('CL_')).map((m: ProjectMember) => (
                    <div key={m.id} className="flex justify-between">
                      <span className="text-gray-600">{m.role.replace('_', ' ')}</span>
                      <span className="text-gray-900">{m.user?.name || 'Not assigned'}</span>
                    </div>
                  ))}
                  {!project.members?.some((m: ProjectMember) => m.role.startsWith('CL_')) && (
                    <p className="text-gray-500">No client stakeholders assigned</p>
                  )}
                </div>
              </div>

              {/* Consultant Group */}
              <div className="p-3 bg-teal-50 rounded-lg">
                <h4 className="font-semibold text-teal-800 text-sm mb-2">Consultant (CS)</h4>
                <div className="space-y-1 text-xs">
                  {project.members?.filter((m: ProjectMember) => m.role.startsWith('CS_') || ['PM', 'SME', 'BH'].includes(m.role)).map((m: ProjectMember) => (
                    <div key={m.id} className="flex justify-between">
                      <span className="text-gray-600">{m.role.replace('_', ' ')}</span>
                      <span className="text-gray-900">{m.user?.name || 'Not assigned'}</span>
                    </div>
                  ))}
                  {!project.members?.some((m: ProjectMember) => m.role.startsWith('CS_') || ['PM', 'SME', 'BH'].includes(m.role)) && (
                    <p className="text-gray-500">No consultant stakeholders assigned</p>
                  )}
                </div>
              </div>

              {/* Contractor Group */}
              <div className="p-3 bg-orange-50 rounded-lg">
                <h4 className="font-semibold text-orange-800 text-sm mb-2">Contractor (CR)</h4>
                <div className="space-y-1 text-xs">
                  {project.members?.filter((m: ProjectMember) => m.role.startsWith('CR_')).map((m: ProjectMember) => (
                    <div key={m.id} className="flex justify-between">
                      <span className="text-gray-600">{m.role.replace('_', ' ')}</span>
                      <span className="text-gray-900">{m.user?.name || 'Not assigned'}</span>
                    </div>
                  ))}
                  {!project.members?.some((m: ProjectMember) => m.role.startsWith('CR_')) && (
                    <p className="text-gray-500">No contractor stakeholders assigned</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Project Info */}
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">Project Info</h3>
            <div className="space-y-3">
              {project.createdBy && (
                <div>
                  <label className="text-xs font-medium text-gray-500">Created By</label>
                  <p className="text-sm text-gray-900 mt-1">{project.createdBy.name}</p>
                </div>
              )}
              {project.activatedAt && (
                <>
                  <div>
                    <label className="text-xs font-medium text-gray-500">Activated At</label>
                    <p className="text-sm text-gray-900 mt-1">{new Date(project.activatedAt).toLocaleString()}</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Reject Workflow Step</h3>
            <p className="text-sm text-gray-600 mb-4">Please provide a reason for rejection:</p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg resize-none h-32"
              placeholder="Enter rejection reason..."
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                }}
                className="flex-1 py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoading || !rejectReason.trim()}
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {actionLoading ? 'Rejecting...' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
