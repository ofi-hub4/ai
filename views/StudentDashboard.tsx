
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
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>(() => {
    const saved = localStorage.getItem(`chat_history_${user.id}`);
    return saved ? JSON.parse(saved) : [
      { role: 'model', text: `Hi ${user.username}! I'm your EduNexus AI Tutor. What subject are we working on today?` }
    ];
  });
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem(`chat_history_${user.id}`, JSON.stringify(messages));
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, user.id]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isAiLoading) return;

    const userMsg = chatInput;
    setChatInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsAiLoading(true);

    try {
      // Pass history for context
      const response = await getAITutorResponse(userMsg, messages.slice(-5));
      
      if (response === "ERROR_KEY_EXPIRED") {
        setMessages(prev => [...prev, { role: 'model', text: "Access Key Expired. Please contact Hub Admin for a new session token." }]);
      } else {
        setMessages(prev => [...prev, { role: 'model', text: response || "I'm sorry, I couldn't process that. Try rephrasing?" }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: "Hub Connection Lost. AI features are unavailable in deep offline mode." }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const clearChat = () => {
    if (confirm('Clear entire AI conversation history?')) {
      setMessages([{ role: 'model', text: `History cleared. How can I help you now, ${user.username}?` }]);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="bg-indigo-600 text-white p-5 md:px-10 flex justify-between items-center shadow-2xl z-20">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
            <i className="fas fa-graduation-cap"></i>
          </div>
          <h1 className="text-2xl font-black tracking-tight uppercase">EduNexus</h1>
        </div>
        <div className="flex items-center space-x-6">
          <div className="hidden md:flex flex-col items-end">
             <span className="text-[10px] font-black uppercase opacity-60 tracking-widest">Active Student</span>
             <span className="text-sm font-bold">{user.username}</span>
          </div>
          <button 
            onClick={() => setShowPasswordModal(true)}
            className="p-3 hover:bg-white/10 rounded-2xl transition border border-transparent hover:border-white/10" 
          >
            <i className="fas fa-cog opacity-70"></i>
          </button>
          <button onClick={onLogout} className="text-xs bg-red-500/80 px-4 py-2 rounded-xl font-bold hover:bg-red-600 shadow-lg shadow-red-900/20 transition">Log out</button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Navigation Sidebar */}
        <nav className="w-24 md:w-64 bg-white border-r flex flex-col items-center md:items-stretch py-8 space-y-4 shadow-sm z-10">
          <NavItem active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon="fa-home" label="Overview" />
          <NavItem active={activeTab === 'lessons'} onClick={() => setActiveTab('lessons')} icon="fa-book-open" label="Curriculum" />
          <NavItem active={activeTab === 'quizzes'} onClick={() => setActiveTab('quizzes')} icon="fa-tasks" label="Assessments" />
          <NavItem active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} icon="fa-robot" label="AI Tutor" />
          <NavItem active={activeTab === 'progress'} onClick={() => setActiveTab('progress')} icon="fa-chart-line" label="My Stats" />
        </nav>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-12">
          {activeTab === 'home' && (
            <div className="max-w-5xl mx-auto space-y-12">
              <div className="bg-gradient-to-br from-indigo-600 via-blue-600 to-indigo-700 rounded-[3rem] p-10 md:p-16 text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 group-hover:scale-125 transition-transform duration-700"></div>
                <div className="relative z-10">
                  <h2 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">Great to see you!</h2>
                  <p className="text-blue-100 mb-10 max-w-lg text-lg leading-relaxed">The hub is buzzing today. You've got fresh content in Science and a waiting quiz in Biology.</p>
                  <button 
                    onClick={() => setActiveTab('lessons')}
                    className="bg-white text-indigo-600 px-10 py-4 rounded-2xl font-black text-lg hover:shadow-2xl hover:-translate-y-1 transition transform"
                  >
                    Resume Learning
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                  <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
                     <i className="fas fa-calendar-alt mr-4 text-indigo-500"></i>
                     Your Timeline
                  </h3>
                  <div className="space-y-4">
                    <TaskItem title="Chemistry Quiz: Metals" type="quiz" deadline="Due in 2h" />
                    <TaskItem title="History: WWII Overview" type="lesson" deadline="Due Tomorrow" />
                    <TaskItem title="Math: Integration" type="lesson" deadline="Completed" done />
                  </div>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                  <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
                    <i className="fas fa-bolt mr-4 text-amber-500"></i>
                    AI Quick Help
                  </h3>
                  <div className="bg-amber-50 p-6 rounded-3xl text-amber-900 text-sm mb-6 border border-amber-100 font-medium italic">
                    "I'm stuck on Step 4 of the algebra worksheet. Can you show me how to isolate X?"
                  </div>
                  <button 
                    onClick={() => setActiveTab('ai')}
                    className="w-full py-5 bg-indigo-50 text-indigo-600 rounded-3xl font-black text-lg hover:bg-indigo-100 transition shadow-sm"
                  >
                    Launch Tutor
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="max-w-4xl mx-auto h-[calc(100vh-180px)] flex flex-col bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
              <div className="bg-white p-6 border-b flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mr-4 shadow-sm border border-indigo-50">
                    <i className="fas fa-robot text-xl"></i>
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800 tracking-tight">AI Educational Tutor</h3>
                    <div className="text-[10px] text-emerald-500 font-black uppercase tracking-widest flex items-center">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span> Gemini 3 Flash Core
                    </div>
                  </div>
                </div>
                <button 
                  onClick={clearChat}
                  className="p-3 text-slate-300 hover:text-red-500 transition" 
                  title="Clear History"
                >
                  <i className="fas fa-trash-alt text-sm"></i>
                </button>
              </div>
              
              <div ref={scrollRef} className="flex-1 p-8 overflow-y-auto space-y-6 bg-slate-50/50">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] px-6 py-4 rounded-3xl shadow-sm ${
                      m.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                    }`}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</p>
                    </div>
                  </div>
                ))}
                {isAiLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white px-6 py-4 rounded-3xl rounded-tl-none border border-slate-100 flex space-x-2">
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 bg-white border-t">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                  <input 
                    type="text" 
                    className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-100 transition font-medium text-slate-800" 
                    placeholder="Ask a question about Math, Science, or History..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                  />
                  <button 
                    disabled={isAiLoading}
                    type="submit" 
                    className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center hover:bg-indigo-700 transition disabled:opacity-50 shadow-xl shadow-indigo-200"
                  >
                    <i className="fas fa-paper-plane"></i>
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'lessons' && (
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                <div>
                  <h2 className="text-3xl font-black text-slate-800 tracking-tight">Curriculum Library</h2>
                  <p className="text-slate-400 font-medium">Approved lessons for your grade level.</p>
                </div>
                <div className="relative w-full md:w-auto">
                  <input type="text" className="w-full pl-12 pr-6 py-3 bg-white border rounded-2xl text-sm font-bold shadow-sm" placeholder="Search topics..." />
                  <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-300"></i>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <StudentLessonCard title="Volcanic Activity" subject="Geography" type="video" teacher="Mr. James" />
                <StudentLessonCard title="Photosynthesis" subject="Biology" type="html" teacher="Ms. Sarah" />
                <StudentLessonCard title="Ancient Rome" subject="History" type="video" teacher="Dr. Miller" />
                <StudentLessonCard title="Fraction Basics" subject="Math" type="image" teacher="Mrs. Lewis" />
              </div>
            </div>
          )}

          {(activeTab === 'quizzes' || activeTab === 'progress') && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
              <div className="w-24 h-24 bg-slate-100 rounded-[2rem] flex items-center justify-center mb-6 text-slate-300 text-4xl shadow-inner">
                <i className="fas fa-lock"></i>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Modules Under Review</h3>
              <p className="text-slate-500 max-w-sm">The Admin and Teachers are currently updating the assessment database. Check back soon!</p>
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
    className={`group flex flex-col items-center justify-center p-4 rounded-[2rem] transition-all mx-3 ${active ? 'bg-indigo-50 text-indigo-600' : 'text-slate-300 hover:text-slate-500 hover:bg-slate-50'}`}
  >
    <div className={`w-14 h-14 flex items-center justify-center rounded-2xl transition shadow-sm ${active ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-white border border-slate-50 group-hover:border-slate-100'}`}>
      <i className={`fas ${icon} text-xl`}></i>
    </div>
    <span className="hidden md:block mt-3 text-[10px] font-black tracking-[0.15em] uppercase">{label}</span>
  </button>
);

const TaskItem: React.FC<{ title: string; type: 'quiz' | 'lesson'; deadline: string; done?: boolean }> = ({ title, type, deadline, done }) => (
  <div className={`flex items-center justify-between p-5 rounded-3xl border ${done ? 'bg-emerald-50 border-emerald-100 opacity-70' : 'bg-slate-50 border-slate-50 hover:border-indigo-100 hover:bg-white'} transition-all cursor-pointer group`}>
    <div className="flex items-center">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mr-4 transition shadow-sm ${done ? 'bg-emerald-500 text-white' : type === 'quiz' ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'}`}>
        <i className={`fas ${done ? 'fa-check' : type === 'quiz' ? 'fa-tasks' : 'fa-book-open'}`}></i>
      </div>
      <div>
        <div className={`font-bold text-md ${done ? 'text-emerald-800 line-through' : 'text-slate-800'}`}>{title}</div>
        <div className={`text-[10px] uppercase font-black tracking-widest ${done ? 'text-emerald-500' : 'text-slate-400'}`}>{deadline}</div>
      </div>
    </div>
    {!done && <i className="fas fa-chevron-right text-slate-200 group-hover:text-indigo-300 transition-colors"></i>}
  </div>
);

const StudentLessonCard: React.FC<{ title: string; subject: string; type: string; teacher: string }> = ({ title, subject, type, teacher }) => (
  <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-slate-100 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group">
    <div className="relative h-44 bg-slate-100 flex items-center justify-center overflow-hidden">
       <div className="absolute top-4 left-4 px-3 py-1 bg-white/95 backdrop-blur rounded-xl text-[10px] font-black text-indigo-600 uppercase tracking-widest z-10 shadow-sm">
         {subject}
       </div>
       <div className="w-full h-full bg-slate-200 group-hover:scale-110 transition-transform duration-500 flex items-center justify-center">
          <i className={`fas ${type === 'video' ? 'fa-play-circle text-indigo-500' : 'fa-file-alt text-slate-400'} text-6xl opacity-30 group-hover:opacity-60 transition-opacity`}></i>
       </div>
    </div>
    <div className="p-8">
      <h4 className="font-bold text-slate-800 text-xl mb-6 tracking-tight">{title}</h4>
      <div className="flex justify-between items-center border-t border-slate-50 pt-6">
        <div className="flex items-center text-xs font-bold text-slate-400 uppercase tracking-tighter">
          <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center mr-3 border border-slate-100">
            <i className="fas fa-user-tie text-[10px] opacity-40"></i>
          </div>
          {teacher}
        </div>
        <button className="text-indigo-600 font-black text-xs hover:tracking-widest transition-all">START <i className="fas fa-arrow-right ml-1"></i></button>
      </div>
    </div>
  </div>
);

export default StudentDashboard;
