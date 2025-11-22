import React, { useState } from 'react';
import { UserStats, AppView } from './types';
import { Dashboard } from './views/Dashboard';
import { LessonView } from './components/LessonView';
import { AIChat } from './components/AIChat';
import { Layout, Brain, Home, MessageSquare } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [stats, setStats] = useState<UserStats>({
    streak: 5,
    points: 1250,
    lessonsCompleted: 42,
    level: 4
  });

  const handleLessonComplete = (pointsEarned: number) => {
    setStats(prev => ({
      ...prev,
      points: prev.points + pointsEarned,
      lessonsCompleted: prev.lessonsCompleted + 1
    }));
    // Show success modal or simple timeout then go back
    setTimeout(() => {
      setCurrentView(AppView.DASHBOARD);
    }, 2000);
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard stats={stats} onChangeView={setCurrentView} />;
      case AppView.LESSON:
        return <LessonView onComplete={handleLessonComplete} onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.CHAT:
        return <AIChat />;
      default:
        return <Dashboard stats={stats} onChangeView={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20 md:pb-0 md:pl-20">
      {/* Desktop Sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-20 bg-white border-r border-slate-200 flex-col items-center py-8 z-50">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center mb-8 shadow-lg shadow-blue-200">
            <Brain className="w-6 h-6 text-white" />
        </div>
        <div className="flex flex-col gap-6 w-full">
            <button 
                onClick={() => setCurrentView(AppView.DASHBOARD)}
                className={`w-full p-4 flex justify-center border-l-4 transition-all ${currentView === AppView.DASHBOARD ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
            >
                <Home className="w-6 h-6" />
            </button>
            <button 
                 onClick={() => setCurrentView(AppView.LESSON)}
                 className={`w-full p-4 flex justify-center border-l-4 transition-all ${currentView === AppView.LESSON ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
            >
                <Layout className="w-6 h-6" />
            </button>
            <button 
                 onClick={() => setCurrentView(AppView.CHAT)}
                 className={`w-full p-4 flex justify-center border-l-4 transition-all ${currentView === AppView.CHAT ? 'border-blue-600 text-blue-600 bg-blue-50' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
            >
                <MessageSquare className="w-6 h-6" />
            </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="min-h-screen">
        {renderView()}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 flex justify-around items-center p-4 z-50 safe-area-pb">
        <button 
            onClick={() => setCurrentView(AppView.DASHBOARD)}
            className={`flex flex-col items-center gap-1 ${currentView === AppView.DASHBOARD ? 'text-blue-600' : 'text-slate-400'}`}
        >
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-bold">Home</span>
        </button>
        <button 
             onClick={() => setCurrentView(AppView.LESSON)}
             className={`flex flex-col items-center gap-1 ${currentView === AppView.LESSON ? 'text-blue-600' : 'text-slate-400'}`}
        >
            <Layout className="w-6 h-6" />
            <span className="text-[10px] font-bold">Lesson</span>
        </button>
        <button 
             onClick={() => setCurrentView(AppView.CHAT)}
             className={`flex flex-col items-center gap-1 ${currentView === AppView.CHAT ? 'text-blue-600' : 'text-slate-400'}`}
        >
            <MessageSquare className="w-6 h-6" />
            <span className="text-[10px] font-bold">Chat</span>
        </button>
      </nav>
    </div>
  );
};

export default App;