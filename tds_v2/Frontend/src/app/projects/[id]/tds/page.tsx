'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { TDSRequest } from '@/lib/types';
import { toast } from 'react-toastify';

export default function TDSListPage() {
  const params = useParams();
  const [tdsRequests, setTdsRequests] = useState<TDSRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchTDSRequests();
    }
  }, [params.id]);

  const fetchTDSRequests = async () => {
    try {
      const { data } = await api.get(`/projects/${params.id}/tds`);
      setTdsRequests(data);
    } catch (error: any) {
      toast.error('Failed to fetch TDS requests');
    } finally {
      setIsLoading(false);
    }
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

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">TDS Requests</h1>
          <p className="text-gray-600">Manage TDS requests for this project</p>
        </div>
        <Link href={`/projects/${params.id}/tds/new`} className="btn-primary">
          <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create TDS Request
        </Link>
      </div>

      {tdsRequests.length === 0 ? (
        <div className="card text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No TDS requests yet</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by creating a new TDS request.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tdsRequests.map((request) => (
            <Link
              key={request.id}
              href={`/projects/${params.id}/tds/${request.id}`}
              className="block card hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{request.title}</h3>
                    <span className={getStatusBadge(request.currentStatus)}>
                      {request.currentStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mb-2">{request.requestNumber}</p>
                  {request.description && (
                    <p className="text-sm text-gray-600">{request.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                    <span>Created: {new Date(request.createdAt).toLocaleDateString()}</span>
                    <span>Version: {request.version}</span>
                    {request.completedAt && (
                      <span>Completed: {new Date(request.completedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
