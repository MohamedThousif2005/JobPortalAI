import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAuth } from '../../context/AuthContext';
import { aiService } from '../../services/aiService';
import { uploadService } from '../../services/uploadService';
import toast from 'react-hot-toast';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp,
  Award,
  Lightbulb,
  Download,
  RefreshCw,
  Loader2,
  Sparkles
} from 'lucide-react';

const ResumeAnalyzer = () => {
  const { user } = useAuth();
  const [resumeFile, setResumeFile] = useState(null);
  const [lastAnalyzedResumeId, setLastAnalyzedResumeId] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resumes, setResumes] = useState([]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    maxSize: 5242880, // 5MB
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (file) {
        setResumeFile(file);
        handleUpload(file);
      }
    },
    onDropRejected: (rejections) => {
      rejections.forEach(rejection => {
        if (rejection.errors.some(e => e.code === 'file-too-large')) {
          toast.error('File size must be less than 5MB');
        } else if (rejection.errors.some(e => e.code === 'file-invalid-type')) {
          toast.error('Please upload a PDF or Word document');
        }
      });
    }
  });

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const resumeData = await uploadService.uploadResume(formData);
      toast.success('Resume uploaded successfully');
      fetchResumes();
      if (resumeData?.id) {
        setLastAnalyzedResumeId(resumeData.id);
        handleAnalyze(resumeData.id);
      }
    } catch (error) {
      toast.error('Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async (resumeId) => {
    setLoading(true);
    setLastAnalyzedResumeId(resumeId);
    try {
      const response = await aiService.analyzeResume(resumeId);
      const aiResponse = response.data;
      if (aiResponse?.success && aiResponse?.data) {
        setAnalysis(aiResponse.data);
        toast.success('Resume analysis completed');
      } else {
        toast.error(aiResponse?.message || 'Failed to analyze resume');
      }
    } catch (error) {
      toast.error('Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  };

  const fetchResumes = async () => {
    try {
      const data = await uploadService.getResumes();
      setResumes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch resumes:', error);
      setResumes([]);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-primary-600 dark:text-primary-400';
    if (score >= 60) return 'text-amber-600 dark:text-amber-400';
    return 'text-red-650 dark:text-red-400';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-primary-50/50 dark:bg-primary-950/20 border-primary-100/50 dark:border-primary-900/30';
    if (score >= 60) return 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-100/50 dark:border-amber-900/30';
    return 'bg-red-50/55 dark:bg-red-950/20 border-red-100/50 dark:border-red-900/30';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-secondary-200 dark:border-secondary-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white flex items-center space-x-2">
            <span>Resume Scan</span>
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400 mt-1">
            Scan your CV using Gemini AI to cross-verify keywords and improve compatibility.
          </p>
        </div>
      </div>

      {/* Upload Box */}
      <div className="mb-4">
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-300 cursor-pointer ${
            isDragActive 
              ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/20 scale-[0.99]' 
              : 'border-secondary-300 dark:border-secondary-800 hover:border-primary-400/80 dark:hover:border-primary-500/50 hover:bg-secondary-50/20 dark:hover:bg-secondary-900/10'
          }`}
        >
          <input {...getInputProps()} />
          {uploading ? (
            <div className="flex flex-col items-center py-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary-500 mb-4" />
              <p className="text-sm font-bold text-secondary-700 dark:text-secondary-300">Uploading Document...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-16 h-16 bg-primary-50 dark:bg-primary-950/30 border border-primary-100/40 dark:border-primary-900/30 rounded-2xl flex items-center justify-center mx-auto text-primary-600 dark:text-primary-400 shadow-sm">
                <Upload className="w-7 h-7" />
              </div>
              <div>
                <p className="text-base font-extrabold text-secondary-900 dark:text-white">
                  {isDragActive ? 'Drop your resume file here' : 'Drop your resume here, or browse files'}
                </p>
                <p className="text-xs text-secondary-450 mt-1.5">
                  PDF or Word format (doc, docx) up to 5MB
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Resumes Pane */}
      {resumes.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-secondary-900 dark:text-white uppercase tracking-wider">Saved CV Archives</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resumes.slice(0, 4).map((resume) => (
              <div
                key={resume.id}
                className="flex items-center justify-between p-4 glass-morphism-card hover:border-primary-500/20 transition-all"
              >
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="p-2.5 bg-secondary-100/80 dark:bg-secondary-800/80 rounded-xl text-secondary-500 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-secondary-900 dark:text-white text-sm truncate">{resume.fileName}</p>
                    <p className="text-[10px] text-secondary-400 font-semibold mt-0.5">
                      Uploaded {resume.createdAt ? new Date(resume.createdAt).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleAnalyze(resume.id)}
                  className="btn-outline py-1.5 px-3.5 text-xs font-bold shrink-0 ml-2"
                >
                  Analyze
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loading analysis state */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 glass-morphism-card space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
          <div className="text-center">
            <p className="text-sm font-bold text-secondary-800 dark:text-secondary-200">Generating Gemini AI Analysis...</p>
            <p className="text-xs text-secondary-450 mt-1">Checking ATS scores, matching tags, and suggestion improvements.</p>
          </div>
        </div>
      )}

      {/* Analysis Results */}
      {!loading && analysis && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* ATS Score card */}
          <div className={`p-6 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${getScoreBg(analysis.atsScore)}`}>
            <div>
              <div className="inline-flex items-center space-x-1.5 bg-primary-950/40 border border-primary-900/60 px-3 py-1 rounded-full text-[10px] text-primary-400 font-bold mb-2">
                <Sparkles className="w-3 h-3" />
                <span>AI Score Engine</span>
              </div>
              <h3 className="text-xl font-extrabold text-secondary-900 dark:text-white">Gemini ATS Evaluation</h3>
              <p className="text-xs text-secondary-650 dark:text-secondary-400 mt-1">Cross-analyzed with industrial applicant tracking standard markers.</p>
            </div>
            <div className={`text-4xl font-extrabold tracking-tight ${getScoreColor(analysis.atsScore)} shrink-0 bg-white/70 dark:bg-black/25 px-5 py-3 rounded-2xl border border-secondary-200/20`}>
              {analysis.atsScore}%
            </div>
          </div>

          {/* Key Metrics Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Strengths */}
            <div className="glass-morphism-card p-5 space-y-4">
              <div className="flex items-center space-x-2 pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">Strengths</span>
              </div>
              <ul className="space-y-2.5">
                {analysis.strengths?.map((strength, index) => (
                  <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 flex items-start">
                    <span className="mr-2 text-green-500 font-bold">•</span>
                    <span className="leading-relaxed">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Areas for Improvement */}
            <div className="glass-morphism-card p-5 space-y-4">
              <div className="flex items-center space-x-2 pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">Improvement Areas</span>
              </div>
              <ul className="space-y-2.5">
                {analysis.weaknesses?.map((weakness, index) => (
                  <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 flex items-start">
                    <span className="mr-2 text-amber-500 font-bold">•</span>
                    <span className="leading-relaxed">{weakness}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Missing Skills */}
            <div className="glass-morphism-card p-5 space-y-4">
              <div className="flex items-center space-x-2 pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                <span className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">Missing Tags</span>
              </div>
              <ul className="space-y-2.5">
                {analysis.missingSkills?.map((skill, index) => (
                  <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 flex items-start">
                    <span className="mr-2 text-blue-500 font-bold">•</span>
                    <span className="leading-relaxed">{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Suggestions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Certifications */}
            <div className="glass-morphism-card p-6">
              <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                <Award className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">Suggested Certifications</h3>
              </div>
              <ul className="space-y-3">
                {analysis.suggestedCertifications?.map((cert, index) => (
                  <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 bg-secondary-50/50 dark:bg-secondary-900/30 p-2.5 rounded-xl border border-secondary-200/20 leading-relaxed">
                    {cert}
                  </li>
                ))}
              </ul>
            </div>

            {/* Projects */}
            <div className="glass-morphism-card p-6">
              <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                <Lightbulb className="w-4 h-4 text-primary-500" />
                <h3 className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">Suggested Projects</h3>
              </div>
              <ul className="space-y-3">
                {analysis.suggestedProjects?.map((project, index) => (
                  <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 bg-secondary-50/50 dark:bg-secondary-900/30 p-2.5 rounded-xl border border-secondary-200/20 leading-relaxed">
                    {project}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-secondary-200 dark:border-secondary-850">
            <button
              onClick={() => handleAnalyze(lastAnalyzedResumeId)}
              disabled={!lastAnalyzedResumeId}
              className="btn-primary py-2 px-4 text-xs font-semibold flex items-center space-x-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Re-analyze CV</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeAnalyzer;