import React from 'react';
import { UserStats, AppView } from '../types';
import { Trophy, Flame, Book, MessageSquare } from 'lucide-react';

interface DashboardProps {
  stats: UserStats;
  onChangeView: (view: AppView) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ stats, onChangeView }) => {
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, Learner!</h1>
        <p className="text-slate-500 mt-1">Ready to continue your English journey?</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center mb-2 text-orange-500">
                <Flame className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-slate-900">{stats.streak}</span>
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Day Streak</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center mb-2 text-yellow-600">
                <Trophy className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-slate-900">{stats.points}</span>
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total Points</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mb-2 text-blue-500">
                <Book className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-slate-900">{stats.lessonsCompleted}</span>
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Lessons Done</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center mb-2 text-purple-500">
                <div className="font-bold">Lvl</div>
            </div>
            <span className="text-2xl font-bold text-slate-900">{stats.level}</span>
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Current Level</span>
        </div>
      </div>

      {/* Actions */}
      <h2 className="text-xl font-bold text-slate-800">Start Learning</h2>
      <div className="grid md:grid-cols-2 gap-6">
        {/* Lesson Card */}
        <div 
            onClick={() => onChangeView(AppView.LESSON)}
            className="group bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-3xl text-white shadow-lg shadow-blue-200 cursor-pointer transition-all hover:scale-[1.02] hover:shadow-xl relative overflow-hidden"
        >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-150"></div>
            <div className="relative z-10">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-4">
                    <Book className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Daily Lesson</h3>
                <p className="text-blue-100 mb-6">Learn new vocabulary and grammar with AI-generated lessons tailored to you.</p>
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg font-bold text-sm">
                    Start Now &rarr;
                </div>
            </div>
        </div>

        {/* Chat Card */}
        <div 
            onClick={() => onChangeView(AppView.CHAT)}
            className="group bg-white border border-slate-200 p-6 rounded-3xl text-slate-800 shadow-sm cursor-pointer transition-all hover:border-indigo-500 hover:shadow-lg relative overflow-hidden"
        >
            <div className="absolute bottom-0 right-0 w-40 h-40 bg-indigo-50 rounded-full -mr-10 -mb-10 transition-transform group-hover:scale-150"></div>
            <div className="relative z-10">
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-4">
                    <MessageSquare className="w-7 h-7 text-indigo-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2 text-slate-900">AI Conversation</h3>
                <p className="text-slate-500 mb-6">Practice speaking with our AI tutor. Get instant feedback on your pronunciation.</p>
                <div className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md shadow-indigo-200">
                    Chat Now &rarr;
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};