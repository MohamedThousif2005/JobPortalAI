import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { aiService } from '../../services/aiService';
import {
  Target, Clock, BookOpen, Award,
  Briefcase, Code, Calendar, CheckCircle,
  Loader2, Download, Flame, Trophy,
  ChevronRight, ExternalLink, HelpCircle, Check, Play, RefreshCw, Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

const CareerRoadmap = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeRoadmap, setActiveRoadmap] = useState(null);
  const [selectedDayNumber, setSelectedDayNumber] = useState(1);
  const [completionDetails, setCompletionDetails] = useState(null);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    skill: '',
    duration: '30',
    currentSkillLevel: 'Beginner',
    dailyStudyHours: '2',
    learningGoal: '',
    targetCompany: ''
  });

  const fetchActiveRoadmap = async () => {
    setLoading(true);
    try {
      const response = await aiService.getActiveRoadmap();
      const res = response.data;
      if (res?.success && res?.data) {
        setActiveRoadmap(res.data);
        const firstUncompleted = res.data.days?.find(d => !d.completed);
        if (firstUncompleted) {
          setSelectedDayNumber(firstUncompleted.dayNumber);
        } else if (res.data.days?.length > 0) {
          setSelectedDayNumber(res.data.days[res.data.days.length - 1].dayNumber);
        }
        setActiveTab('dashboard');
        
        if (res.data.completed) {
          fetchCompletionDetails(res.data.id);
        }
      } else {
        setActiveRoadmap(null);
        setActiveTab('create');
      }
    } catch (error) {
      console.error('Error fetching active roadmap:', error);
      setActiveTab('create');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompletionDetails = async (roadmapId) => {
    try {
      const response = await aiService.getCompletionDetails(roadmapId);
      const res = response.data;
      if (res?.success) {
        setCompletionDetails(res.data);
      }
    } catch (error) {
      console.error('Error fetching completion details:', error);
    }
  };

  useEffect(() => {
    fetchActiveRoadmap();
  }, []);

  const handleFormChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!formData.skill || !formData.learningGoal) {
      toast.error('Please fill in the technology skill and your learning goal');
      return;
    }

    setLoading(true);
    try {
      const response = await aiService.generateLearningRoadmap({
        skill: formData.skill,
        duration: parseInt(formData.duration),
        currentSkillLevel: formData.currentSkillLevel,
        dailyStudyHours: parseInt(formData.dailyStudyHours),
        learningGoal: formData.learningGoal,
        targetCompany: formData.targetCompany || null
      });

      const res = response.data;
      if (res?.success) {
        toast.success('Your AI-powered roadmap is ready!');
        fetchActiveRoadmap();
      } else {
        toast.error(res?.message || 'Failed to generate roadmap. Please try again.');
      }
    } catch (error) {
      console.error('Error generating roadmap:', error);
      toast.error('Could not generate learning roadmap. Make sure Gemini API is configured.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (day) => {
    try {
      if (day.completed) {
        const response = await aiService.incompleteRoadmapDay(day.id);
        if (response.data?.success) {
          toast.success('Task marked as incomplete');
          refreshActiveRoadmapState();
        }
      } else {
        const response = await aiService.completeRoadmapDay(day.id);
        if (response.data?.success) {
          toast.success('Task completed! Keep the momentum going! 🎉');
          refreshActiveRoadmapState();
        }
      }
    } catch (error) {
      console.error('Error toggling day completion:', error);
      toast.error('Failed to update task completion');
    }
  };

  const refreshActiveRoadmapState = async () => {
    try {
      const response = await aiService.getActiveRoadmap();
      const res = response.data;
      if (res?.success && res?.data) {
        setActiveRoadmap(res.data);
        if (res.data.completed) {
          fetchCompletionDetails(res.data.id);
          setActiveTab('certificate');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getQuizData = (day) => {
    if (!day || !day.miniQuiz) return null;
    try {
      return JSON.parse(day.miniQuiz);
    } catch (e) {
      return day.miniQuiz;
    }
  };

  const parseJsonList = (jsonStr) => {
    if (!jsonStr) return [];
    try {
      return JSON.parse(jsonStr);
    } catch (e) {
      return [];
    }
  };

  if (loading && !activeRoadmap) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
        <p className="text-sm font-semibold text-secondary-650 dark:text-secondary-400 animate-pulse">
          Crafting your customized learning pathway...
        </p>
      </div>
    );
  }

  const selectedDay = activeRoadmap?.days?.find(d => d.dayNumber === selectedDayNumber);
  const quiz = getQuizData(selectedDay);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-secondary-200 dark:border-secondary-800 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white flex flex-wrap items-center gap-2">
            <span>Career Pathway</span>
            {activeRoadmap && (
              <span className="text-[10px] bg-primary-50 text-primary-650 dark:bg-primary-950/20 dark:text-primary-400 border border-primary-100/40 px-2.5 py-1 rounded-lg font-extrabold uppercase">
                Active: {activeRoadmap.skill}
              </span>
            )}
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400 mt-1">
            Gemini custom curriculum architect configured to job target requirements.
          </p>
        </div>
        {activeRoadmap && (
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to discard your current roadmap? Your progress will be archived.')) {
                setActiveRoadmap(null);
                setActiveTab('create');
              }
            }}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-bold text-red-500 border border-red-200/45 dark:border-red-950/40 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 transition-all duration-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Pathway</span>
          </button>
        )}
      </div>

      {/* Tabs list */}
      {activeRoadmap && (
        <div className="flex border-b border-secondary-200/50 dark:border-secondary-800/40 overflow-x-auto">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-3 px-5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
              activeTab === 'dashboard'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-secondary-500 hover:text-secondary-750'
            }`}
          >
            <Calendar className="w-4 h-4 text-primary-500" />
            <span>Curriculum Timeline</span>
          </button>
          <button
            onClick={() => setActiveTab('task')}
            className={`py-3 px-5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
              activeTab === 'task'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-secondary-500 hover:text-secondary-750'
            }`}
          >
            <BookOpen className="w-4 h-4 text-primary-500" />
            <span>Day {selectedDayNumber} Study Set</span>
          </button>
          {activeRoadmap.completed && (
            <button
              onClick={() => setActiveTab('certificate')}
              className={`py-3 px-5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center space-x-1.5 ${
                activeTab === 'certificate'
                  ? 'border-primary-500 text-primary-650 dark:text-primary-400'
                  : 'border-transparent text-secondary-500 hover:text-secondary-750'
              }`}
            >
              <Award className="w-4 h-4 text-amber-500" />
              <span>Completion Badge</span>
            </button>
          )}
        </div>
      )}

      {/* Form configuration block */}
      {activeTab === 'create' && (
        <div className="max-w-2xl mx-auto glass-morphism-card p-6 sm:p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-primary-50 dark:bg-primary-950/20 border border-primary-100/50 dark:border-primary-900/30 rounded-xl flex items-center justify-center text-primary-600 dark:text-primary-400">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-secondary-900 dark:text-white">
                Define Target Objective
              </h2>
              <p className="text-xs text-secondary-500 dark:text-secondary-405 mt-0.5">
                Set milestones for custom step modules tailored to specific tech targets.
              </p>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 block mb-2">
                  Skill / Technology *
                </label>
                <input
                  type="text"
                  name="skill"
                  value={formData.skill}
                  onChange={handleFormChange}
                  placeholder="e.g. Next.js, Golang"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 block mb-2">
                  Duration *
                </label>
                <select
                  name="duration"
                  value={formData.duration}
                  onChange={handleFormChange}
                  className="select-field text-xs font-semibold"
                >
                  <option value="30">30 Days (Sprint)</option>
                  <option value="45">45 Days</option>
                  <option value="60">60 Days (Detailed)</option>
                  <option value="90">90 Days</option>
                  <option value="120">120 Days (Deep Dive)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 block mb-2">
                  Skill Baseline *
                </label>
                <select
                  name="currentSkillLevel"
                  value={formData.currentSkillLevel}
                  onChange={handleFormChange}
                  className="select-field text-xs font-semibold"
                >
                  <option value="Beginner">Beginner (No background)</option>
                  <option value="Intermediate">Intermediate (Fundamentals down)</option>
                  <option value="Advanced">Advanced (Architect Level)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 block mb-2">
                  Daily Study commitment *
                </label>
                <input
                  type="number"
                  name="dailyStudyHours"
                  value={formData.dailyStudyHours}
                  onChange={handleFormChange}
                  min="1"
                  max="24"
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 block mb-2">
                Main Objective *
              </label>
              <textarea
                name="learningGoal"
                value={formData.learningGoal}
                onChange={handleFormChange}
                placeholder="What exactly do you want to build or accomplish? e.g. Deploying high availability backend services to AWS."
                rows={3}
                className="input-field py-3 resize-none text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 block mb-2">
                Target Company (Optional)
              </label>
              <input
                type="text"
                name="targetCompany"
                value={formData.targetCompany}
                onChange={handleFormChange}
                placeholder="e.g. Stripe, Linear"
                className="input-field"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 flex items-center justify-center space-x-2 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Custom Curriculum...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Generate Custom Pathway</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Stats Dashboard */}
      {activeRoadmap && activeTab === 'dashboard' && (
        <div className="space-y-8 animate-fadeIn">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Streak metrics */}
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-2xl p-5 shadow-md flex items-center justify-between">
              <div>
                <p className="text-[10px] text-orange-100 font-bold uppercase tracking-wider">Current Streak</p>
                <p className="text-3xl font-extrabold mt-1">{activeRoadmap.currentStreak} Days</p>
                <p className="text-xs text-orange-200 mt-2 font-semibold">Peak record: {activeRoadmap.longestStreak} days</p>
              </div>
              <Flame className="w-10 h-10 text-orange-100 animate-pulse" />
            </div>

            {/* Overall progress */}
            <div className="glass-morphism-card p-5 flex flex-col justify-between">
              <div>
                <p className="text-[10px] text-secondary-500 dark:text-secondary-400 font-bold uppercase tracking-wider">Learning Progression</p>
                <p className="text-3xl font-extrabold text-secondary-900 dark:text-white mt-1">
                  {activeRoadmap.progress ? activeRoadmap.progress.toFixed(0) : 0}%
                </p>
              </div>
              <div className="w-full bg-secondary-100 dark:bg-secondary-800 h-2 rounded-full mt-4 overflow-hidden border border-secondary-200/10">
                <div
                  className="bg-primary-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${activeRoadmap.progress || 0}%` }}
                ></div>
              </div>
            </div>

            {/* Total Duration */}
            <div className="glass-morphism-card p-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-secondary-500 dark:text-secondary-400 font-bold uppercase tracking-wider">Roadmap Length</p>
                <p className="text-3xl font-extrabold text-secondary-900 dark:text-white mt-1">{activeRoadmap.duration} Days</p>
                <p className="text-xs text-secondary-500 mt-2 font-semibold">
                  Goal: {activeRoadmap.dailyStudyHours} hrs/day
                </p>
              </div>
              <Clock className="w-8 h-8 text-primary-500" />
            </div>

            {/* Estimation */}
            <div className="glass-morphism-card p-5 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-secondary-500 dark:text-secondary-400 font-bold uppercase tracking-wider">Completion Target</p>
                <p className="text-base font-extrabold text-secondary-900 dark:text-white mt-2">
                  {activeRoadmap.startDate ? new Date(new Date(activeRoadmap.startDate).getTime() + (activeRoadmap.duration * 24 * 60 * 60 * 1000)).toLocaleDateString() : 'N/A'}
                </p>
                <p className="text-[10px] text-primary-600 dark:text-primary-400 mt-2 font-bold flex items-center space-x-1">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Maintain daily consistency</span>
                </p>
              </div>
              <Trophy className="w-8 h-8 text-yellow-500" />
            </div>
          </div>

          {/* Timeline Grid */}
          <div className="glass-morphism-card p-6">
            <h3 className="text-sm font-bold text-secondary-900 dark:text-white mb-2 uppercase tracking-wider flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-primary-500" />
              <span>Step-by-Step Learning Timeline</span>
            </h3>
            <p className="text-xs text-secondary-505 mb-6">
              Green indices indicate completed days. Click any module slot to check required concepts and quizzes.
            </p>

            <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-10 gap-3">
              {activeRoadmap.days?.map((day) => {
                let dayBg = 'bg-secondary-50 dark:bg-secondary-900/30 text-secondary-700 dark:text-secondary-300 border-secondary-200/20 dark:border-secondary-800/40';
                
                if (day.completed) {
                  dayBg = 'bg-primary-500 text-white border-transparent shadow-md shadow-primary-500/10';
                } else if (day.dayNumber === selectedDayNumber) {
                  dayBg = 'bg-white dark:bg-secondary-750 text-secondary-900 dark:text-white border-primary-500 shadow-md ring-2 ring-primary-500/20';
                }

                return (
                  <button
                    key={day.id}
                    onClick={() => {
                      setSelectedDayNumber(day.dayNumber);
                      setActiveTab('task');
                      setQuizAnswer(null);
                      setQuizSubmitted(false);
                    }}
                    className={`h-11 rounded-xl border flex items-center justify-center text-xs font-extrabold transition-all duration-200 hover:scale-105 active:scale-95 ${dayBg}`}
                  >
                    <span>D{day.dayNumber}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Task Day Details */}
      {activeRoadmap && activeTab === 'task' && selectedDay && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
          
          <div className="lg:col-span-2 space-y-6">
            
            {/* Concept Info Card */}
            <div className="glass-morphism-card p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-secondary-100/50 dark:border-secondary-800/40">
                <div>
                  <span className="px-2.5 py-0.5 bg-primary-50 text-primary-650 dark:bg-primary-950/20 dark:text-primary-400 text-[10px] font-bold rounded-lg border border-primary-100/55 uppercase tracking-wider">
                    Day {selectedDay.dayNumber} • {selectedDay.difficulty} Level
                  </span>
                  <h2 className="text-xl font-extrabold text-secondary-900 dark:text-white mt-2">
                    {selectedDay.topic}
                  </h2>
                </div>
                <div className="flex items-center text-xs font-bold text-secondary-600 dark:text-secondary-300 space-x-1.5 bg-secondary-50/50 dark:bg-secondary-900/30 px-3 py-1.5 rounded-xl border border-secondary-200/20 shrink-0">
                  <Clock className="w-3.5 h-3.5 text-primary-500" />
                  <span>{selectedDay.estimatedTime} hr commitment</span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-xs font-bold text-secondary-950 dark:text-white uppercase tracking-wider">
                  Conceptual Explanation
                </h3>
                <p className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 mt-2.5 leading-relaxed">
                  {selectedDay.conceptExplanation}
                </p>
              </div>

              {/* Best Practices */}
              <div className="border-t border-secondary-100/50 dark:border-secondary-800/40 pt-5">
                <h3 className="text-xs font-bold text-secondary-950 dark:text-white uppercase tracking-wider">
                  Important Notes & Architecture Details
                </h3>
                <div className="mt-3 bg-secondary-50/50 dark:bg-secondary-900/30 border border-secondary-200/20 p-4 rounded-2xl text-xs font-semibold text-secondary-650 dark:text-secondary-300 leading-relaxed whitespace-pre-line">
                  {selectedDay.learningNotes}
                </div>
              </div>
            </div>

            {/* Hands-on Exercise Card */}
            <div className="glass-morphism-card p-6">
              <h3 className="text-sm font-bold text-secondary-900 dark:text-white mb-2 flex items-center space-x-2">
                <Code className="w-4 h-4 text-primary-500" />
                <span>Practice Scenario</span>
              </h3>
              <p className="text-xs text-secondary-500 mb-4">
                Execute and build code to test this scenario on local compilers.
              </p>
              <div className="bg-primary-50/20 dark:bg-primary-950/10 border border-primary-200/20 p-4 rounded-2xl text-xs font-mono text-secondary-800 dark:text-secondary-200 leading-relaxed whitespace-pre-line">
                {selectedDay.practiceTask}
              </div>
            </div>

            {/* Quiz Checkpoint */}
            {quiz && (
              <div className="glass-morphism-card p-6 space-y-4">
                <h3 className="text-sm font-bold text-secondary-900 dark:text-white flex items-center space-x-2 border-b border-secondary-100/50 dark:border-secondary-800/40 pb-3">
                  <HelpCircle className="w-4 h-4 text-primary-500" />
                  <span>Interactive Checkpoint</span>
                </h3>
                
                {typeof quiz === 'string' ? (
                  <p className="text-xs font-semibold text-secondary-700 dark:text-secondary-300 bg-secondary-50/50 dark:bg-secondary-900/30 p-4 rounded-2xl border border-secondary-200/20">
                    {quiz}
                  </p>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs font-bold text-secondary-900 dark:text-white">
                      {quiz.question || quiz.quizQuestion}
                    </p>

                    <div className="grid grid-cols-1 gap-3">
                      {(quiz.options || quiz.choices || []).map((opt, idx) => (
                        <button
                          key={idx}
                          disabled={quizSubmitted}
                          onClick={() => setQuizAnswer(idx)}
                          className={`p-3 text-left rounded-xl border text-xs font-semibold transition-all flex items-center justify-between ${
                            quizSubmitted
                              ? idx === (quiz.correctAnswerIndex || quiz.correctIndex)
                                ? 'bg-green-50/60 dark:bg-green-950/20 border-green-500 text-green-700 dark:text-green-400 font-bold'
                                : idx === quizAnswer
                                  ? 'bg-red-50/60 dark:bg-red-950/20 border-red-500 text-red-700 dark:text-red-400 font-bold'
                                  : 'bg-secondary-50/50 dark:bg-secondary-900/30 border-secondary-200/20 text-secondary-400'
                              : quizAnswer === idx
                                ? 'bg-primary-50 dark:bg-primary-950/20 border-primary-500 text-primary-700 dark:text-primary-400 ring-2 ring-primary-500/20 font-bold'
                                : 'bg-secondary-50/50 dark:bg-secondary-900/20 border-secondary-200/20 hover:bg-secondary-100/50 dark:hover:bg-secondary-800'
                          }`}
                        >
                          <span>{opt}</span>
                          {quizSubmitted && idx === (quiz.correctAnswerIndex || quiz.correctIndex) && (
                            <CheckCircle className="w-4 h-4 text-green-500 shrink-0 ml-2" />
                          )}
                        </button>
                      ))}
                    </div>

                    {!quizSubmitted ? (
                      <button
                        onClick={() => {
                          if (quizAnswer === null) {
                            toast.error('Please select an option');
                            return;
                          }
                          setQuizSubmitted(true);
                          const correctIdx = (quiz.correctAnswerIndex || quiz.correctIndex);
                          if (quizAnswer === correctIdx) {
                            toast.success('Correct answer! Awesome job! 🌟');
                          } else {
                            toast.error('Incorrect answer. Check the correct option highlighted in green.');
                          }
                        }}
                        className="btn-primary py-2 px-5 text-xs font-bold"
                      >
                        Submit Checkpoint
                      </button>
                    ) : (
                      <div className="bg-secondary-50/50 dark:bg-secondary-900/30 p-4 rounded-2xl border border-secondary-200/25 text-xs font-semibold">
                        <span className="font-bold text-secondary-900 dark:text-white block mb-1">Explanation:</span>
                        <span className="text-secondary-500 dark:text-secondary-400 leading-relaxed block">
                          {quiz.explanation || 'Review the daily notes to learn why this answer is correct.'}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">
            
            {/* Complete slot card */}
            <div className="glass-morphism-card p-6 text-center space-y-6">
              <p className="text-xs text-secondary-400 font-bold uppercase tracking-wider">
                Module Completion status
              </p>
              
              <div className="flex justify-center">
                {selectedDay.completed ? (
                  <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 border border-primary-100/50 flex items-center justify-center">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-secondary-100/60 dark:bg-secondary-850 text-secondary-400 border border-secondary-200/20 flex items-center justify-center">
                    <Clock className="w-6 h-6" />
                  </div>
                )}
              </div>

              <button
                onClick={() => handleToggleTask(selectedDay)}
                className={`w-full py-3 rounded-xl font-bold text-xs tracking-wide transition-all ${
                  selectedDay.completed
                    ? 'bg-secondary-105 hover:bg-secondary-200 dark:bg-secondary-800 dark:hover:bg-secondary-750 text-secondary-700 dark:text-secondary-300'
                    : 'btn-primary'
                }`}
              >
                {selectedDay.completed ? 'Mark as Incomplete' : 'Complete Daily Study Block'}
              </button>
            </div>

            {/* Study reference links */}
            <div className="glass-morphism-card p-5 space-y-4">
              <div className="flex items-center space-x-2 border-b border-secondary-100/50 dark:border-secondary-800/40 pb-3">
                <BookOpen className="w-4 h-4 text-primary-500" />
                <h3 className="text-xs font-bold text-secondary-900 dark:text-white uppercase tracking-wider">
                  Vetted References
                </h3>
              </div>
              
              <p className="text-[11px] text-secondary-450 leading-relaxed">
                Gemini recommended study references mapped specifically to these technical domains:
              </p>

              <div className="space-y-2">
                {parseJsonList(selectedDay.resources).map((res, index) => (
                  <a
                    key={index}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-secondary-50/50 dark:bg-secondary-900/30 rounded-xl border border-secondary-200/20 hover:border-primary-500 transition-colors group"
                  >
                    <span className="text-[11px] font-bold text-secondary-800 dark:text-secondary-250 truncate group-hover:text-primary-650 pr-2">
                      {res.name}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-secondary-400 shrink-0 group-hover:text-primary-500" />
                  </a>
                ))}
              </div>
            </div>

            <button
              onClick={() => setActiveTab('dashboard')}
              className="w-full btn-outline py-2.5 text-xs font-bold flex items-center justify-center space-x-1.5"
            >
              <span>Back to Timeline</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Certificate Panel */}
      {activeRoadmap && activeTab === 'certificate' && completionDetails && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* Certificate */}
          <div className="bg-gradient-to-br from-secondary-900 to-black text-white p-8 sm:p-12 rounded-3xl relative overflow-hidden border border-secondary-850 shadow-2xl flex flex-col items-center text-center">
            
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-yellow-500/5 rounded-full blur-3xl"></div>

            <div className="border-4 border-yellow-500/20 p-2 rounded-full mb-6">
              <div className="bg-gradient-to-r from-yellow-400 to-amber-500 p-4 rounded-full text-black shadow-lg">
                <Award className="w-9 h-9" />
              </div>
            </div>

            <span className="text-[10px] text-yellow-400 font-extrabold tracking-widest uppercase">
              AI Professional Certification
            </span>
            
            <h2 className="text-3xl font-extrabold mt-3 tracking-tight font-serif">
              Certificate of Completion
            </h2>

            <div className="w-20 h-0.5 bg-yellow-500/30 my-6"></div>

            <p className="text-secondary-400 text-xs">
              This is proudly presented to
            </p>
            <p className="text-2xl font-extrabold text-white mt-1 tracking-wide">
              {completionDetails.userName}
            </p>

            <p className="text-secondary-400 text-xs mt-6 max-w-sm leading-relaxed">
              for successfully mastering and completing the structured, AI-guided learning curriculum of
            </p>
            <p className="text-lg font-extrabold text-yellow-405 mt-2">
              {completionDetails.skill} ({completionDetails.duration} Days)
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 w-full max-w-xl border-t border-secondary-800/80 pt-8 mt-10">
              <div className="flex flex-col items-center">
                <span className="font-serif italic text-secondary-200 text-xs">AI Mentor Gemini</span>
                <span className="text-[9px] text-secondary-500 mt-1 uppercase tracking-wider">Curriculum Architect</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-secondary-300 font-mono">
                  {completionDetails.completionDate ? new Date(completionDetails.completionDate).toLocaleDateString() : new Date().toLocaleDateString()}
                </span>
                <span className="text-[9px] text-secondary-500 mt-1 uppercase tracking-wider">Graduation Date</span>
              </div>
            </div>

            <div className="text-[9px] text-secondary-600 mt-8 font-mono">
              Verification ID: {completionDetails.certificateId}
            </div>
            
            <button
              onClick={() => window.print()}
              className="mt-8 flex items-center space-x-1.5 px-5 py-2.5 bg-yellow-500 hover:bg-yellow-600 text-black font-extrabold text-xs rounded-xl shadow-lg transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Print Credentials</span>
            </button>
          </div>

          {/* Recommendations suggestions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Next skill list */}
            <div className="glass-morphism-card p-5 space-y-4">
              <h3 className="text-xs font-bold text-secondary-900 dark:text-white uppercase tracking-wider flex items-center space-x-2 border-b border-secondary-100/50 dark:border-secondary-800/40 pb-3">
                <Code className="w-4 h-4 text-primary-500" />
                <span>Next Skills</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {completionDetails.nextSkills?.map((skill, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-primary-50 text-primary-650 dark:bg-primary-950/20 dark:text-primary-400 text-[10px] font-bold rounded-lg border border-primary-100/40"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Courses recommended */}
            <div className="glass-morphism-card p-5 space-y-3">
              <h3 className="text-xs font-bold text-secondary-900 dark:text-white uppercase tracking-wider flex items-center space-x-2 border-b border-secondary-100/50 dark:border-secondary-800/40 pb-3">
                <BookOpen className="w-4 h-4 text-primary-500" />
                <span>Recommended Courses</span>
              </h3>
              <ul className="space-y-2 text-xs font-semibold text-secondary-650 dark:text-secondary-300">
                {completionDetails.relatedCourses?.map((course, i) => (
                  <li key={i} className="flex items-start">
                    <span className="text-primary-500 mr-2 font-bold">•</span>
                    <span className="leading-relaxed">{course}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommended Certs */}
            <div className="glass-morphism-card p-5 space-y-3">
              <h3 className="text-xs font-bold text-secondary-900 dark:text-white uppercase tracking-wider flex items-center space-x-2 border-b border-secondary-100/50 dark:border-secondary-800/40 pb-3">
                <Award className="w-4 h-4 text-primary-500" />
                <span>Target Certifications</span>
              </h3>
              <ul className="space-y-2 text-xs font-semibold text-secondary-650 dark:text-secondary-300">
                {completionDetails.recommendedCertifications?.map((cert, i) => (
                  <li key={i} className="flex items-start">
                    <span className="text-yellow-500 mr-2">★</span>
                    <span className="leading-relaxed">{cert}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Platform Matching Jobs */}
          <div className="glass-morphism-card p-6">
            <h3 className="text-sm font-bold text-secondary-900 dark:text-white mb-1 uppercase tracking-wider flex items-center space-x-2">
              <Briefcase className="w-4 h-4 text-primary-500" />
              <span>Jobs Matching Certificate</span>
            </h3>
            <p className="text-xs text-secondary-500 mb-6">
              Directly match credentials against live portal job postings looking for: {completionDetails.skill}
            </p>

            {completionDetails.matchingJobs?.length === 0 ? (
              <div className="text-center py-10 text-xs font-bold text-secondary-400 border border-dashed border-secondary-200/40 rounded-2xl">
                No matched openings currently available. Check boards frequently!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completionDetails.matchingJobs?.map((job) => (
                  <div
                    key={job.id}
                    className="p-4 border border-secondary-100/50 dark:border-secondary-800/40 bg-secondary-50/50 dark:bg-secondary-900/30 rounded-2xl flex flex-col justify-between"
                  >
                    <div>
                      <h4 className="font-bold text-secondary-900 dark:text-white text-xs">
                        {job.title}
                      </h4>
                      <p className="text-xs text-secondary-500 mt-1 font-semibold">
                        {job.companyName}
                      </p>
                      <div className="flex flex-wrap gap-3 mt-3 text-[10px] text-secondary-600 dark:text-secondary-400 font-bold">
                        <span>📍 {job.location || 'Remote'}</span>
                        <span>💼 Exp: {job.experienceRequired || 'Not specified'}</span>
                        {job.salaryMin && (
                          <span>💰 ${job.salaryMin} - ${job.salaryMax}</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/jobs/${job.id}`)}
                      className="mt-4 w-full py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold transition-colors"
                    >
                      View Details
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerRoadmap;