
import React, { useState, useEffect, useRef } from 'react';
import { User, Lesson, Notification } from '../types';
import { getAITutorResponse } from '../services/geminiService';
import ChangePasswordModal from '../components/ChangePasswordModal';

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'lessons' | 'quizzes' | 'ai' | 'progress'>('home');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: `Hi ${user.username}! I'm your EduNexus AI Tutor. How can I help you learn today?` }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isAiLoading) return;

    const userMsg = chatInput;
    setChatInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsAiLoading(true);

    try {
      const response = await getAITutorResponse(userMsg);
      setMessages(prev => [...prev, { role: 'ai', text: response || "I'm sorry, I couldn't process that." }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: "Server offline. Please check connection." }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900">
      {/* Mobile Top Nav */}
      <header className="bg-blue-600 text-white p-4 md:px-8 flex justify-between items-center shadow-lg z-10">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mr-3">
            <i className="fas fa-graduation-cap"></i>
          </div>
          <h1 className="text-xl font-bold tracking-tight">EduNexus</h1>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setShowPasswordModal(true)}
            className="p-2 hover:bg-white/10 rounded-full transition" 
            title="Security Settings"
          >
            <i className="fas fa-cog"></i>
          </button>
          <button className="relative p-2 hover:bg-white/10 rounded-full">
            <i className="fas fa-bell"></i>
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-blue-600"></span>
          </button>
          <div className="hidden md:block text-sm font-medium opacity-80">Hello, {user.username}</div>
          <button onClick={onLogout} className="text-xs bg-white/10 px-3 py-1 rounded-lg hover:bg-white/20">Log out</button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Navigation Sidebar */}
        <nav className="w-20 md:w-64 bg-white border-r flex flex-col items-center md:items-stretch py-6 space-y-4">
          <NavItem active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon="fa-home" label="Home" />
          <NavItem active={activeTab === 'lessons'} onClick={() => setActiveTab('lessons')} icon="fa-book" label="Lessons" />
          <NavItem active={activeTab === 'quizzes'} onClick={() => setActiveTab('quizzes')} icon="fa-pen-nib" label="Quizzes" />
          <NavItem active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} icon="fa-robot" label="AI Tutor" />
          <NavItem active={activeTab === 'progress'} onClick={() => setActiveTab('progress')} icon="fa-chart-pie" label="Progress" />
        </nav>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {activeTab === 'home' && (
            <div className="max-w-4xl mx-auto space-y-8">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 text-white shadow-xl">
                <h2 className="text-3xl font-bold mb-2">Ready to learn, {user.username}?</h2>
                <p className="text-blue-100 mb-6 max-w-lg">You have 3 new lessons and a biology quiz waiting for you. Let's make today count!</p>
                <button 
                  onClick={() => setActiveTab('lessons')}
                  className="bg-white text-blue-600 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition"
                >
                  Resume Last Lesson
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800 mb-4">Upcoming Tasks</h3>
                  <div className="space-y-4">
                    <TaskItem title="Chemistry Quiz: Metals" type="quiz" deadline="Due in 2h" />
                    <TaskItem title="History: WWII Overview" type="lesson" deadline="Due Tomorrow" />
                    <TaskItem title="Math: Integration" type="lesson" deadline="Completed" done />
                  </div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800 mb-4">Quick AI Help</h3>
                  <div className="bg-slate-50 p-4 rounded-2xl text-slate-600 text-sm mb-4 italic">
                    "Can you explain the difference between mitosis and meiosis?"
                  </div>
                  <button 
                    onClick={() => setActiveTab('ai')}
                    className="w-full py-3 bg-blue-50 text-blue-600 rounded-xl font-bold hover:bg-blue-100 transition"
                  >
                    Ask AI Tutor
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'lessons' && (
            <div className="max-w-5xl mx-auto">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-slate-800">Lessons Library</h2>
                <div className="relative">
                  <input type="text" className="pl-10 pr-4 py-2 bg-white border rounded-full text-sm" placeholder="Search lessons..." />
                  <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-slate-800">
                <StudentLessonCard title="Volcanic Activity" subject="Geography" type="video" teacher="Mr. James" />
                <StudentLessonCard title="Photosynthesis" subject="Biology" type="html" teacher="Ms. Sarah" />
                <StudentLessonCard title="Ancient Rome" subject="History" type="video" teacher="Dr. Miller" />
                <StudentLessonCard title="Fraction Basics" subject="Math" type="image" teacher="Mrs. Lewis" />
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="max-w-3xl mx-auto h-[calc(100vh-160px)] flex flex-col">
              <div className="bg-white rounded-t-3xl p-4 border-b flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3 shadow-sm">
                    <i className="fas fa-robot"></i>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">EduNexus AI Tutor</h3>
                    <div className="text-xs text-emerald-500 font-medium flex items-center">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1.5"></span> Online Help
                    </div>
                  </div>
                </div>
              </div>
              
              <div ref={scrollRef} className="flex-1 bg-white p-6 overflow-y-auto space-y-4">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] px-4 py-3 rounded-2xl ${m.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-800 rounded-tl-none'}`}>
                      <p className="text-sm leading-relaxed">{m.text}</p>
                    </div>
                  </div>
                ))}
                {isAiLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 px-4 py-3 rounded-2xl rounded-tl-none flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white p-4 rounded-b-3xl border-t">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                  <input 
                    type="text" 
                    className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    placeholder="Ask anything about your lessons..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                  />
                  <button 
                    disabled={isAiLoading}
                    type="submit" 
                    className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-700 transition disabled:opacity-50 shadow-lg shadow-blue-200"
                  >
                    <i className="fas fa-paper-plane"></i>
                  </button>
                </form>
              </div>
            </div>
          )}

          {(activeTab === 'quizzes' || activeTab === 'progress') && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 text-3xl">
                  <i className="fas fa-lock"></i>
                </div>
                <h3 className="text-xl font-bold text-slate-800">Coming Soon</h3>
                <p className="text-slate-500">This module is being updated by the teacher.</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {showPasswordModal && (
        <ChangePasswordModal username={user.username} onClose={() => setShowPasswordModal(false)} />
      )}
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`group flex flex-col items-center justify-center p-3 rounded-2xl transition mx-2 ${active ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
  >
    <div className={`w-12 h-12 flex items-center justify-center rounded-xl transition ${active ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-50 group-hover:bg-slate-100'}`}>
      <i className={`fas ${icon} text-lg`}></i>
    </div>
    <span className="hidden md:block mt-2 text-xs font-bold tracking-wide uppercase">{label}</span>
  </button>
);

const TaskItem: React.FC<{ title: string; type: 'quiz' | 'lesson'; deadline: string; done?: boolean }> = ({ title, type, deadline, done }) => (
  <div className={`flex items-center justify-between p-3 rounded-2xl border ${done ? 'bg-emerald-50 border-emerald-100' : 'border-slate-50 hover:border-blue-100'} transition cursor-pointer`}>
    <div className="flex items-center">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-3 ${done ? 'bg-emerald-500 text-white' : type === 'quiz' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
        <i className={`fas ${done ? 'fa-check' : type === 'quiz' ? 'fa-tasks' : 'fa-book-open'}`}></i>
      </div>
      <div>
        <div className={`font-bold text-sm ${done ? 'text-emerald-800 line-through' : 'text-slate-800'}`}>{title}</div>
        <div className={`text-[10px] uppercase font-bold tracking-tighter ${done ? 'text-emerald-500' : 'text-slate-400'}`}>{deadline}</div>
      </div>
    </div>
    {!done && <i className="fas fa-chevron-right text-slate-300 text-xs"></i>}
  </div>
);

const StudentLessonCard: React.FC<{ title: string; subject: string; type: string; teacher: string }> = ({ title, subject, type, teacher }) => (
  <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition group">
    <div className="relative h-32 bg-slate-200 flex items-center justify-center">
       <div className="absolute top-3 left-3 px-2 py-1 bg-white/90 backdrop-blur rounded-lg text-[10px] font-bold text-blue-600 uppercase">
         {subject}
       </div>
       <i className={`fas ${type === 'video' ? 'fa-play-circle text-blue-500' : 'fa-file-alt text-slate-400'} text-4xl group-hover:scale-110 transition`}></i>
    </div>
    <div className="p-5">
      <h4 className="font-bold text-slate-800 mb-1">{title}</h4>
      <div className="flex justify-between items-center mt-4">
        <div className="flex items-center text-xs text-slate-400">
          <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center mr-2">
            <i className="fas fa-user-tie text-[10px]"></i>
          </div>
          {teacher}
        </div>
        <button className="text-blue-600 font-bold text-xs hover:underline">Start Now</button>
      </div>
    </div>
  </div>
);

export default StudentDashboard;
