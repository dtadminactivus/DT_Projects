'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { toast } from 'react-toastify';

interface CreateTDSForm {
  title: string;
  description: string;
}

export default function CreateTDSPage() {
  const params = useParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<CreateTDSForm>();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/jpg',
      'image/png'
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PDF, Excel, Word, PowerPoint, and image files are allowed');
      return;
    }

    // Validate file size (50MB max)
    if (file.size > 50 * 1024 * 1024) {
      toast.error('File size must be less than 50MB');
      return;
    }

    setSelectedFile(file);
  };

  const onSubmit = async (data: CreateTDSForm) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      if (data.description) {
        formData.append('description', data.description);
      }
      if (selectedFile) {
        formData.append('requirementsFile', selectedFile);
      }

      const response = await api.post(`/projects/${params.id}/tds`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      toast.success('TDS request created successfully!');
      router.push(`/projects/${params.id}/tds/${response.data.tdsRequest.id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create TDS request');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create TDS Request</h1>
        <p className="text-gray-600">Fill in the details to create a new TDS request</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Title *
          </label>
          <input
            id="title"
            type="text"
            {...register('title', { required: 'Title is required' })}
            className="input-field"
            placeholder="Enter TDS request title"
            disabled={isLoading}
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description (Optional)
          </label>
          <textarea
            id="description"
            {...register('description')}
            rows={6}
            className="input-field"
            placeholder="Enter detailed description or requirements for the contractor"
            disabled={isLoading}
          />
          <p className="mt-1 text-sm text-gray-500">
            Describe what the contractor needs to provide or upload
          </p>
        </div>

        <div>
          <label htmlFor="requirementsFile" className="block text-sm font-medium text-gray-700 mb-2">
            Requirements Document (Optional)
          </label>
          <input
            id="requirementsFile"
            type="file"
            accept=".pdf,.xlsx,.xls,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png"
            onChange={handleFileSelect}
            disabled={isLoading}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
          />
          {selectedFile && (
            <p className="mt-2 text-sm text-gray-600">
              Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          )}
          <p className="mt-1 text-sm text-gray-500">
            Upload an Excel, PDF, Word, PowerPoint, or image file with detailed requirements (Max 50MB)
          </p>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary"
          >
            {isLoading ? 'Creating...' : 'Create TDS Request'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-secondary"
            disabled={isLoading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
