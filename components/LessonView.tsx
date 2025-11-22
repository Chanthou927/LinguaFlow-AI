import React, { useState, useEffect } from 'react';
import { generateLessonPlan } from '../services/gemini';
import { Lesson, Difficulty, AppView } from '../types';
import { BookOpen, CheckCircle, RefreshCw, ChevronRight, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface LessonViewProps {
  onComplete: (points: number) => void;
  onBack: () => void;
}

const TOPICS = [
  "Ordering Coffee",
  "Job Interview",
  "Travel Directions",
  "Making Friends",
  "At the Doctor",
  "Shopping for Clothes"
];

export const LessonView: React.FC<LessonViewProps> = ({ onComplete, onBack }) => {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(false);
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.BEGINNER);
  const [quizStep, setQuizStep] = useState<number>(-1); // -1: Reading, 0-N: Quiz questions
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await generateLessonPlan(topic, difficulty);
      setLesson(data);
      setQuizStep(-1);
      setScore(0);
    } catch (e) {
      console.error(e);
      alert("Failed to generate lesson. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return; // Prevent multiple clicks
    setSelectedAnswer(index);
    
    const currentQuestion = lesson!.quiz[quizStep];
    const isCorrect = index === currentQuestion.correctAnswerIndex;
    
    if (isCorrect) {
      setScore(s => s + 1);
      setFeedback("Correct! " + currentQuestion.explanation);
    } else {
      setFeedback("Incorrect. " + currentQuestion.explanation);
    }
  };

  const nextStep = () => {
    if (!lesson) return;
    
    setSelectedAnswer(null);
    setFeedback(null);

    if (quizStep < lesson.quiz.length - 1) {
      setQuizStep(s => s + 1);
    } else {
      // Finished
      onComplete(score * 10 + 50); // Base points + quiz points
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4 animate-pulse">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-600 font-medium">AI is crafting your personalized lesson...</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <button onClick={onBack} className="mb-6 text-slate-500 hover:text-slate-800 flex items-center gap-2">
            &larr; Back to Dashboard
        </button>
        <h2 className="text-3xl font-bold text-slate-800 mb-6">New Lesson</h2>
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Select Topic</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {TOPICS.map(t => (
                <button
                  key={t}
                  onClick={() => setTopic(t)}
                  className={`p-3 rounded-xl text-sm font-medium transition-all ${
                    topic === t 
                    ? 'bg-blue-500 text-white shadow-md' 
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Difficulty Level</label>
            <div className="flex gap-3">
              {Object.values(Difficulty).map(d => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`flex-1 p-3 rounded-xl text-sm font-medium transition-all ${
                    difficulty === d
                    ? 'bg-emerald-500 text-white shadow-md'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
          >
            <BookOpen className="w-5 h-5" />
            Start Lesson
          </button>
        </div>
      </div>
    );
  }

  // Lesson Content View
  if (quizStep === -1) {
    return (
      <div className="max-w-2xl mx-auto p-4 pb-24">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="bg-blue-50 p-6 border-b border-blue-100">
                <div className="flex justify-between items-start">
                    <div>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider rounded-md mb-2 inline-block">{lesson.topic}</span>
                        <h2 className="text-2xl font-bold text-slate-900">{lesson.title}</h2>
                    </div>
                </div>
            </div>
            
            <div className="p-6 space-y-6">
                <div className="prose prose-slate prose-lg max-w-none">
                    {/* Using ReactMarkdown to safely render the markdown content */}
                    <ReactMarkdown>{lesson.content}</ReactMarkdown>
                </div>

                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                    <h3 className="text-amber-800 font-bold mb-2 flex items-center gap-2">
                        <BookOpen className="w-4 h-4" /> Key Vocabulary
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {lesson.keyVocabulary.map(word => (
                            <span key={word} className="px-3 py-1 bg-white border border-amber-200 text-amber-900 rounded-full text-sm font-medium shadow-sm">
                                {word}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
            
            <div className="p-6 bg-slate-50 border-t border-slate-100">
                <button 
                    onClick={nextStep}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                >
                    Start Quiz <ChevronRight className="w-5 h-5" />
                </button>
            </div>
        </div>
      </div>
    );
  }

  // Quiz View
  const currentQ = lesson.quiz[quizStep];
  return (
    <div className="max-w-2xl mx-auto p-4">
        <div className="mb-6 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-500">Question {quizStep + 1} of {lesson.quiz.length}</span>
            <div className="flex gap-1">
                {lesson.quiz.map((_, i) => (
                    <div key={i} className={`h-2 w-8 rounded-full ${i <= quizStep ? 'bg-blue-500' : 'bg-slate-200'}`} />
                ))}
            </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
            <h3 className="text-xl font-bold text-slate-900">{currentQ.question}</h3>

            <div className="space-y-3">
                {currentQ.options.map((option, idx) => (
                    <button
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        disabled={selectedAnswer !== null}
                        className={`w-full p-4 text-left rounded-xl border-2 transition-all font-medium ${
                            selectedAnswer === null 
                                ? 'border-slate-100 hover:border-blue-200 hover:bg-blue-50' 
                                : selectedAnswer === idx
                                    ? (idx === currentQ.correctAnswerIndex ? 'border-green-500 bg-green-50 text-green-900' : 'border-red-500 bg-red-50 text-red-900')
                                    : (idx === currentQ.correctAnswerIndex ? 'border-green-500 bg-green-50 text-green-900' : 'border-slate-100 opacity-50')
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span>{option}</span>
                            {selectedAnswer !== null && idx === currentQ.correctAnswerIndex && <CheckCircle className="w-5 h-5 text-green-600" />}
                            {selectedAnswer === idx && idx !== currentQ.correctAnswerIndex && <AlertCircle className="w-5 h-5 text-red-600" />}
                        </div>
                    </button>
                ))}
            </div>

            {feedback && (
                <div className={`p-4 rounded-xl ${selectedAnswer === currentQ.correctAnswerIndex ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    <p className="font-medium">{feedback}</p>
                </div>
            )}

            {selectedAnswer !== null && (
                 <button 
                 onClick={nextStep}
                 className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 mt-4 animate-bounce-short"
             >
                 {quizStep < lesson.quiz.length - 1 ? 'Next Question' : 'Finish Lesson'}
             </button>
            )}
        </div>
    </div>
  );
};