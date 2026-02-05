'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Project } from '@/lib/types';
import { toast } from 'react-toastify';
import Breadcrumbs from '@/components/Breadcrumbs';
import ResourceMapping from '@/components/ResourceMapping';

export default function ProjectResourcesPage() {
  const params = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchProject();
    }
  }, [params.id]);

  const fetchProject = async () => {
    try {
      const { data } = await api.get<Project>(`/projects/${params.id}`);
      setProject(data);
    } catch (error: any) {
      toast.error('Failed to fetch project details');
    } finally {
      setIsLoading(false);
    }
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
          { label: project.name, href: `/projects/${project.id}` },
          { label: 'Resources' }
        ]}
      />

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Resource Mapping</h1>
            <p className="text-gray-600 mt-2">
              Visual representation of team allocation for {project.name}
            </p>
          </div>
        </div>
      </div>

      {/* Resource Mapping Component */}
      <ResourceMapping projectId={params.id as string} />
    </div>
  );
}
