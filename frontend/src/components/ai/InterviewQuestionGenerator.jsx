import React, { useState } from 'react';
import { aiService } from '../../services/aiService';
import {
  MessageSquare, Briefcase, Building, 
  Star, Loader2, Copy, RefreshCw,
  User, Code, Lightbulb, Sparkles, ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';

const InterviewQuestionGenerator = () => {
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState(null);
  const [formData, setFormData] = useState({
    company: '',
    role: '',
    experience: 'MID',
    difficulty: 'MEDIUM'
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleGenerate = async () => {
    if (!formData.company || !formData.role) {
      toast.error('Please enter company and role');
      return;
    }

    setLoading(true);
    try {
      const response = await aiService.generateInterviewQuestions(formData);
      const aiResponse = response.data;
      if (aiResponse?.success && aiResponse?.data) {
        setQuestions(aiResponse.data);
        toast.success('Interview questions generated!');
      } else {
        toast.error(aiResponse?.message || 'Failed to generate questions');
      }
    } catch (error) {
      toast.error('Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const questionCategories = [
    { key: 'hrQuestions', icon: User, label: 'HR & Culture', color: 'bg-blue-50 text-blue-650 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30' },
    { key: 'technicalQuestions', icon: Code, label: 'Technical Core', color: 'bg-purple-50 text-purple-650 dark:bg-purple-950/20 dark:text-purple-400 border border-purple-100/50 dark:border-purple-900/30' },
    { key: 'codingQuestions', icon: Lightbulb, label: 'Coding & Algorithmic', color: 'bg-primary-50 text-primary-650 dark:bg-primary-950/20 dark:text-primary-400 border border-primary-100/50 dark:border-primary-900/30' },
    { key: 'scenarioQuestions', icon: Briefcase, label: 'System Design & Scenarios', color: 'bg-amber-50 text-amber-650 dark:bg-amber-950/20 dark:text-amber-450 border border-amber-100/50 dark:border-amber-900/30' }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-secondary-200 dark:border-secondary-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white flex items-center space-x-2">
            <span>Interview Trainer</span>
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400 mt-1">
            Target company interview sets simulated via Gemini AI.
          </p>
        </div>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Company Card */}
        <div className="glass-morphism-card p-5">
          <div className="flex items-center space-x-2 mb-3">
            <Building className="w-4 h-4 text-primary-500" />
            <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400">
              Target Company
            </label>
          </div>
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={handleChange}
            placeholder="e.g., Stripe, Vercel"
            className="input-field"
          />
        </div>

        {/* Role Card */}
        <div className="glass-morphism-card p-5">
          <div className="flex items-center space-x-2 mb-3">
            <Briefcase className="w-4 h-4 text-primary-500" />
            <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400">
              Target Role
            </label>
          </div>
          <input
            type="text"
            name="role"
            value={formData.role}
            onChange={handleChange}
            placeholder="e.g., Frontend Engineer"
            className="input-field"
          />
        </div>

        {/* Selects Card */}
        <div className="glass-morphism-card p-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400 block mb-3">
                Experience
              </label>
              <select
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                className="select-field"
              >
                <option value="JUNIOR">Junior</option>
                <option value="MID">Mid</option>
                <option value="SENIOR">Senior</option>
                <option value="LEAD">Lead</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400 block mb-3">
                Difficulty
              </label>
              <select
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
                className="select-field"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Button */}
      <div className="flex justify-center pt-2">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="btn-primary px-8 py-3.5 flex items-center space-x-2.5"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generating Interview Prep...</span>
            </>
          ) : (
            <>
              <MessageSquare className="w-4 h-4" />
              <span>Generate Questions</span>
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Questions Output */}
      {questions && (
        <div className="space-y-6 animate-fadeIn">
          {questionCategories.map((category) => {
            const items = questions[category.key];
            if (!items || items.length === 0) return null;

            return (
              <div key={category.key} className="glass-morphism-card p-6">
                <div className="flex items-center justify-between pb-4 border-b border-secondary-100/50 dark:border-secondary-800/40 mb-5">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2.5 rounded-xl ${category.color} flex items-center justify-center`}>
                      <category.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-base text-secondary-900 dark:text-white">
                      {category.label}
                    </h3>
                  </div>
                  <button
                    onClick={() => copyToClipboard(items.join('\n\n'))}
                    className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-xl text-secondary-400 hover:text-secondary-600 dark:hover:text-white transition-all duration-200"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>

                <ul className="space-y-3">
                  {items.map((question, index) => (
                    <li key={index} className="flex items-start space-x-3 p-3.5 bg-secondary-50/50 dark:bg-secondary-900/20 border border-secondary-200/20 dark:border-secondary-800/30 rounded-2xl">
                      <span className="text-xs font-extrabold text-primary-600 dark:text-primary-400 shrink-0 mt-0.5">
                        {index + 1}.
                      </span>
                      <span className="text-xs font-semibold text-secondary-750 dark:text-secondary-305 leading-relaxed">
                        {question}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          {/* Expert Tips */}
          {questions.tipsForSuccess && questions.tipsForSuccess.length > 0 && (
            <div className="p-6 rounded-3xl bg-gradient-to-r from-primary-50/50 to-blue-50/50 dark:from-primary-950/20 dark:to-blue-950/20 border border-primary-150/40 dark:border-primary-900/30">
              <div className="flex items-center space-x-2.5 mb-4">
                <div className="p-1 bg-amber-500/20 border border-amber-500/30 rounded-lg text-amber-500">
                  <Star className="w-4 h-4 fill-amber-500" />
                </div>
                <h3 className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">
                  Success Strategies
                </h3>
              </div>
              <ul className="space-y-3">
                {questions.tipsForSuccess.map((tip, index) => (
                  <li key={index} className="flex items-start text-xs font-semibold text-secondary-650 dark:text-secondary-300">
                    <span className="mr-2 text-primary-500">💡</span>
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default InterviewQuestionGenerator;