import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { aiService } from '../../services/aiService';
import { resumeService } from '../../services/resumeService';
import { jobService } from '../../services/jobService';
import { 
  Target, Upload, FileText, Briefcase, 
  CheckCircle, XCircle, AlertCircle, Loader2,
  TrendingUp, Lightbulb, BookOpen, Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

const JobMatchAnalyzer = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [matchResult, setMatchResult] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resumesData, jobsData] = await Promise.all([
        resumeService.getResumes(),
        jobService.getJobs({ page: 0, size: 100 })
      ]);
      setResumes(Array.isArray(resumesData) ? resumesData : []);
      setJobs(jobsData?.content || []);
    } catch (error) {
      toast.error('Failed to load data');
      setResumes([]);
      setJobs([]);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedResume || !selectedJob) {
      toast.error('Please select both a resume and a job');
      return;
    }

    setLoading(true);
    try {
      const response = await aiService.analyzeJobMatch(selectedResume, selectedJob);
      const aiResponse = response.data;
      if (aiResponse?.success && aiResponse?.data) {
        setMatchResult(aiResponse.data);
        toast.success('Job match analysis completed!');
      } else {
        toast.error(aiResponse?.message || 'Failed to analyze job match');
      }
    } catch (error) {
      toast.error('Failed to analyze job match');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    const numScore = parseInt(score);
    if (numScore >= 80) return 'text-primary-600 dark:text-primary-400';
    if (numScore >= 60) return 'text-amber-650 dark:text-amber-400';
    return 'text-red-650 dark:text-red-400';
  };

  const getScoreBg = (score) => {
    const numScore = parseInt(score);
    if (numScore >= 80) return 'bg-primary-50/50 dark:bg-primary-950/20 border-primary-100/50 dark:border-primary-900/30';
    if (numScore >= 60) return 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-100/50 dark:border-amber-900/30';
    return 'bg-red-50/55 dark:bg-red-950/20 border-red-100/50 dark:border-red-900/30';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-secondary-200 dark:border-secondary-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white flex items-center space-x-2">
            <span>Match Analyzer</span>
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400 mt-1">
            Compare target job requirements directly with one of your uploaded CV files.
          </p>
        </div>
      </div>

      {/* Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Resume Selection */}
        <div className="glass-morphism-card p-6">
          <div className="flex items-center space-x-2 mb-4">
            <FileText className="w-4 h-4 text-primary-500" />
            <h2 className="text-sm font-bold text-secondary-950 dark:text-white uppercase tracking-wider">
              1. Choose Resume
            </h2>
          </div>
          <select
            value={selectedResume}
            onChange={(e) => setSelectedResume(e.target.value)}
            className="select-field"
          >
            <option value="">Select a saved resume...</option>
            {resumes.map((resume) => (
              <option key={resume.id} value={resume.id}>
                {resume.fileName} {resume.isCurrent ? '(Current)' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Job Selection */}
        <div className="glass-morphism-card p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Briefcase className="w-4 h-4 text-primary-500" />
            <h2 className="text-sm font-bold text-secondary-950 dark:text-white uppercase tracking-wider">
              2. Choose Target Job
            </h2>
          </div>
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="select-field"
          >
            <option value="">Select a live job posting...</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} - {job.companyName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-center">
        <button
          onClick={handleAnalyze}
          disabled={loading || !selectedResume || !selectedJob}
          className="btn-primary px-8 py-3.5 flex items-center space-x-2.5"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing Keywords...</span>
            </>
          ) : (
            <>
              <Target className="w-4 h-4" />
              <span>Analyze Match Compatibility</span>
            </>
          )}
        </button>
      </div>

      {/* Results View */}
      {matchResult && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Comparison Score */}
          <div className={`p-6 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${getScoreBg(matchResult.matchPercentage)}`}>
            <div>
              <div className="inline-flex items-center space-x-1.5 bg-primary-950/40 border border-primary-900/60 px-3 py-1 rounded-full text-[10px] text-primary-400 font-bold mb-2">
                <Sparkles className="w-3 h-3" />
                <span>AI Comparison Report</span>
              </div>
              <h3 className="text-xl font-extrabold text-secondary-900 dark:text-white">Role Match Score</h3>
              <p className="text-xs text-secondary-650 dark:text-secondary-400 mt-1">Cross-analyzed with requirements, skills, and industry criteria.</p>
            </div>
            <div className={`text-4xl font-extrabold tracking-tight ${getScoreColor(matchResult.matchPercentage)} shrink-0 bg-white/70 dark:bg-black/25 px-5 py-3 rounded-2xl border border-secondary-200/20`}>
              {matchResult.matchPercentage}%
            </div>
          </div>

          {/* AI Narrative Summary */}
          {matchResult.summary && (
            <div className="glass-morphism-card p-6">
              <h3 className="text-sm font-bold text-secondary-950 dark:text-white uppercase tracking-wider mb-3">Narrative Breakdown</h3>
              <p className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 leading-relaxed">{matchResult.summary}</p>
            </div>
          )}

          {/* Tag matches */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Matching Tags */}
            <div className="glass-morphism-card p-6 space-y-4">
              <div className="flex items-center space-x-2 pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <h3 className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">Matching Skills</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {matchResult.matchingSkills?.map((skill, index) => (
                  <span key={index} className="px-2.5 py-1 text-xs font-bold rounded-lg bg-primary-50 text-primary-650 dark:bg-primary-950/20 dark:text-primary-400 border border-primary-100/50 dark:border-primary-900/30">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Missing Tags */}
            <div className="glass-morphism-card p-6 space-y-4">
              <div className="flex items-center space-x-2 pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                <XCircle className="w-4 h-4 text-red-500" />
                <h3 className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">Missing Skills</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {matchResult.missingSkills?.map((skill, index) => (
                  <span key={index} className="px-2.5 py-1 text-xs font-bold rounded-lg bg-red-50 text-red-650 dark:bg-red-950/20 dark:text-red-400 border border-red-100/50 dark:border-red-900/30">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Suggestions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Suggestions list */}
            {matchResult.learningSuggestions && matchResult.learningSuggestions.length > 0 && (
              <div className="glass-morphism-card p-6">
                <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <h3 className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">Skill Upgrades</h3>
                </div>
                <ul className="space-y-3">
                  {matchResult.learningSuggestions.map((suggestion, index) => (
                    <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 flex items-start">
                      <span className="mr-2 text-amber-500 font-bold">•</span>
                      <span className="leading-relaxed">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Improvement list */}
            {matchResult.improvementAreas && matchResult.improvementAreas.length > 0 && (
              <div className="glass-morphism-card p-6">
                <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  <h3 className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">Curriculum Suggestions</h3>
                </div>
                <ul className="space-y-3">
                  {matchResult.improvementAreas.map((area, index) => (
                    <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 flex items-start">
                      <span className="mr-2 text-blue-500 font-bold">•</span>
                      <span className="leading-relaxed">{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default JobMatchAnalyzer;