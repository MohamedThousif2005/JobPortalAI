import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { aiService } from '../../services/aiService';
import { 
  FileText, Download, RefreshCw, 
  User, GraduationCap, Briefcase, Code, Award,
  Eye, Edit, Save, Copy, Check, Loader2, Sparkles, ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';

const ResumeBuilder = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [generatedResume, setGeneratedResume] = useState(null);
  const [activeTab, setActiveTab] = useState('resume');
  const [copiedText, setCopiedText] = useState('');
  const [formData, setFormData] = useState({
    personalInfo: '',
    education: '',
    skills: '',
    projects: '',
    experience: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedText(key);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedText(''), 2000);
  };

  const handleGenerate = async () => {
    if (!formData.personalInfo || !formData.education || !formData.skills) {
      toast.error('Please fill in at least personal info, education, and skills');
      return;
    }

    setLoading(true);
    try {
      const response = await aiService.buildResume(formData);
      const aiResponse = response.data;
      if (aiResponse?.success && aiResponse?.data) {
        setGeneratedResume(aiResponse.data);
        toast.success('Resume generated successfully!');
      } else {
        toast.error(aiResponse?.message || 'Failed to generate resume');
      }
    } catch (error) {
      toast.error('Failed to generate resume');
    } finally {
      setLoading(false);
    }
  };

  const sections = [
    {
      id: 'personalInfo',
      name: 'Personal Information',
      icon: User,
      placeholder: 'Name, email, phone, location, LinkedIn link...',
      rows: 3
    },
    {
      id: 'education',
      name: 'Education History',
      icon: GraduationCap,
      placeholder: 'University details, degree, dates, GPA, notable modules...',
      rows: 3
    },
    {
      id: 'skills',
      name: 'Skills Portfolio',
      icon: Code,
      placeholder: 'List technical, soft, project management skills...',
      rows: 3
    },
    {
      id: 'projects',
      name: 'Project Milestones',
      icon: Award,
      placeholder: 'Title, technologies used, role description, outcomes...',
      rows: 3
    },
    {
      id: 'experience',
      name: 'Work History',
      icon: Briefcase,
      placeholder: 'Company, job title, accomplishments, timeline...',
      rows: 3
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-secondary-200 dark:border-secondary-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white flex items-center space-x-2">
            <span>CV Architect</span>
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400 mt-1">
            Build premium summaries and tailored cover letters in seconds.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Input Details Column */}
        <div className="glass-morphism-card p-6 space-y-6">
          <div className="flex items-center space-x-2.5 pb-4 border-b border-secondary-100/50 dark:border-secondary-800/40">
            <Edit className="w-4 h-4 text-primary-500" />
            <h2 className="text-sm font-bold text-secondary-900 dark:text-white uppercase tracking-wider">
              Profile Metadata
            </h2>
          </div>

          <div className="space-y-4">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.id} className="space-y-1.5">
                  <label className="text-xs font-bold text-secondary-500 dark:text-secondary-400 flex items-center gap-1.5 uppercase tracking-wider">
                    <Icon className="w-3.5 h-3.5 text-primary-500" />
                    {section.name}
                  </label>
                  <textarea
                    name={section.id}
                    value={formData[section.id]}
                    onChange={handleChange}
                    placeholder={section.placeholder}
                    rows={section.rows}
                    className="input-field py-2 text-xs"
                  />
                </div>
              );
            })}
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full btn-primary py-3.5 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Architecting Resume...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>Build Tailored Assets</span>
              </>
            )}
          </button>
        </div>

        {/* Live Preview Column */}
        <div className="glass-morphism-card p-6 flex flex-col min-h-[500px]">
          
          <div className="flex items-center justify-between border-b border-secondary-100/50 dark:border-secondary-800/40 pb-4 mb-6">
            <div className="flex items-center space-x-2">
              <Eye className="w-4 h-4 text-primary-500" />
              <h2 className="text-sm font-bold text-secondary-900 dark:text-white uppercase tracking-wider">
                Document Preview
              </h2>
            </div>
            {generatedResume && (
              <div className="flex bg-secondary-100/55 dark:bg-secondary-800 rounded-xl p-1 border border-secondary-200/20">
                <button
                  onClick={() => setActiveTab('resume')}
                  className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-colors ${
                    activeTab === 'resume'
                      ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white shadow-sm'
                      : 'text-secondary-500 dark:text-secondary-450 hover:text-secondary-900 dark:hover:text-white'
                  }`}
                >
                  ATS Details
                </button>
                <button
                  onClick={() => setActiveTab('coverLetter')}
                  className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-colors ${
                    activeTab === 'coverLetter'
                      ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white shadow-sm'
                      : 'text-secondary-500 dark:text-secondary-450 hover:text-secondary-900 dark:hover:text-white'
                  }`}
                >
                  Cover Letter
                </button>
              </div>
            )}
          </div>

          {!generatedResume ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
              <div className="w-14 h-14 bg-secondary-100/60 dark:bg-secondary-850 border border-secondary-200/25 rounded-2xl flex items-center justify-center text-secondary-400">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-secondary-800 dark:text-secondary-200">
                  Ready for Generation
                </p>
                <p className="text-xs text-secondary-450 mt-1 max-w-xs leading-relaxed">
                  Provide metadata details on the left, then trigger Gemini to build custom application templates.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 space-y-6 overflow-y-auto max-h-[550px] pr-1.5 scrollbar-hide">
              {activeTab === 'resume' ? (
                <div className="space-y-6">
                  
                  {/* Summary */}
                  {generatedResume.professionalSummary && (
                    <div className="space-y-2 pb-4 border-b border-secondary-100/50 dark:border-secondary-800/40">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-secondary-900 dark:text-white text-xs uppercase tracking-wider">
                          Summary Profile
                        </h3>
                        <button
                          onClick={() => handleCopy(generatedResume.professionalSummary, 'summary')}
                          className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl text-secondary-400 hover:text-secondary-750 dark:hover:text-white transition-colors"
                        >
                          {copiedText === 'summary' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <p className="text-xs text-secondary-650 dark:text-secondary-300 leading-relaxed font-semibold">
                        {generatedResume.professionalSummary}
                      </p>
                    </div>
                  )}

                  {/* Career Objective */}
                  {generatedResume.careerObjective && (
                    <div className="space-y-2 pb-4 border-b border-secondary-100/50 dark:border-secondary-800/40">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-secondary-900 dark:text-white text-xs uppercase tracking-wider">
                          Objective Focus
                        </h3>
                        <button
                          onClick={() => handleCopy(generatedResume.careerObjective, 'objective')}
                          className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl text-secondary-400 hover:text-secondary-750 dark:hover:text-white transition-colors"
                        >
                          {copiedText === 'objective' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <p className="text-xs text-secondary-650 dark:text-secondary-300 leading-relaxed font-semibold">
                        {generatedResume.careerObjective}
                      </p>
                    </div>
                  )}

                  {/* Highlights */}
                  {generatedResume.achievementHighlights && generatedResume.achievementHighlights.length > 0 && (
                    <div className="space-y-2 pb-4 border-b border-secondary-100/50 dark:border-secondary-800/40">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-secondary-900 dark:text-white text-xs uppercase tracking-wider">
                          Key Achievements
                        </h3>
                        <button
                          onClick={() => handleCopy(generatedResume.achievementHighlights.join('\n'), 'achievements')}
                          className="p-1.5 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl text-secondary-400 hover:text-secondary-750 dark:hover:text-white transition-colors"
                        >
                          {copiedText === 'achievements' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <ul className="space-y-1.5 text-xs text-secondary-650 dark:text-secondary-300 font-semibold list-disc pl-4">
                        {generatedResume.achievementHighlights.map((highlight, index) => (
                          <li key={index} className="leading-relaxed">{highlight}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Project Descriptions */}
                  {generatedResume.projectDescriptions && Object.keys(generatedResume.projectDescriptions).length > 0 && (
                    <div className="space-y-3 pb-4 border-b border-secondary-100/50 dark:border-secondary-800/40">
                      <h3 className="font-bold text-secondary-900 dark:text-white text-xs uppercase tracking-wider">
                        Tailored Projects
                      </h3>
                      <div className="space-y-3">
                        {Object.entries(generatedResume.projectDescriptions).map(([key, desc]) => (
                          <div key={key} className="bg-secondary-50/50 dark:bg-secondary-900/30 p-3 rounded-2xl border border-secondary-200/25">
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-primary-650 dark:text-primary-400">{key}</span>
                              <button
                                onClick={() => handleCopy(desc, key)}
                                className="p-1 hover:bg-secondary-105 rounded-lg text-secondary-400 transition-colors"
                              >
                                {copiedText === key ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                            <p className="text-xs text-secondary-600 dark:text-secondary-305 leading-relaxed font-semibold">
                              {desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Skill Descriptions */}
                  {generatedResume.skillDescriptions && Object.keys(generatedResume.skillDescriptions).length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-bold text-secondary-900 dark:text-white text-xs uppercase tracking-wider">
                        Competency Breakdown
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {Object.entries(generatedResume.skillDescriptions).map(([skill, desc]) => (
                          <div key={skill} className="bg-secondary-50/50 dark:bg-secondary-900/30 p-3 rounded-2xl border border-secondary-200/25 flex flex-col justify-between">
                            <div>
                              <span className="text-xs font-bold text-secondary-900 dark:text-white">{skill}</span>
                              <p className="text-[10px] font-semibold text-secondary-500 mt-1 leading-relaxed">
                                {desc}
                              </p>
                            </div>
                            <div className="flex justify-end mt-2 pt-2 border-t border-secondary-100/50 dark:border-secondary-800/30">
                              <button
                                onClick={() => handleCopy(`${skill}: ${desc}`, `skill-${skill}`)}
                                className="p-1 text-secondary-400 hover:text-secondary-600 dark:hover:text-white transition-colors"
                              >
                                {copiedText === `skill-${skill}` ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                    <h3 className="font-bold text-secondary-900 dark:text-white text-xs uppercase tracking-wider">
                      Executive Cover Letter
                    </h3>
                    <button
                      onClick={() => handleCopy(generatedResume.coverLetter, 'coverLetterText')}
                      className="btn-outline py-1 px-3 text-[10px] font-bold flex items-center space-x-1.5"
                    >
                      {copiedText === 'coverLetterText' ? (
                        <>
                          <Check className="w-3 h-3 text-green-500" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Letter</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="bg-secondary-50/50 dark:bg-secondary-900/30 p-4 rounded-2xl border border-secondary-200/25 whitespace-pre-line text-xs font-semibold text-secondary-650 dark:text-secondary-300 leading-relaxed">
                    {generatedResume.coverLetter}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;