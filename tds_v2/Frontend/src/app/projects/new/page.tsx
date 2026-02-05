'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { User } from '@/lib/types';
import { toast } from 'react-toastify';
import { authService } from '@/lib/auth';

interface CreateProjectForm {
  name: string;
  projectCode: string;
  description: string;
  startDate?: string;
  endDate?: string;
  function?: string;
  industryType?: string;
  beverageType?: string;
  functionalDomain?: string[];
}

interface StakeholderRoles {
  // Client
  CL_L1?: string;
  CL_L2?: string;
  CL_L3?: string;
  // Consultant
  CS_L1?: string; // SME
  CS_L2?: string; // PM
  CS_L3?: string; // BH & BU
  // Contractor
  CR_L1?: string;
  CR_L2?: string;
  CR_L3?: string;
}

const PRE_DEFINED_MODULES = [
  'HVAC',
  'Civil',
  'Structural',
  'Mechanical',
  'Electrical',
  'Plumbing',
  'Fire Protection',
  'ETP/STP'
];

export default function CreateProjectPage() {
  const router = useRouter();
  const user = authService.getUser();
  const [isLoading, setIsLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedFunctionalDomains, setSelectedFunctionalDomains] = useState<string[]>([]);
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [stakeholderRoles, setStakeholderRoles] = useState<StakeholderRoles>({});
  const [showQuickAddClient, setShowQuickAddClient] = useState(false);
  const [quickAddClientData, setQuickAddClientData] = useState({ name: '', email: '' });
  const [selectedUserForOverlay, setSelectedUserForOverlay] = useState<User | null>(null);
  const [bypassL3, setBypassL3] = useState(false);
  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<CreateProjectForm>();

  useEffect(() => {
    if (!user?.isSuperAdmin) {
      toast.error('Access denied: Only Super Admin can create projects');
      router.push('/projects');
      return;
    }
    fetchUsers();
  }, [user, router]);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get<User[]>('/users');
      setUsers(data.filter(u => !u.isSuperAdmin && u.isActive));
    } catch (error) {
      toast.error('Failed to fetch users');
    }
  };

  const handleQuickAddClient = async () => {
    if (!quickAddClientData.name || !quickAddClientData.email) {
      toast.error('Name and email are required');
      return;
    }
    
    try {
      const { data } = await api.post('/users/invite', {
        ...quickAddClientData,
        role: 'CLIENT'
      });
      toast.success('Client invited successfully!');
      setShowQuickAddClient(false);
      setQuickAddClientData({ name: '', email: '' });
      await fetchUsers();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to add client');
    }
  };

  const onSubmit = async (data: CreateProjectForm) => {
    // Validate stakeholder assignments
    if (!stakeholderRoles.CL_L1 || !stakeholderRoles.CS_L1 || !stakeholderRoles.CS_L2 || !stakeholderRoles.CR_L1) {
      toast.error('Client L1, Consultant L1 (SME), Consultant L2 (PM), and Contractor L1 are mandatory');
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        ...data,
        functionalDomain: selectedFunctionalDomains,
        predefinedModules: selectedModules,
        stakeholders: stakeholderRoles,
        bypassL3AfterL2: bypassL3
      };
      const response = await api.post('/projects', payload);
      toast.success('Project created successfully!');
      router.push(`/projects/${response.data.project.id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create project');
    } finally {
      setIsLoading(false);
    }
  };

  const startDate = watch('startDate');
  const industryType = watch('industryType');
  const beverageType = watch('beverageType');

  const functionalDomainOptions = [
    'Line Engineering',
    'Process',
    'Civil',
    'Structural',
    'Civil & Structural',
    'Mechanical - Equipments',
    'Mechanical - Piping',
    'Mechanical - Tender',
    'Electrical - High Transmission',
    'Electrical - Low Transmission',
    'Electrical - Tender',
    'Utilities & Services - LP Compressor',
    'Utilities & Services - HP Compressor',
    'Utilities & Services - Boiler',
    'Utilities & Services - Refrigeration',
    'Utilities & Services - CO2',
    'Utilities & Services - Fire Hydrant System',
    'Utilities & Services - Fire Alarm System',
    'Utilities & Services - Fire Protection System',
    'ETP',
    'STP'
  ];

  const toggleFunctionalDomain = (domain: string) => {
    setSelectedFunctionalDomains(prev => 
      prev.includes(domain) 
        ? prev.filter(d => d !== domain)
        : [...prev, domain]
    );
  };

  const toggleModule = (module: string) => {
    setSelectedModules(prev =>
      prev.includes(module)
        ? prev.filter(m => m !== module)
        : [...prev, module]
    );
  };

  const getUserDetails = (userId: string) => {
    return users.find(u => u.id === userId);
  };

  const handleStakeholderChange = (role: keyof StakeholderRoles, userId: string) => {
    setStakeholderRoles(prev => ({ ...prev, [role]: userId }));
    if (userId) {
      const user = getUserDetails(userId);
      if (user) {
        setSelectedUserForOverlay(user);
        setTimeout(() => setSelectedUserForOverlay(null), 3000);
      }
    }
  };

  const getClientUsers = () => users.filter(u => !u.role || u.role === 'CLIENT');
  const getConsultantUsers = () => users;
  const getContractorUsers = () => users.filter(u => !u.role || u.role === 'CONTRACTOR');

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Project</h1>
        <p className="text-gray-600">Fill in the details to create a new project</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Project Information */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Project Name *
              </label>
              <input
                id="name"
                type="text"
                {...register('name', { required: 'Project name is required' })}
                className="input-field"
                placeholder="Enter project name"
                disabled={isLoading}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="projectCode" className="block text-sm font-medium text-gray-700 mb-2">
                Project Code *
              </label>
              <input
                id="projectCode"
                type="text"
                {...register('projectCode', { 
                  required: 'Project code is required',
                  pattern: {
                    value: /^[A-Z0-9-]+$/,
                    message: 'Only uppercase letters, numbers, and hyphens allowed'
                  }
                })}
                className="input-field"
                placeholder="PROJ-2024-001"
                disabled={isLoading}
              />
              {errors.projectCode && (
                <p className="mt-1 text-sm text-red-600">{errors.projectCode.message}</p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              {...register('description')}
              rows={4}
              className="input-field"
              placeholder="Enter project description"
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                id="startDate"
                type="date"
                {...register('startDate')}
                className="input-field"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                id="endDate"
                type="date"
                {...register('endDate', {
                  validate: value => {
                    if (value && startDate && new Date(value) < new Date(startDate)) {
                      return 'End date must be after start date';
                    }
                    return true;
                  }
                })}
                className="input-field"
                disabled={isLoading}
              />
              {errors.endDate && (
                <p className="mt-1 text-sm text-red-600">{errors.endDate.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* TDS008 & TDS009: Project Classification */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Project Classification</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="function" className="block text-sm font-medium text-gray-700 mb-2">
                List of Functions
              </label>
              <select
                id="function"
                {...register('function')}
                className="input-field"
                disabled={isLoading}
              >
                <option value="">Select Function</option>
                <option value="Industrial Land Division">Industrial Land Division</option>
                <option value="A&E Division">A&E Division</option>
                <option value="PMC Division">PMC Division</option>
                <option value="D&B Division">D&B Division</option>
                <option value="Equipment Division">Equipment Division</option>
                <option value="OEM Master Franchise Division">OEM Master Franchise Division</option>
                <option value="Co-Packing Division">Co-Packing Division</option>
              </select>
            </div>

            <div>
              <label htmlFor="industryType" className="block text-sm font-medium text-gray-700 mb-2">
                Industry Type
              </label>
              <select
                id="industryType"
                {...register('industryType')}
                className="input-field"
                disabled={isLoading}
              >
                <option value="">Select Industry Type</option>
                <option value="Beverages">Beverages</option>
                <option value="Active Pharmaceutical Ingredients API">Active Pharmaceutical Ingredients API</option>
                <option value="Formulations">Formulations</option>
                <option value="Generics">Generics</option>
                <option value="Neutraceutical">Neutraceutical</option>
              </select>
            </div>
          </div>

          {industryType === 'Beverages' && (
            <div className="mt-6">
              <label htmlFor="beverageType" className="block text-sm font-medium text-gray-700 mb-2">
                Beverage Type
              </label>
              <select
                id="beverageType"
                {...register('beverageType')}
                className="input-field"
                disabled={isLoading}
              >
                <option value="">Select Beverage Type</option>
                <option value="Alcoholic">Alcoholic</option>
                <option value="Non-Alcoholic">Non-Alcoholic</option>
              </select>
            </div>
          )}

          {industryType === 'Beverages' && beverageType && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Functional Domain (FD01) - Select all that apply
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto border rounded-lg p-4">
                {functionalDomainOptions.map((domain) => (
                  <label key={domain} className="flex items-start space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={selectedFunctionalDomains.includes(domain)}
                      onChange={() => toggleFunctionalDomain(domain)}
                      className="mt-1"
                      disabled={isLoading}
                    />
                    <span className="text-sm text-gray-700">{domain}</span>
                  </label>
                ))}
              </div>
              {selectedFunctionalDomains.length > 0 && (
                <p className="mt-2 text-sm text-gray-600">
                  Selected: {selectedFunctionalDomains.length} domains
                </p>
              )}
            </div>
          )}
        </div>

        {/* TDS013: Pre-defined Modules */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Pre-defined Modules</h2>
          <p className="text-sm text-gray-600 mb-4">Select the modules that will be part of this project</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {PRE_DEFINED_MODULES.map((module) => (
              <label key={module} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-3 rounded border border-gray-200">
                <input
                  type="checkbox"
                  checked={selectedModules.includes(module)}
                  onChange={() => toggleModule(module)}
                  disabled={isLoading}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-gray-700">{module}</span>
              </label>
            ))}
          </div>
          {selectedModules.length > 0 && (
            <p className="mt-3 text-sm text-gray-600">
              Selected: {selectedModules.join(', ')}
            </p>
          )}
        </div>

        {/* TDS010: Stakeholder Resource Mapping */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Stakeholder Resource Mapping</h2>
              <p className="text-sm text-gray-600 mt-1">Assign users to stakeholder roles. * indicates mandatory roles.</p>
            </div>
            {/* TDS014: Quick Add Client Button */}
            <button
              type="button"
              onClick={() => setShowQuickAddClient(true)}
              className="btn-secondary text-sm"
              disabled={isLoading}
            >
              <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Quick Add Client
            </button>
          </div>

          {/* Quick Add Client Modal */}
          {showQuickAddClient && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Add Client</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                    <input
                      type="text"
                      value={quickAddClientData.name}
                      onChange={(e) => setQuickAddClientData(prev => ({ ...prev, name: e.target.value }))}
                      className="input-field"
                      placeholder="Client Name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      value={quickAddClientData.email}
                      onChange={(e) => setQuickAddClientData(prev => ({ ...prev, email: e.target.value }))}
                      className="input-field"
                      placeholder="client@example.com"
                    />
                  </div>
                  <div className="flex gap-3 mt-4">
                    <button
                      type="button"
                      onClick={handleQuickAddClient}
                      className="btn-primary flex-1"
                    >
                      Add Client
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowQuickAddClient(false);
                        setQuickAddClientData({ name: '', email: '' });
                      }}
                      className="btn-secondary flex-1"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TDS015: User Overlay */}
          {selectedUserForOverlay && (
            <div className="fixed top-20 right-8 bg-white shadow-2xl rounded-lg p-4 z-40 border-2 border-primary-500 animate-fade-in">
              <div className="flex items-start space-x-3">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-700 font-bold text-lg">
                    {selectedUserForOverlay.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Name: {selectedUserForOverlay.name}</p>
                  <p className="text-sm text-gray-600">Email: {selectedUserForOverlay.email}</p>
                  <p className="text-sm text-gray-600">Phone: {selectedUserForOverlay.phone || 'N/A'}</p>
                  <p className="text-sm text-gray-600">Designation: {selectedUserForOverlay.designation || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            {/* CLIENT Column */}
            <div className="border border-gray-300 rounded-lg p-4 bg-blue-50">
              <h3 className="text-lg font-bold text-blue-900 mb-4">CLIENT</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CL-L1 (Client Level 1) *
                  </label>
                  <select
                    value={stakeholderRoles.CL_L1 || ''}
                    onChange={(e) => handleStakeholderChange('CL_L1', e.target.value)}
                    className="input-field"
                    disabled={isLoading}
                  >
                    <option value="">Select Client L1</option>
                    {getClientUsers().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CL-L2 (Client Level 2)
                  </label>
                  <select
                    value={stakeholderRoles.CL_L2 || ''}
                    onChange={(e) => handleStakeholderChange('CL_L2', e.target.value)}
                    className="input-field"
                    disabled={isLoading}
                  >
                    <option value="">Select Client L2 (Optional)</option>
                    {getClientUsers().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CL-L3 (Client Level 3)
                  </label>
                  <select
                    value={stakeholderRoles.CL_L3 || ''}
                    onChange={(e) => handleStakeholderChange('CL_L3', e.target.value)}
                    className="input-field"
                    disabled={isLoading}
                  >
                    <option value="">Select Client L3 (Optional)</option>
                    {getClientUsers().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* CONSULTANT Column */}
            <div className="border border-gray-300 rounded-lg p-4 bg-green-50">
              <h3 className="text-lg font-bold text-green-900 mb-4">CONSULTANT</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CS-L1 (SME) *
                  </label>
                  <select
                    value={stakeholderRoles.CS_L1 || ''}
                    onChange={(e) => handleStakeholderChange('CS_L1', e.target.value)}
                    className="input-field"
                    disabled={isLoading}
                  >
                    <option value="">Select SME</option>
                    {getConsultantUsers().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CS-L2 (PM) *
                  </label>
                  <select
                    value={stakeholderRoles.CS_L2 || ''}
                    onChange={(e) => handleStakeholderChange('CS_L2', e.target.value)}
                    className="input-field"
                    disabled={isLoading}
                  >
                    <option value="">Select PM</option>
                    {getConsultantUsers().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CS-L3 (BH & BU)
                  </label>
                  <select
                    value={stakeholderRoles.CS_L3 || ''}
                    onChange={(e) => handleStakeholderChange('CS_L3', e.target.value)}
                    className="input-field"
                    disabled={isLoading}
                  >
                    <option value="">Select BH & BU (Optional)</option>
                    {getConsultantUsers().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* CONTRACTOR Column */}
            <div className="border border-gray-300 rounded-lg p-4 bg-orange-50">
              <h3 className="text-lg font-bold text-orange-900 mb-4">CONTRACTOR</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CR-L1 (Contractor Level 1) *
                  </label>
                  <select
                    value={stakeholderRoles.CR_L1 || ''}
                    onChange={(e) => handleStakeholderChange('CR_L1', e.target.value)}
                    className="input-field"
                    disabled={isLoading}
                  >
                    <option value="">Select Contractor L1</option>
                    {getContractorUsers().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CR-L2 (Contractor Level 2)
                  </label>
                  <select
                    value={stakeholderRoles.CR_L2 || ''}
                    onChange={(e) => handleStakeholderChange('CR_L2', e.target.value)}
                    className="input-field"
                    disabled={isLoading}
                  >
                    <option value="">Select Contractor L2 (Optional)</option>
                    {getContractorUsers().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CR-L3 (Contractor Level 3)
                  </label>
                  <select
                    value={stakeholderRoles.CR_L3 || ''}
                    onChange={(e) => handleStakeholderChange('CR_L3', e.target.value)}
                    className="input-field"
                    disabled={isLoading}
                  >
                    <option value="">Select Contractor L3 (Optional)</option>
                    {getContractorUsers().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TDS018: L3 Bypass Option */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Workflow Configuration</h2>
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="bypassL3"
              checked={bypassL3}
              onChange={(e) => setBypassL3(e.target.checked)}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              disabled={isLoading}
            />
            <label htmlFor="bypassL3" className="text-sm font-medium text-gray-700">
              Allow L2 approvers to bypass L3 approval
            </label>
          </div>
          <p className="text-xs text-gray-500 mt-2 ml-7">
            When enabled, L2 approvers can skip L3 approval in the workflow
          </p>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary"
          >
            {isLoading ? 'Creating...' : 'Create Project'}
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
