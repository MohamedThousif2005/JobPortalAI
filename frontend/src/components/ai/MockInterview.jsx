import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { aiService } from '../../services/aiService';
import {
  Mic, MicOff, Send, Loader2, 
  CheckCircle, XCircle, AlertCircle,
  BarChart3, Clock, User, Briefcase, Sparkles, ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';

const MockInterview = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [questionHistory, setQuestionHistory] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [formData, setFormData] = useState({
    jobTitle: '',
    companyName: '',
    experienceLevel: 'MID'
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const startInterview = async () => {
    if (!formData.jobTitle) {
      toast.error('Please enter a job title');
      return;
    }

    setLoading(true);
    try {
      const response = await aiService.generateInterviewQuestions({
        company: formData.companyName || 'Tech Company',
        role: formData.jobTitle,
        experience: formData.experienceLevel,
        difficulty: 'MEDIUM'
      });
      
      const aiResponse = response.data;
      const questions = aiResponse?.data;
      const firstQuestion = questions?.hrQuestions?.[0] || 
                          questions?.technicalQuestions?.[0] || 
                          'Tell me about yourself';
      
      setCurrentQuestion(firstQuestion);
      setInterviewStarted(true);
      toast.success('Interview started! Answer the question below.');
    } catch (error) {
      toast.error('Failed to start interview');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!userAnswer.trim()) {
      toast.error('Please provide an answer');
      return;
    }

    setLoading(true);
    try {
      const response = await aiService.evaluateMockInterview({
        sessionId: null,
        question: currentQuestion,
        answer: userAnswer,
        jobTitle: formData.jobTitle,
        experienceLevel: formData.experienceLevel
      });

      const aiResponse = response.data;
      const evaluationData = aiResponse?.data || aiResponse;
      setEvaluation(evaluationData);
      
      setQuestionHistory([
        ...questionHistory,
        { question: currentQuestion, answer: userAnswer, evaluation: evaluationData }
      ]);

      const nextQuestion = await getNextQuestion();
      setCurrentQuestion(nextQuestion);
      setUserAnswer('');
      
      toast.success('Answer evaluated! Next question ready.');
    } catch (error) {
      toast.error('Failed to evaluate answer');
    } finally {
      setLoading(false);
    }
  };

  const getNextQuestion = async () => {
    try {
      const response = await aiService.generateInterviewQuestions({
        company: formData.companyName || 'Tech Company',
        role: formData.jobTitle,
        experience: formData.experienceLevel,
        difficulty: 'MEDIUM'
      });
      
      const aiResponse = response.data;
      const questions = aiResponse?.data;
      const allQuestions = [
        ...(questions?.hrQuestions || []),
        ...(questions?.technicalQuestions || []),
        ...(questions?.codingQuestions || []),
        ...(questions?.scenarioQuestions || [])
      ];
      
      const askedQuestions = questionHistory.map(q => q.question);
      const availableQuestions = allQuestions.filter(q => !askedQuestions.includes(q));
      
      return availableQuestions.length > 0 
        ? availableQuestions[0] 
        : 'Great job! That concludes our interview. Any questions for me?';
    } catch (error) {
      return 'Could you tell me about a challenging project you worked on?';
    }
  };

  const toggleRecording = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    setIsRecording(true);
    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0].transcript)
        .join('');
      setUserAnswer(transcript);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const getScoreColor = (score) => {
    const numScore = parseInt(score);
    if (numScore >= 8) return 'text-primary-600 dark:text-primary-400';
    if (numScore >= 6) return 'text-amber-650 dark:text-amber-400';
    return 'text-red-650 dark:text-red-400';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-secondary-200 dark:border-secondary-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-secondary-900 dark:text-white flex items-center space-x-2">
            <span>Mock Simulator</span>
          </h1>
          <p className="text-secondary-600 dark:text-secondary-400 mt-1">
            Conduct a simulated voice-enabled tech assessment using Gemini AI.
          </p>
        </div>
      </div>

      {!interviewStarted ? (
        <div className="glass-morphism-card p-8">
          <div className="text-center mb-8 max-w-md mx-auto">
            <div className="w-16 h-16 bg-primary-50 dark:bg-primary-950/30 border border-primary-100/40 dark:border-primary-900/30 rounded-2xl flex items-center justify-center mx-auto text-primary-600 dark:text-primary-400 shadow-sm mb-4">
              <Mic className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-secondary-900 dark:text-white">
              Initialize Simulator
            </h2>
            <p className="text-xs text-secondary-500 mt-1.5 leading-relaxed">
              Define your targeted company profiles, specify position hierarchy, and activate the AI voice simulator.
            </p>
          </div>

          <div className="space-y-4 max-w-md mx-auto">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400 block mb-2">
                Job Title *
              </label>
              <input
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                placeholder="e.g., Lead Engineer"
                className="input-field"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400 block mb-2">
                Target Company
              </label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="e.g., Stripe (optional)"
                className="input-field"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400 block mb-2">
                Experience Level
              </label>
              <select
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={handleChange}
                className="select-field"
              >
                <option value="JUNIOR">Junior</option>
                <option value="MID">Mid</option>
                <option value="SENIOR">Senior</option>
                <option value="LEAD">Lead</option>
              </select>
            </div>

            <button
              onClick={startInterview}
              disabled={loading}
              className="w-full btn-primary py-3 flex items-center justify-center space-x-2.5 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Booting Simulator...</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>Initialize Mock Interview</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Progress Header */}
          <div className="glass-morphism-card p-4 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1.5 text-xs font-semibold text-secondary-500">
                <Clock className="w-3.5 h-3.5 text-primary-500" />
                <span>Question #{questionHistory.length + 1}</span>
              </div>
              <div className="flex items-center space-x-1.5 text-xs font-semibold text-secondary-500">
                <Briefcase className="w-3.5 h-3.5 text-primary-500" />
                <span className="truncate max-w-[150px]">{formData.jobTitle}</span>
              </div>
            </div>
            <button
              onClick={() => {
                setInterviewStarted(false);
                setQuestionHistory([]);
                setEvaluation(null);
                setCurrentQuestion('');
              }}
              className="text-xs font-bold text-red-500 hover:text-red-700 transition-colors"
            >
              Terminate Session
            </button>
          </div>

          {/* Current Question Display */}
          <div className="glass-morphism-card p-6 bg-gradient-to-br from-secondary-50/50 to-primary-50/10 dark:from-secondary-900/30 dark:to-primary-950/5 border border-primary-500/20">
            <p className="text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest">Question Prompt</p>
            <p className="text-base font-bold text-secondary-900 dark:text-white mt-1.5 leading-relaxed">
              {currentQuestion}
            </p>
          </div>

          {/* Response Box */}
          <div className="glass-morphism-card p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
              <h3 className="text-xs font-bold uppercase tracking-wider text-secondary-500">
                Voice Input / Text Transcript
              </h3>
              <button
                onClick={toggleRecording}
                className={`p-2.5 rounded-xl transition-all duration-200 ${
                  isRecording 
                    ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/20' 
                    : 'bg-secondary-100/80 dark:bg-secondary-800 text-secondary-500 hover:text-secondary-700 dark:hover:text-white hover:scale-105'
                }`}
              >
                {isRecording ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
              </button>
            </div>
            <textarea
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Dictate using speech recognition or formulate your textual response here..."
              rows={4}
              className="input-field py-3 resize-none"
            />
            <div className="flex justify-end pt-1">
              <button
                onClick={submitAnswer}
                disabled={loading || !userAnswer.trim()}
                className="btn-primary py-2 px-5 text-xs font-bold flex items-center space-x-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Grading Response...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit & Grade Response</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Grading Evaluation */}
          {evaluation && (
            <div className="glass-morphism-card p-6 space-y-6">
              
              <div className="flex items-center space-x-2 mb-2 pb-3 border-b border-secondary-100/50 dark:border-secondary-800/40">
                <Sparkles className="w-4 h-4 text-primary-500" />
                <h3 className="font-bold text-sm text-secondary-900 dark:text-white uppercase tracking-wider">
                  AI Feedback Matrix
                </h3>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-secondary-50/50 dark:bg-secondary-900/30 border border-secondary-200/25 rounded-2xl">
                  <p className={`text-xl font-extrabold ${getScoreColor(evaluation.score)}`}>
                    {evaluation.score}/10
                  </p>
                  <p className="text-[10px] font-bold text-secondary-400 mt-1 uppercase tracking-wider">Overall Score</p>
                </div>
                <div className="text-center p-3 bg-secondary-50/50 dark:bg-secondary-900/30 border border-secondary-200/25 rounded-2xl">
                  <p className={`text-xl font-extrabold ${getScoreColor(evaluation.communicationScore)}`}>
                    {evaluation.communicationScore}/10
                  </p>
                  <p className="text-[10px] font-bold text-secondary-400 mt-1 uppercase tracking-wider">Delivery</p>
                </div>
                <div className="text-center p-3 bg-secondary-50/50 dark:bg-secondary-900/30 border border-secondary-200/25 rounded-2xl">
                  <p className={`text-xl font-extrabold ${getScoreColor(evaluation.technicalScore)}`}>
                    {evaluation.technicalScore}/10
                  </p>
                  <p className="text-[10px] font-bold text-secondary-400 mt-1 uppercase tracking-wider">Tech Depth</p>
                </div>
              </div>

              <div className="space-y-4">
                {evaluation.strengths && evaluation.strengths.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-green-600 dark:text-green-400 flex items-center space-x-1.5 uppercase tracking-wider">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Strengths</span>
                    </h4>
                    <ul className="mt-2 space-y-1.5">
                      {evaluation.strengths.map((strength, index) => (
                        <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 leading-relaxed">
                          • {strength}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {evaluation.weaknesses && evaluation.weaknesses.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-red-650 dark:text-red-400 flex items-center space-x-1.5 uppercase tracking-wider">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Weaknesses</span>
                    </h4>
                    <ul className="mt-2 space-y-1.5">
                      {evaluation.weaknesses.map((weakness, index) => (
                        <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 leading-relaxed">
                          • {weakness}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {evaluation.suggestions && evaluation.suggestions.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center space-x-1.5 uppercase tracking-wider">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Improvement Areas</span>
                    </h4>
                    <ul className="mt-2 space-y-1.5">
                      {evaluation.suggestions.map((suggestion, index) => (
                        <li key={index} className="text-xs font-semibold text-secondary-650 dark:text-secondary-300 leading-relaxed">
                          • {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {evaluation.overallFeedback && (
                  <div className="mt-4 p-4 bg-secondary-50/50 dark:bg-secondary-900/30 border border-secondary-200/20 rounded-2xl">
                    <p className="text-xs font-semibold text-secondary-700 dark:text-secondary-300 leading-relaxed">
                      {evaluation.overallFeedback}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Answer Logs */}
          {questionHistory.length > 0 && (
            <div className="glass-morphism-card p-6">
              <h3 className="text-sm font-bold text-secondary-950 dark:text-white uppercase tracking-wider mb-4">
                Session Transcript
              </h3>
              <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
                {questionHistory.map((item, index) => (
                  <div key={index} className="border-b border-secondary-100/50 dark:border-secondary-800 last:border-0 pb-3 last:pb-0">
                    <p className="text-xs font-bold text-secondary-900 dark:text-white">
                      Q{index + 1}: {item.question}
                    </p>
                    <p className="text-xs text-secondary-500 font-semibold mt-1">
                      Your answer: {item.answer.substring(0, 150)}...
                    </p>
                    {item.evaluation && (
                      <p className="text-xs font-bold text-primary-600 dark:text-primary-400 mt-1">
                        Score: {item.evaluation.score}/10
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MockInterview;