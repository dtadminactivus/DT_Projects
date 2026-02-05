'use client';

import { useState } from 'react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

// TDS017: Bulk User Upload Component
export default function BulkUserUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.csv')) {
        toast.error('Please upload a CSV file');
        return;
      }
      setFile(selectedFile);
      setResults(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/users/bulk-upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setResults(response.data.results);
      
      if (response.data.results.successful > 0) {
        toast.success(`Successfully uploaded ${response.data.results.successful} users`);
      }
      
      if (response.data.results.failed > 0) {
        toast.error(`${response.data.results.failed} users failed to upload`);
      }

      // Clear file after successful upload
      if (response.data.results.failed === 0) {
        setFile(null);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to upload users');
    } finally {
      setIsUploading(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      const response = await api.get('/users/bulk-upload/template', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'bulk_upload_template.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Template downloaded');
    } catch (error) {
      toast.error('Failed to download template');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Bulk User Upload</h3>
      
      <div className="space-y-4">
        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Instructions:</h4>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>Download the CSV template</li>
            <li>Fill in user details (name, email, role, phone, designation)</li>
            <li>Required fields: name, email, role</li>
            <li>Upload the completed CSV file</li>
          </ul>
        </div>

        {/* Download Template Button */}
        <button
          onClick={downloadTemplate}
          className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
        >
          📥 Download CSV Template
        </button>

        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload CSV File
          </label>
          <div className="flex items-center space-x-3">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              disabled={isUploading}
            />
            <button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isUploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
          {file && (
            <p className="mt-2 text-sm text-gray-600">
              Selected: {file.name}
            </p>
          )}
        </div>

        {/* Results */}
        {results && (
          <div className="mt-4 p-4 border rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Upload Results:</h4>
            <div className="space-y-2">
              <p className="text-sm">
                <span className="text-green-600 font-medium">✓ Successful:</span> {results.successful}
              </p>
              <p className="text-sm">
                <span className="text-red-600 font-medium">✗ Failed:</span> {results.failed}
              </p>
              
              {results.errors && results.errors.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-gray-700 mb-2">Errors:</p>
                  <div className="bg-red-50 border border-red-200 rounded p-3 max-h-40 overflow-y-auto">
                    {results.errors.map((error: string, index: number) => (
                      <p key={index} className="text-xs text-red-700 mb-1">
                        {error}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
