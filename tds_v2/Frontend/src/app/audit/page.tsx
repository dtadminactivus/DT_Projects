'use client';

import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import { AuditLog } from '@/lib/types';
import { toast } from 'react-toastify';
import { authService } from '@/lib/auth';

export default function AuditPage() {
  const searchParams = useSearchParams();
  const projectId = searchParams.get('projectId');
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    entityType: '',
    action: '',
    startDate: '',
    endDate: ''
  });
  const hasFetched = useRef(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    setCurrentUser(authService.getUser());
  }, []);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchLogs();
    }
  }, []);

  useEffect(() => {
    if (hasFetched.current) {
      fetchLogs();
    }
  }, [projectId, filters]);

  const fetchLogs = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (filters.entityType) params.append('entityType', filters.entityType);
      if (filters.action) params.append('action', filters.action);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      let url = projectId
        ? `/projects/${projectId}/audit?${params.toString()}`
        : `/audit/system/all?${params.toString()}`;

      const { data } = await api.get(url);
      setLogs(data.logs || []);
    } catch (error: any) {
      console.error('Failed to fetch audit logs:', error);
      toast.error('Failed to fetch audit logs');
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getActionBadge = (action: string) => {
    const badges: Record<string, string> = {
      create: 'bg-green-100 text-green-800',
      update: 'bg-blue-100 text-blue-800',
      delete: 'bg-red-100 text-red-800',
      approve: 'bg-green-100 text-green-800',
      approved: 'bg-green-100 text-green-800',
      reject: 'bg-red-100 text-red-800',
      rejected: 'bg-red-100 text-red-800',
      login: 'bg-blue-100 text-blue-800',
      invite_user: 'bg-purple-100 text-purple-800',
      submitted: 'bg-yellow-100 text-yellow-800',
    };
    return badges[action?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return <div className="p-8"><div className="animate-pulse h-64 bg-gray-200 rounded"></div></div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Audit Logs</h1>
        <p className="text-gray-600">
          {projectId ? 'Project audit trail' : 'System-wide audit trail'}
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <h2 className="text-lg font-bold mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Entity Type</label>
            <select
              value={filters.entityType}
              onChange={(e) => setFilters({ ...filters, entityType: e.target.value })}
              className="input-field"
            >
              <option value="">All</option>
              <option value="user">User</option>
              <option value="project">Project</option>
              <option value="project_workflow">Workflow</option>
              <option value="tds_request">TDS Request</option>
              <option value="tds_document">Document</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Action</label>
            <select
              value={filters.action}
              onChange={(e) => setFilters({ ...filters, action: e.target.value })}
              className="input-field"
            >
              <option value="">All</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="submitted">Submitted</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Logs */}
      <div className="card">
        {logs.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No audit logs found</p>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getActionBadge(log.action)}`}>
                        {log.action}
                      </span>
                      <span className="text-sm text-gray-500">{log.entityType}</span>
                    </div>
                    <p className="text-sm text-gray-900 mb-2">
                      <span className="font-medium">{log.user?.name}</span>
                      {log.userRole && <span className="text-gray-500"> as {log.userRole}</span>}
                    </p>
                    {log.details?.description && (
                      <p className="text-sm text-gray-700 mb-2">{log.details.description}</p>
                    )}
                    {log.details && (
                      <details className="text-xs text-gray-600 mt-2">
                        <summary className="cursor-pointer hover:text-primary-600">View technical details</summary>
                        <div className="mt-2 p-3 bg-gray-50 rounded border border-gray-200">
                          <pre className="text-xs overflow-auto whitespace-pre-wrap">{JSON.stringify(log.details, null, 2)}</pre>
                        </div>
                      </details>
                    )}
                  </div>
                  <div className="text-right text-xs text-gray-500">
                    <p>{new Date(log.createdAt).toLocaleDateString()}</p>
                    <p>{new Date(log.createdAt).toLocaleTimeString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
