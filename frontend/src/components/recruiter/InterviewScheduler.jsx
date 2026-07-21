import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { applicationService } from '../../services/applicationService';
import { jobService } from '../../services/jobService';
import {
  Calendar, Clock, User, Briefcase,
  Mail, Phone, Video, MapPin,
  CheckCircle, XCircle, RefreshCw,
  Plus, Trash2, Edit, Send
} from 'lucide-react';
import toast from 'react-hot-toast';

const InterviewScheduler = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [formData, setFormData] = useState({
    scheduledDate: '',
    interviewType: 'VIDEO',
    duration: 60,
    meetingLink: '',
    interviewerName: '',
    interviewerEmail: '',
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const jobsData = await jobService.getJobs({ page: 0, size: 100 });
      const recruiterJobs = jobsData.content?.filter(j => 
        j.postedBy === user?.email || j.postedBy === user?.id
      ) || [];
      setJobs(recruiterJobs);

      // Fetch applications for recruiter's jobs
      const allApplications = [];
      for (const job of recruiterJobs) {
        const data = await applicationService.getApplicationsByJob(job.id, { page: 0, size: 100 });
        allApplications.push(...(data.content || []));
      }
      setApplications(allApplications);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleInterview = (application) => {
    setSelectedApplication(application);
    setFormData({
      scheduledDate: '',
      interviewType: 'VIDEO',
      duration: 60,
      meetingLink: '',
      interviewerName: user?.firstName + ' ' + user?.lastName || '',
      interviewerEmail: user?.email || '',
      notes: ''
    });
    setShowScheduleModal(true);
  };

  const handleSubmitSchedule = async (e) => {
    e.preventDefault();
    if (!formData.scheduledDate) {
      toast.error('Please select a date and time');
      return;
    }

    setLoading(true);
    try {
      // In production, call the interview scheduling API
      // await interviewService.scheduleInterview({
      //   applicationId: selectedApplication.id,
      //   ...formData
      // });
      
      // Update application status
      await applicationService.updateApplicationStatus(
        selectedApplication.id,
        'INTERVIEW_SCHEDULED'
      );
      
      toast.success('Interview scheduled successfully!');
      setShowScheduleModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to schedule interview');
    } finally {
      setLoading(false);
    }
  };

  const filteredApplications = selectedJob
    ? applications.filter(a => a.jobId === parseInt(selectedJob))
    : applications;

  const scheduledInterviews = filteredApplications.filter(
    a => a.status === 'INTERVIEW_SCHEDULED' || a.status === 'INTERVIEWED'
  );

  const pendingApplications = filteredApplications.filter(
    a => a.status === 'APPLIED' || a.status === 'REVIEWED' || a.status === 'SHORTLISTED'
  );

  const getStatusBadge = (status) => {
    const colors = {
      'APPLIED': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'REVIEWED': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      'SHORTLISTED': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'INTERVIEW_SCHEDULED': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'INTERVIEWED': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      'HIRED': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'REJECTED': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
            Interview Scheduler
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400">
            Schedule and manage interviews with candidates
          </p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center space-x-2 px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Job Filter */}
      <div className="mb-6">
        <select
          value={selectedJob}
          onChange={(e) => setSelectedJob(e.target.value)}
          className="px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-800 dark:text-white"
        >
          <option value="">All Jobs</option>
          {jobs.map(job => (
            <option key={job.id} value={job.id}>
              {job.title}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pending Applications */}
          <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-yellow-500" />
              Pending ({pendingApplications.length})
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {pendingApplications.length === 0 ? (
                <p className="text-center text-secondary-500 dark:text-secondary-400 py-8">
                  No pending applications
                </p>
              ) : (
                pendingApplications.map((app) => (
                  <div key={app.id} className="border border-secondary-200 dark:border-secondary-700 rounded-lg p-4 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-secondary-400" />
                          <span className="font-medium text-secondary-900 dark:text-white">
                            {app.userName || 'Anonymous'}
                          </span>
                        </div>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">
                          {app.jobTitle}
                        </p>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(app.status)}`}>
                            {app.status}
                          </span>
                          <span className="text-xs text-secondary-500 dark:text-secondary-400">
                            Applied: {new Date(app.appliedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleScheduleInterview(app)}
                        className="px-3 py-1 text-sm bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors flex items-center space-x-1"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Schedule</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Scheduled Interviews */}
          <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
            <h2 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-primary-500" />
              Scheduled ({scheduledInterviews.length})
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {scheduledInterviews.length === 0 ? (
                <p className="text-center text-secondary-500 dark:text-secondary-400 py-8">
                  No interviews scheduled
                </p>
              ) : (
                scheduledInterviews.map((app) => (
                  <div key={app.id} className="border border-secondary-200 dark:border-secondary-700 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-secondary-400" />
                          <span className="font-medium text-secondary-900 dark:text-white">
                            {app.userName || 'Anonymous'}
                          </span>
                        </div>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">
                          {app.jobTitle}
                        </p>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(app.status)}`}>
                            {app.status}
                          </span>
                          <span className="text-xs text-secondary-500 dark:text-secondary-400 flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            Scheduled
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-1">
                        <button className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300">
                          Reschedule
                        </button>
                        <button className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300">
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {showScheduleModal && selectedApplication && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-secondary-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-secondary-200 dark:border-secondary-700">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-secondary-900 dark:text-white">
                  Schedule Interview
                </h2>
                <button
                  onClick={() => setShowScheduleModal(false)}
                  className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5 text-secondary-400" />
                </button>
              </div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">
                {selectedApplication.userName} - {selectedApplication.jobTitle}
              </p>
            </div>

            <form onSubmit={handleSubmitSchedule} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                  Date & Time *
                </label>
                <input
                  type="datetime-local"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                  Interview Type
                </label>
                <select
                  value={formData.interviewType}
                  onChange={(e) => setFormData({ ...formData, interviewType: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                >
                  <option value="VIDEO">Video Interview</option>
                  <option value="PHONE">Phone Interview</option>
                  <option value="IN_PERSON">In-Person Interview</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                  Meeting Link
                </label>
                <input
                  type="url"
                  value={formData.meetingLink}
                  onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                  placeholder="https://meet.google.com/..."
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                    Interviewer Name
                  </label>
                  <input
                    type="text"
                    value={formData.interviewerName}
                    onChange={(e) => setFormData({ ...formData, interviewerName: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                    Interviewer Email
                  </label>
                  <input
                    type="email"
                    value={formData.interviewerEmail}
                    onChange={(e) => setFormData({ ...formData, interviewerEmail: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  placeholder="Add any additional notes or instructions..."
                  className="w-full mt-1 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-secondary-700 dark:text-white resize-none"
                />
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <div className="spinner"></div>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Schedule Interview</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-6 py-3 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewScheduler;