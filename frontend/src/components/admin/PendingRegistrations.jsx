import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, Clock, FileText, AlertCircle } from 'lucide-react';
import { userService } from '../../services/userService';
import toast from 'react-hot-toast';

const PendingRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectingUser, setRejectingUser] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchPendingRegistrations();
  }, []);

  const fetchPendingRegistrations = async () => {
    setLoading(true);
    try {
      const data = await userService.getPendingRegistrations();
      setRegistrations(data || []);
    } catch (error) {
      toast.error('Failed to load pending registrations');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm('Are you sure you want to approve this user?')) return;
    setActionLoading(true);
    try {
      await userService.approveRegistration(id);
      toast.success('Registration approved successfully');
      fetchPendingRegistrations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve registration');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      toast.error('Please enter a rejection reason');
      return;
    }
    setActionLoading(true);
    try {
      await userService.rejectRegistration(rejectingUser.id, rejectionReason);
      toast.success('Registration rejected successfully');
      setRejectingUser(null);
      setRejectionReason('');
      fetchPendingRegistrations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject registration');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary-900 dark:text-white flex items-center gap-2">
          <Clock className="w-8 h-8 text-amber-500" />
          <span>Pending Registrations</span>
        </h1>
        <p className="text-secondary-600 dark:text-secondary-400 mt-2">
          Review and manage pending registrations for recruiters and job seekers.
        </p>
      </div>

      <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="spinner mb-4"></div>
            <p className="text-secondary-500 dark:text-secondary-400">Loading pending registrations...</p>
          </div>
        ) : registrations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <Users className="w-16 h-16 text-secondary-300 dark:text-secondary-600 mb-4" />
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">All caught up!</h3>
            <p className="text-secondary-500 dark:text-secondary-400 max-w-sm mt-1">
              There are no registration requests waiting for your approval.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-secondary-200 dark:border-secondary-700 bg-secondary-50/50 dark:bg-secondary-900/50">
                  <th className="py-4 px-6 text-sm font-semibold text-secondary-700 dark:text-secondary-300">Name</th>
                  <th className="py-4 px-6 text-sm font-semibold text-secondary-700 dark:text-secondary-300">Email</th>
                  <th className="py-4 px-6 text-sm font-semibold text-secondary-700 dark:text-secondary-300">Role</th>
                  <th className="py-4 px-6 text-sm font-semibold text-secondary-700 dark:text-secondary-300">Company Name</th>
                  <th className="py-4 px-6 text-sm font-semibold text-secondary-700 dark:text-secondary-300">Requested At</th>
                  <th className="py-4 px-6 text-sm font-semibold text-secondary-700 dark:text-secondary-300 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700/50">
                {registrations.map((user) => (
                  <tr 
                    key={user.id} 
                    className="hover:bg-secondary-50/50 dark:hover:bg-secondary-700/20 transition-colors"
                  >
                    <td className="py-4 px-6 text-secondary-900 dark:text-white font-medium">
                      {user.fullName || `${user.firstName} ${user.lastName}`}
                    </td>
                    <td className="py-4 px-6 text-secondary-600 dark:text-secondary-400">
                      {user.email}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                        user.roles.includes('RECRUITER')
                          ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                      }`}>
                        {user.roles.includes('RECRUITER') ? 'Recruiter' : 'Seeker'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-secondary-600 dark:text-secondary-400">
                      {user.roles.includes('RECRUITER') ? (user.companyName || 'Not Specified') : '-'}
                    </td>
                    <td className="py-4 px-6 text-secondary-500 dark:text-secondary-400">
                      {user.createdAt ? new Date(user.createdAt).toLocaleString() : 'N/A'}
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedUser(user)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors mr-2"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Details</span>
                      </button>
                      <button
                        onClick={() => handleApprove(user.id)}
                        disabled={actionLoading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors mr-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => setRejectingUser(user)}
                        disabled={actionLoading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary-900/60 dark:bg-secondary-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-secondary-800 w-full max-w-lg rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-xl overflow-hidden animate-scaleIn animate-fadeIn">
            <div className="p-6 border-b border-secondary-100 dark:border-secondary-700/50 flex justify-between items-center bg-secondary-50 dark:bg-secondary-900/50">
              <h3 className="text-lg font-bold text-secondary-900 dark:text-white">
                Registration Details
              </h3>
              <button 
                onClick={() => setSelectedUser(null)}
                className="text-secondary-400 hover:text-secondary-600 dark:hover:text-white text-xl font-bold"
              >
                &times;
              </button>
            </div>
            
            <div className="p-6 space-y-4 text-sm text-secondary-700 dark:text-secondary-300">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-semibold block text-secondary-500">Recruiter Name</span>
                  <span className="text-secondary-900 dark:text-white font-medium">{selectedUser.fullName || `${selectedUser.firstName} ${selectedUser.lastName}`}</span>
                </div>
                <div>
                  <span className="font-semibold block text-secondary-500">Role</span>
                  <span className="text-secondary-900 dark:text-white font-medium">
                    {selectedUser.roles.includes('RECRUITER') ? 'Recruiter' : 'Job Seeker'}
                  </span>
                </div>
                
                <div>
                  <span className="font-semibold block text-secondary-500">Email Address</span>
                  <span className="text-secondary-900 dark:text-white font-medium">{selectedUser.email}</span>
                </div>
                <div>
                  <span className="font-semibold block text-secondary-500">Phone Number</span>
                  <span className="text-secondary-900 dark:text-white font-medium">{selectedUser.phone || 'N/A'}</span>
                </div>
                
                {selectedUser.roles.includes('RECRUITER') && (
                  <>
                    <div>
                      <span className="font-semibold block text-secondary-500">Company Name</span>
                      <span className="text-secondary-900 dark:text-white font-medium">{selectedUser.companyName || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="font-semibold block text-secondary-500">Industry</span>
                      <span className="text-secondary-900 dark:text-white font-medium">{selectedUser.industry || 'N/A'}</span>
                    </div>
                    
                    <div className="col-span-2">
                      <span className="font-semibold block text-secondary-500">Company Website</span>
                      {selectedUser.companyWebsite ? (
                        <a 
                          href={selectedUser.companyWebsite} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-primary-600 dark:text-primary-400 hover:underline break-all"
                        >
                          {selectedUser.companyWebsite}
                        </a>
                      ) : (
                        <span className="text-secondary-400">N/A</span>
                      )}
                    </div>
                  </>
                )}
                
                <div>
                  <span className="font-semibold block text-secondary-500">Registration Date</span>
                  <span className="text-secondary-900 dark:text-white font-medium">
                    {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="font-semibold block text-secondary-500">Current Status</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 mt-1">
                    {selectedUser.status || 'PENDING'}
                  </span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-secondary-50 dark:bg-secondary-900/50 border-t border-secondary-100 dark:border-secondary-700/50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 border border-secondary-300 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 text-sm font-medium rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = selectedUser.id;
                  setSelectedUser(null);
                  handleApprove(id);
                }}
                disabled={actionLoading}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => {
                  const user = selectedUser;
                  setSelectedUser(null);
                  setRejectingUser(user);
                }}
                disabled={actionLoading}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-secondary-900/60 dark:bg-secondary-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-secondary-800 w-full max-w-md rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-xl overflow-hidden animate-scaleIn">
            <div className="p-6 border-b border-secondary-100 dark:border-secondary-700/50">
              <h3 className="text-lg font-bold text-secondary-900 dark:text-white flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span>Reject Registration Request</span>
              </h3>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                Rejecting request from <strong className="text-secondary-700 dark:text-secondary-300">{rejectingUser.email}</strong>
              </p>
            </div>
            <form onSubmit={handleRejectSubmit}>
              <div className="p-6 space-y-4">
                <div>
                  <label htmlFor="reason" className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1">
                    Rejection Reason
                  </label>
                  <textarea
                    id="reason"
                    rows="4"
                    required
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Provide a clear explanation for this rejection..."
                    className="block w-full border border-secondary-300 dark:border-secondary-600 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 dark:bg-secondary-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="px-6 py-4 bg-secondary-50 dark:bg-secondary-900/50 border-t border-secondary-100 dark:border-secondary-700/50 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRejectingUser(null);
                    setRejectionReason('');
                  }}
                  className="px-4 py-2 border border-secondary-300 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 text-sm font-medium rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  Reject Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingRegistrations;
