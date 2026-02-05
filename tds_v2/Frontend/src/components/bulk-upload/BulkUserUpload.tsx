'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { toast } from 'react-toastify';

interface UploadResult {
  success: Array<{
    row: number;
    email: string;
    name: string;
    role: string;
  }>;
  failed: Array<{
    row: number;
    email: string;
    error: string;
  }>;
  total: number;
}

export default function BulkUserUpload({ onComplete }: { onComplete?: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [showResults, setShowResults] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadResult(null);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await api.get('/users/bulk-upload-template', {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'user_bulk_upload_template.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Template downloaded successfully');
    } catch (error) {
      toast.error('Failed to download template');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file to upload');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post('/users/bulk-upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setUploadResult(data.results);
      setShowResults(true);
      
      if (data.results.success.length > 0) {
        toast.success(`Successfully created ${data.results.success.length} user(s)`);
      }
      
      if (data.results.failed.length > 0) {
        toast.warning(`${data.results.failed.length} user(s) failed to create`);
      }

      if (onComplete && data.results.success.length > 0) {
        onComplete();
      }

      // Reset file input
      setFile(null);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to upload users');
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setUploadResult(null);
    setShowResults(false);
  };

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">📋 Bulk Upload Instructions</h3>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Download the Excel template below</li>
          <li>Fill in user details (Name, Email, Role, and optional Password)</li>
          <li>Upload the completed file</li>
          <li>Review the results and fix any errors if needed</li>
        </ol>
        <div className="mt-3">
          <p className="text-xs text-blue-700 font-medium">Valid Roles:</p>
          <p className="text-xs text-blue-700">CLIENT, PM, SME, BH, L1_APPROVER, L2_APPROVER, CONTRACTOR</p>
        </div>
      </div>

      {/* Template Download */}
      <div className="flex justify-center">
        <button
          onClick={handleDownloadTemplate}
          className="btn bg-green-600 hover:bg-green-700 text-white"
        >
          <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Download Template
        </button>
      </div>

      {/* File Upload */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
        <div className="text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <div className="mt-4">
            <label htmlFor="file-upload" className="cursor-pointer">
              <span className="btn-primary">
                Select File
              </span>
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {file && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-900">{file.name}</p>
                <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            )}
          </div>
          <p className="mt-2 text-xs text-gray-500">Excel or CSV files up to 5MB</p>
        </div>
      </div>

      {/* Upload Button */}
      <div className="flex gap-3 justify-center">
        {file && (
          <>
            <button
              onClick={handleUpload}
              disabled={isUploading}
              className="btn-primary disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Uploading...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Upload Users
                </>
              )}
            </button>
            <button
              onClick={handleReset}
              className="btn bg-gray-200 text-gray-700 hover:bg-gray-300"
            >
              Reset
            </button>
          </>
        )}
      </div>

      {/* Results */}
      {showResults && uploadResult && (
        <div className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card text-center">
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{uploadResult.total}</p>
            </div>
            <div className="card text-center">
              <p className="text-sm text-gray-600">Success</p>
              <p className="text-2xl font-bold text-green-600">{uploadResult.success.length}</p>
            </div>
            <div className="card text-center">
              <p className="text-sm text-gray-600">Failed</p>
              <p className="text-2xl font-bold text-red-600">{uploadResult.failed.length}</p>
            </div>
          </div>

          {/* Success List */}
          {uploadResult.success.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-green-900 mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Successfully Created Users
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {uploadResult.success.map((user, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-green-50 rounded">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-600">{user.email}</p>
                    </div>
                    <span className="badge bg-green-100 text-green-800">{user.role}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Failed List */}
          {uploadResult.failed.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-red-900 mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                Failed Users
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {uploadResult.failed.map((user, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-red-50 rounded">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Row {user.row}: {user.email}</p>
                      <p className="text-xs text-red-600">{user.error}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
