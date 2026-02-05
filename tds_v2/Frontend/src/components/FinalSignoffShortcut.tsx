'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { toast } from 'react-toastify';

interface TDSItem {
  id: string;
  projectId: string;
  title: string;
  projectName: string;
  currentStatus: string;
}

interface FinalSignoffShortcutProps {
  tdsList: TDSItem[];
  onComplete: () => void;
}

export default function FinalSignoffShortcut({ tdsList, onComplete }: FinalSignoffShortcutProps) {
  const [selectedTDS, setSelectedTDS] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [comment, setComment] = useState('');

  const eligibleTDS = tdsList.filter(tds => 
    tds.currentStatus === 'pending_pm' || 
    tds.currentStatus === 'pending_l1_final'
  );

  const handleSelectAll = () => {
    if (selectedTDS.length === eligibleTDS.length) {
      setSelectedTDS([]);
    } else {
      setSelectedTDS(eligibleTDS.map(tds => tds.id));
    }
  };

  const handleToggle = (tdsId: string) => {
    setSelectedTDS(prev =>
      prev.includes(tdsId)
        ? prev.filter(id => id !== tdsId)
        : [...prev, tdsId]
    );
  };

  const handleBulkApprove = async () => {
    if (selectedTDS.length === 0) {
      toast.error('Please select at least one TDS');
      return;
    }

    setIsProcessing(true);

    try {
      const results = {
        success: 0,
        failed: 0,
        errors: [] as string[]
      };

      // Process each TDS sequentially
      for (const tdsId of selectedTDS) {
        try {
          const tds = eligibleTDS.find(t => t.id === tdsId);
          if (!tds) continue;

          // Determine the appropriate endpoint based on status
          let endpoint = '';
          if (tds.currentStatus === 'pending_pm') {
            endpoint = `/projects/${tds.projectId}/tds/${tdsId}/pm-validate`;
          } else if (tds.currentStatus === 'pending_l1_final') {
            endpoint = `/projects/${tds.projectId}/tds/${tdsId}/l1-final-action`;
          }

          if (endpoint) {
            await api.post(endpoint, {
              approved: true,
              comment: comment || 'Bulk approved'
            });
            results.success++;
          }
        } catch (error: any) {
          results.failed++;
          const tds = eligibleTDS.find(t => t.id === tdsId);
          results.errors.push(`${tds ? tds.title : 'Unknown'}: ${error.response?.data?.error || 'Failed'}`);
        }
      }

      if (results.success > 0) {
        toast.success(`✅ Successfully approved ${results.success} TDS request(s)`);
      }

      if (results.failed > 0) {
        toast.error(`❌ Failed to approve ${results.failed} TDS request(s)`);
        console.error('Bulk approval errors:', results.errors);
      }

      setShowModal(false);
      setSelectedTDS([]);
      setComment('');
      onComplete();
    } catch (error) {
      toast.error('Bulk approval failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkReject = async () => {
    if (selectedTDS.length === 0) {
      toast.error('Please select at least one TDS');
      return;
    }

    if (!comment.trim()) {
      toast.error('Rejection reason is required');
      return;
    }

    setIsProcessing(true);

    try {
      const results = {
        success: 0,
        failed: 0
      };

      for (const tdsId of selectedTDS) {
        try {
          const tds = eligibleTDS.find(t => t.id === tdsId);
          if (!tds) continue;

          // For rejection, we can use a generic endpoint
          await api.post(`/projects/${tds.projectId}/tds/${tdsId}/reject`, {
            reason: comment
          });
          results.success++;
        } catch (error) {
          results.failed++;
        }
      }

      if (results.success > 0) {
        toast.success(`✅ Successfully rejected ${results.success} TDS request(s)`);
      }

      if (results.failed > 0) {
        toast.warning(`⚠️ Failed to reject ${results.failed} TDS request(s)`);
      }

      setShowModal(false);
      setSelectedTDS([]);
      setComment('');
      onComplete();
    } catch (error) {
      toast.error('Bulk rejection failed');
    } finally {
      setIsProcessing(false);
    }
  };

  if (eligibleTDS.length === 0) {
    return null;
  }

  return (
    <>
      {/* Quick Action Button */}
      <div className="card bg-gradient-to-r from-teal-50 to-blue-50 border-teal-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-teal-600 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Quick Sign-off</h3>
              <p className="text-sm text-gray-600">{eligibleTDS.length} TDS request(s) ready for approval</p>
            </div>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary"
          >
            <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Bulk Actions
          </button>
        </div>
      </div>

      {/* Bulk Action Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Bulk TDS Sign-off</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Select All */}
              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedTDS.length === eligibleTDS.length}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span className="ml-2 font-medium text-gray-900">Select All ({eligibleTDS.length})</span>
                </label>
                <span className="text-sm text-gray-600">{selectedTDS.length} selected</span>
              </div>

              {/* TDS List */}
              <div className="space-y-2">
                {eligibleTDS.map(tds => (
                  <label
                    key={tds.id}
                    className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition ${
                      selectedTDS.includes(tds.id)
                        ? 'border-teal-500 bg-teal-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedTDS.includes(tds.id)}
                      onChange={() => handleToggle(tds.id)}
                      className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                    />
                    <div className="ml-3 flex-1">
                      <p className="font-medium text-gray-900">{tds.title}</p>
                      <p className="text-sm text-gray-600">{tds.projectName}</p>
                    </div>
                    <span className={`badge ${
                      tds.currentStatus === 'pending_pm' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {tds.currentStatus === 'pending_pm' ? 'PM Review' : 'Final Approval'}
                    </span>
                  </label>
                ))}
              </div>

              {/* Comment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment (Optional for approval, Required for rejection)
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  className="input-field"
                  placeholder="Add a comment..."
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 btn bg-gray-200 text-gray-700 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkReject}
                disabled={isProcessing || selectedTDS.length === 0}
                className="flex-1 btn bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : `Reject (${selectedTDS.length})`}
              </button>
              <button
                onClick={handleBulkApprove}
                disabled={isProcessing || selectedTDS.length === 0}
                className="flex-1 btn-primary disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : `Approve (${selectedTDS.length})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
