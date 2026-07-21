import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { resumeService } from '../../services/resumeService';
import {
  FileText, Upload, Download, Trash2,
  CheckCircle, XCircle, RefreshCw,
  Eye, Clock, File, AlertCircle,
  Star, TrendingUp, Award
} from 'lucide-react';
import toast from 'react-hot-toast';

const ResumeUpload = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    setLoading(true);
    try {
      const data = await resumeService.getResumes();
      setResumes(data || []);
    } catch (error) {
      toast.error('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    onDrop: async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (file) {
        await handleUpload(file);
      }
    },
    onDropRejected: (rejections) => {
      rejections.forEach(rejection => {
        if (rejection.errors.some(e => e.code === 'file-too-large')) {
          toast.error('File size must be less than 5MB');
        } else if (rejection.errors.some(e => e.code === 'file-invalid-type')) {
          toast.error('Please upload a PDF or Word document');
        } else {
          toast.error('Invalid file. Please try again.');
        }
      });
    }
  });

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await resumeService.uploadResume(formData);
      toast.success('Resume uploaded successfully!');
      fetchResumes();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    try {
      await resumeService.deleteResume(id);
      toast.success('Resume deleted successfully');
      fetchResumes();
    } catch (error) {
      toast.error('Failed to delete resume');
    }
  };

  const handleSetCurrent = async (id) => {
    try {
      await resumeService.setCurrentResume(id);
      toast.success('Current resume updated successfully');
      fetchResumes();
    } catch (error) {
      toast.error('Failed to set current resume');
    }
  };

  const handleViewResume = (resume) => {
    setSelectedResume(resume);
    setShowPreview(true);
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(1) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName) => {
    if (!fileName) return <FileText className="w-10 h-10" />;
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch(ext) {
      case 'pdf':
        return <FileText className="w-10 h-10 text-red-500" />;
      case 'doc':
      case 'docx':
        return <FileText className="w-10 h-10 text-blue-500" />;
      default:
        return <FileText className="w-10 h-10 text-secondary-400" />;
    }
  };

  const getScoreColor = (score) => {
    if (!score) return 'text-secondary-400';
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBg = (score) => {
    if (!score) return 'bg-secondary-100 dark:bg-secondary-700';
    if (score >= 80) return 'bg-green-100 dark:bg-green-900/30';
    if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  const getScoreLabel = (score) => {
    if (!score) return 'Not Analyzed';
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer
          ${isDragActive 
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' 
            : 'border-secondary-300 dark:border-secondary-600 hover:border-primary-400 dark:hover:border-primary-500'
          }
          ${uploading ? 'opacity-50 pointer-events-none' : ''}
        `}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div className="flex flex-col items-center">
            <div className="spinner mb-4"></div>
            <p className="text-secondary-600 dark:text-secondary-400">Uploading...</p>
            <div className="w-48 h-2 bg-secondary-200 dark:bg-secondary-700 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-primary-500 rounded-full animate-pulse" style={{ width: '60%' }}></div>
            </div>
          </div>
        ) : (
          <>
            <Upload className="w-16 h-16 mx-auto mb-4 text-secondary-400 dark:text-secondary-500" />
            <p className="text-lg font-medium text-secondary-900 dark:text-white">
              {isDragActive ? 'Drop your resume here' : 'Upload your resume'}
            </p>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-2">
              Drag & drop or click to select (PDF, DOC, DOCX up to 5MB)
            </p>
            <div className="mt-4 flex items-center justify-center space-x-4 text-xs text-secondary-400 dark:text-secondary-500">
              <span>✓ Secure upload</span>
              <span>✓ ATS-friendly</span>
              <span>✓ AI analysis</span>
            </div>
          </>
        )}
      </div>

      {/* Resume List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="spinner"></div>
        </div>
      ) : resumes.length === 0 ? (
        <div className="text-center py-12 bg-secondary-50 dark:bg-secondary-800/50 rounded-lg border border-secondary-200 dark:border-secondary-700">
          <FileText className="w-16 h-16 mx-auto text-secondary-400 mb-4" />
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-2">
            No Resumes Uploaded
          </h3>
          <p className="text-secondary-600 dark:text-secondary-400">
            Upload your first resume to get started with AI-powered analysis
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Resume Cards */}
          {resumes.map((resume) => (
            <div 
              key={resume.id} 
              className={`bg-white dark:bg-secondary-800 rounded-lg border p-5 transition-all hover:shadow-md ${
                resume.isCurrent 
                  ? 'border-primary-400 dark:border-primary-500 shadow-sm' 
                  : 'border-secondary-200 dark:border-secondary-700'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  {/* File Icon */}
                  <div className="flex-shrink-0">
                    {getFileIcon(resume.fileName)}
                  </div>

                  {/* Resume Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <h4 className="font-semibold text-secondary-900 dark:text-white truncate">
                        {resume.fileName}
                      </h4>
                      {resume.isCurrent && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full flex items-center">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Current
                        </span>
                      )}
                      {resume.atsScore && (
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getScoreBg(resume.atsScore)} ${getScoreColor(resume.atsScore)}`}>
                          {getScoreLabel(resume.atsScore)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-secondary-500 dark:text-secondary-400">
                      <span>{formatFileSize(resume.fileSize)}</span>
                      <span>•</span>
                      <span className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        Uploaded: {new Date(resume.createdAt).toLocaleDateString()}
                      </span>
                      {resume.fileType && (
                        <>
                          <span>•</span>
                          <span className="uppercase">{resume.fileType}</span>
                        </>
                      )}
                    </div>

                    {/* ATS Score Bar */}
                    {resume.atsScore && (
                      <div className="mt-3 max-w-xs">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-secondary-600 dark:text-secondary-400">ATS Score</span>
                          <span className={`font-medium ${getScoreColor(resume.atsScore)}`}>
                            {resume.atsScore}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-secondary-200 dark:bg-secondary-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              resume.atsScore >= 80 ? 'bg-green-500' :
                              resume.atsScore >= 60 ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${resume.atsScore}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-1 ml-4 flex-shrink-0">
                  <button
                    onClick={() => handleViewResume(resume)}
                    className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
                    title="Preview Resume"
                  >
                    <Eye className="w-4 h-4 text-secondary-400" />
                  </button>
                  <button
                    className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
                    title="Download Resume"
                  >
                    <Download className="w-4 h-4 text-secondary-400" />
                  </button>
                  {!resume.isCurrent && (
                    <button
                      onClick={() => handleSetCurrent(resume.id)}
                      className="p-2 hover:bg-primary-100 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                      title="Set as Current"
                    >
                      <CheckCircle className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(resume.id)}
                    className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete Resume"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-4 pt-4 border-t border-secondary-200 dark:border-secondary-700 flex flex-wrap items-center gap-3">
                {resume.atsScore && (
                  <button className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    View Analysis
                  </button>
                )}
                <button className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 flex items-center">
                  <Award className="w-3 h-3 mr-1" />
                  Improve Resume
                </button>
                <button className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 flex items-center">
                  <Star className="w-3 h-3 mr-1" />
                  Get Feedback
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resume Preview Modal */}
      {showPreview && selectedResume && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-secondary-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-secondary-200 dark:border-secondary-700">
              <div>
                <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
                  {selectedResume.fileName}
                </h3>
                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                  Uploaded: {new Date(selectedResume.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors">
                  <Download className="w-5 h-5 text-secondary-400" />
                </button>
                <button
                  onClick={() => setShowPreview(false)}
                  className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5 text-secondary-400" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              {selectedResume.parsedData ? (
                <div className="prose dark:prose-invert max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-secondary-700 dark:text-secondary-300">
                    {selectedResume.parsedData}
                  </pre>
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 mx-auto text-secondary-400 mb-4" />
                  <p className="text-secondary-600 dark:text-secondary-400">
                    Preview not available for this file format
                  </p>
                  <button className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                    Download to View
                  </button>
                </div>
              )}

              {/* AI Analysis Quick View */}
              {selectedResume.atsScore && (
                <div className="mt-6 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                  <h4 className="font-semibold text-secondary-900 dark:text-white mb-3 flex items-center">
                    <Star className="w-4 h-4 mr-2 text-yellow-500" />
                    AI Analysis Summary
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-secondary-900 dark:text-white">
                        {selectedResume.atsScore}%
                      </p>
                      <p className="text-xs text-secondary-500 dark:text-secondary-400">ATS Score</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-secondary-900 dark:text-white">
                        {selectedResume.atsScore >= 70 ? '✅' : '⚠️'}
                      </p>
                      <p className="text-xs text-secondary-500 dark:text-secondary-400">Status</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-secondary-900 dark:text-white">
                        {selectedResume.atsScore >= 80 ? 'Strong' : selectedResume.atsScore >= 60 ? 'Good' : 'Needs Work'}
                      </p>
                      <p className="text-xs text-secondary-500 dark:text-secondary-400">Overall</p>
                    </div>
                    <div className="text-center">
                      <button className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400">
                        View Full Analysis →
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-secondary-200 dark:border-secondary-700 flex justify-end space-x-3">
              <button
                onClick={() => setShowPreview(false)}
                className="px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
              >
                Close
              </button>
              {!selectedResume.isCurrent && (
                <button
                  onClick={() => {
                    handleSetCurrent(selectedResume.id);
                    setShowPreview(false);
                  }}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Set as Current
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tips Section */}
      {resumes.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800 p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-secondary-900 dark:text-white text-sm">
                Pro Tips for Better ATS Scores
              </h4>
              <ul className="mt-1 text-sm text-secondary-600 dark:text-secondary-400 space-y-1">
                <li>• Use standard section headings (Experience, Education, Skills)</li>
                <li>• Include keywords from job descriptions</li>
                <li>• Keep your resume to 1-2 pages</li>
                <li>• Use action verbs and quantify achievements</li>
                <li>• Save in PDF format for best compatibility</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;