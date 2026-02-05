'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { TDSRequest, WorkflowState, TDSDocument } from '@/lib/types';
import { toast } from 'react-toastify';
import authService from '@/lib/auth';

interface ActionForm {
  approved?: boolean;
  comment?: string;
  bypassL3?: boolean;
}

export default function TDSDetailPage() {
  const params = useParams();
  const [tdsRequest, setTdsRequest] = useState<TDSRequest | null>(null);
  const [workflowHistory, setWorkflowHistory] = useState<WorkflowState[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const user = authService.getUser();
    setCurrentUser(user);
  }, []);
  const { register, handleSubmit, reset } = useForm<ActionForm>();

  useEffect(() => {
    if (params.id && params.tdsId) {
      fetchTDSRequest();
    }
  }, [params.id, params.tdsId]);

  const fetchTDSRequest = async () => {
    try {
      const { data } = await api.get(`/projects/${params.id}/tds/${params.tdsId}`);
      setTdsRequest(data.tdsRequest);
      setWorkflowHistory(data.workflowHistory || []);
    } catch (error: any) {
      toast.error('Failed to fetch TDS request');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (endpoint: string, data: ActionForm) => {
    try {
      await api.post(`/projects/${params.id}/tds/${params.tdsId}/${endpoint}`, data);
      toast.success('Action completed successfully!');
      setShowActionModal(false);
      reset();
      fetchTDSRequest();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Action failed');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });

    try {
      await api.post(`/projects/${params.id}/tds/${params.tdsId}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Documents uploaded successfully!');
      fetchTDSRequest();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadRequirements = async () => {
    try {
      const response = await api.get(
        `/projects/${params.id}/tds/${params.tdsId}/requirements-document`,
        { responseType: 'blob' }
      );
      const contentDisposition = response.headers['content-disposition'];
      let filename = (tdsRequest as any).requirementsFileName || 'requirements-document';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^";\n]+)"?/);
        if (match) filename = match[1];
      }
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to download file');
    }
  };


  const openActionModal = (type: string) => {
    setActionType(type);
    setShowActionModal(true);
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      draft: 'badge badge-gray',
      pending_sme: 'badge badge-warning',
      pending_pm: 'badge badge-warning',
      pending_bh: 'badge badge-warning',
      pending_l1_consultant: 'badge badge-warning',
      pending_l2: 'badge badge-warning',
      pending_l1_final: 'badge badge-warning',
      approved_for_contractor: 'badge badge-info',
      contractor_signed: 'badge badge-info',
      documents_uploaded: 'badge badge-info',
      pending_sme_validation: 'badge badge-warning',
      pending_pm_approval: 'badge badge-warning',
      completed: 'badge badge-success',
      rejected: 'badge badge-danger',
    };
    return badges[status] || 'badge badge-gray';
  };

  if (isLoading) {
    return <div className="p-8"><div className="animate-pulse h-64 bg-gray-200 rounded"></div></div>;
  }

  if (!tdsRequest) return null;

  const showActions = () => {
    const status = tdsRequest.currentStatus;
    if (status === 'pending_sme') return { action: 'sme-validate', label: 'Validate' };
    if (status === 'pending_pm') return { action: 'pm-validate', label: 'Validate' };
    if (status === 'pending_bh') return { action: 'bh-action', label: 'Review' };
    if (status === 'pending_l1_consultant') return { action: 'l1-consultant-action', label: 'Review' };
    if (status === 'pending_l2') return { action: 'l2-action', label: 'Review' };
    if (status === 'pending_l1_final') return { action: 'l1-final-action', label: 'Final Approval' };
    if (status === 'approved_for_contractor') return { action: 'contractor-sign', label: 'Sign' };
    if (status === 'pending_sme_validation') return { action: 'documents/sme-validate', label: 'Validate Docs' };
    if (status === 'pending_pm_approval') return { action: 'documents/pm-approve', label: 'Final Approve' };
    return null;
  };

  const actionConfig = showActions();
  
  // Only show action button if current user is the one assigned to take action
  const canTakeAction = currentUser && tdsRequest.currentAssignedTo === currentUser.id;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{tdsRequest.title}</h1>
          <div className="flex items-center gap-3">
            <span className={getStatusBadge(tdsRequest.currentStatus)}>
              {tdsRequest.currentStatus.replace(/_/g, ' ')}
            </span>
            {(tdsRequest as any).bypassL3 && (
              <span className="badge bg-yellow-100 text-yellow-800 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
                L3 BYPASSED
              </span>
            )}
            <span className="text-sm text-gray-500">{tdsRequest.requestNumber}</span>
            <span className="text-sm text-gray-500">Version {tdsRequest.version}</span>
          </div>
        </div>
        {actionConfig && canTakeAction && (
          <button onClick={() => openActionModal(actionConfig.action)} className="btn-primary">
            {actionConfig.label}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Details */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Details</h2>
            <div className="space-y-4">
              {tdsRequest.description && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <p className="text-gray-900 mt-1 whitespace-pre-wrap">{tdsRequest.description}</p>
                </div>
              )}
              {(tdsRequest as any).requirementsFileName && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Requirements Document</label>
                  <div className="mt-2 flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{(tdsRequest as any).requirementsFileName}</p>
                      <p className="text-xs text-gray-500">
                        {((tdsRequest as any).requirementsFileSize / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      onClick={handleDownloadRequirements}
                      className="btn-secondary text-sm"
                    >
                      Download
                    </button>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    📋 Review this document to understand what needs to be uploaded
                  </p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="font-medium text-gray-700">Created By</label>
                  <p className="text-gray-900">{tdsRequest.creator?.name}</p>
                </div>
                <div>
                  <label className="font-medium text-gray-700">Created</label>
                  <p className="text-gray-900">{new Date(tdsRequest.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Documents</h2>
              {tdsRequest.currentStatus === 'contractor_signed' && (
                <label className="btn-primary cursor-pointer">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                  {uploading ? 'Uploading...' : 'Upload Documents'}
                </label>
              )}
            </div>
            {tdsRequest.documents && tdsRequest.documents.length > 0 ? (
              <div className="space-y-2">
                {tdsRequest.documents.map((doc: TDSDocument) => (
                  <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{doc.fileName}</p>
                        <p className="text-xs text-gray-500">
                          v{doc.version} • {(doc.fileSize / 1024).toFixed(1)} KB • {new Date(doc.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-700">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No documents uploaded yet</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div>
          <div className="card">
            <h3 className="font-bold mb-4">Workflow History</h3>
            {workflowHistory.length > 0 ? (
              <div className="space-y-4">
                {workflowHistory.map((state) => (
                  <div key={state.id} className="border-l-2 border-primary-500 pl-4">
                    <p className="text-sm font-medium text-gray-900">{state.action.toUpperCase()}</p>
                    <p className="text-xs text-gray-500">
                      by {state.actor?.name} ({state.actorRole})
                    </p>
                    <p className="text-xs text-gray-500">{new Date(state.createdAt).toLocaleString()}</p>
                    {state.comment && (
                      <p className="text-xs text-gray-600 mt-1 italic">"{state.comment}"</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No history yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Action Modal */}
      {showActionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4">Action Required</h3>
            <form onSubmit={handleSubmit((data) => handleAction(actionType, data))}>
              {actionType !== 'pm-validate' && actionType !== 'contractor-sign' && actionType !== 'documents/pm-approve' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Decision *</label>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input type="radio" {...register('approved')} value="true" className="mr-2" />
                      Approve
                    </label>
                    <label className="flex items-center">
                      <input type="radio" {...register('approved')} value="false" className="mr-2" />
                      Reject
                    </label>
                  </div>
                </div>
              )}
              
              {/* L3 Bypass Checkbox - Only for L2 Action */}
              {actionType === 'l2-action' && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <label className="flex items-start cursor-pointer">
                    <input 
                      type="checkbox" 
                      {...register('bypassL3')} 
                      className="mt-1 mr-3 h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-900">Bypass L3 Approval</span>
                      <p className="text-xs text-gray-600 mt-1">
                        Check this box to skip L3 approval and proceed directly to L1 Final Approval. 
                        This action will be recorded in the audit trail.
                      </p>
                    </div>
                  </label>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Comment</label>
                <textarea {...register('comment')} rows={4} className="input-field" placeholder="Add your comment..." />
              </div>
              <div className="flex gap-4">
                <button type="submit" className="btn-primary">Submit</button>
                <button type="button" onClick={() => { setShowActionModal(false); reset(); }} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
