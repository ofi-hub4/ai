
import React, { useState } from 'react';
import { User, Lesson, Quiz } from '../types';
import ChangePasswordModal from '../components/ChangePasswordModal';

interface TeacherDashboardProps {
  user: User;
  onLogout: () => void;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'lessons' | 'quizzes' | 'students'>('lessons');
  const [isUploading, setIsUploading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-900">
      <aside className="w-64 bg-white border-r flex flex-col">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-blue-600 flex items-center">
            <i className="fas fa-chalkboard-teacher mr-2"></i> Teacher Hub
          </h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <SidebarItem active={activeTab === 'lessons'} onClick={() => setActiveTab('lessons')} icon="fa-book-open" label="My Lessons" />
          <SidebarItem active={activeTab === 'quizzes'} onClick={() => setActiveTab('quizzes')} icon="fa-tasks" label="Quiz Manager" />
          <SidebarItem active={activeTab === 'students'} onClick={() => setActiveTab('students')} icon="fa-chart-line" label="Student Progress" />
        </nav>
        <div className="p-4 border-t space-y-2">
          <button 
            onClick={() => setShowPasswordModal(true)}
            className="w-full flex items-center p-3 text-slate-500 hover:bg-slate-50 rounded-xl transition"
          >
            <i className="fas fa-lock mr-3 text-slate-400"></i> Change PW
          </button>
          <button onClick={onLogout} className="w-full flex items-center p-3 text-red-500 hover:bg-red-50 rounded-xl transition">
            <i className="fas fa-sign-out-alt mr-3"></i> Exit Hub
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b px-8 py-6 flex justify-between items-center sticky top-0 z-10 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-800">
            {activeTab === 'lessons' && 'Lesson Management'}
            {activeTab === 'quizzes' && 'Quiz Creator'}
            {activeTab === 'students' && 'Student Monitoring'}
          </h1>
          <button 
            onClick={() => setIsUploading(true)}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition flex items-center shadow-md shadow-blue-100"
          >
            <i className="fas fa-plus mr-2"></i> {activeTab === 'lessons' ? 'Upload Lesson' : 'Create Quiz'}
          </button>
        </header>

        <div className="p-8">
          {activeTab === 'lessons' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <LessonCard title="Introduction to Cells" type="video" date="2 hours ago" views={14} />
              <LessonCard title="The Periodic Table" type="html" date="Yesterday" views={28} />
              <LessonCard title="Human Circulatory System" type="image" date="3 days ago" views={52} />
            </div>
          )}

          {activeTab === 'quizzes' && (
            <div className="space-y-4">
              <QuizListItem title="Biology Midterm Quiz" questions={20} time="30 mins" />
              <QuizListItem title="Chemistry Quiz: Acids & Bases" questions={10} time="15 mins" />
            </div>
          )}

          {activeTab === 'students' && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border">
               <div className="flex justify-between items-center mb-6">
                 <h3 className="font-bold text-slate-800">Learning Time Heatmap</h3>
                 <div className="text-sm text-slate-400 italic">Tracking {user.username}'s class</div>
               </div>
               <div className="h-48 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 border border-dashed">
                 [Interactive Chart Placeholder: Student Engagement Over Time]
               </div>
            </div>
          )}
        </div>
      </main>

      {/* Upload Modal */}
      {isUploading && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-2xl max-w-lg w-full p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-slate-800">New Lesson Upload</h3>
              <button onClick={() => setIsUploading(false)} className="text-slate-400 hover:text-slate-600"><i className="fas fa-times"></i></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">Title</label>
                <input type="text" className="w-full p-3 bg-slate-50 border rounded-xl" placeholder="E.g. Photosynthesis Explained" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">Content Type</label>
                <select className="w-full p-3 bg-slate-50 border rounded-xl">
                  <option>HTML Interactive</option>
                  <option>MP4 Video</option>
                  <option>Image/Diagram</option>
                </select>
              </div>
              <div className="border-2 border-dashed border-slate-200 p-8 rounded-2xl text-center hover:bg-slate-50 cursor-pointer transition">
                <i className="fas fa-cloud-upload-alt text-4xl text-slate-300 mb-2"></i>
                <p className="text-slate-500 text-sm">Drag & drop files here or browse</p>
                <input type="file" className="hidden" />
              </div>
              <div className="flex space-x-3 text-slate-800">
                <button onClick={() => setIsUploading(false)} className="flex-1 py-3 bg-slate-100 font-bold rounded-xl text-slate-600 hover:bg-slate-200">Cancel</button>
                <button className="flex-1 py-3 bg-blue-600 font-bold rounded-xl text-white shadow-lg shadow-blue-100 hover:bg-blue-700">Publish & Notify Students</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showPasswordModal && (
        <ChangePasswordModal username={user.username} onClose={() => setShowPasswordModal(false)} />
      )}
    </div>
  );
};

const SidebarItem: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center p-3 rounded-xl transition ${active ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
  >
    <i className={`fas ${icon} w-5 mr-3`}></i>
    <span>{label}</span>
  </button>
);

const LessonCard: React.FC<{ title: string; type: string; date: string; views: number }> = ({ title, type, date, views }) => (
  <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition">
    <div className="w-full h-32 bg-slate-100 rounded-xl mb-4 flex items-center justify-center text-slate-300 text-3xl">
      <i className={`fas ${type === 'video' ? 'fa-play-circle' : type === 'html' ? 'fa-code' : 'fa-image'}`}></i>
    </div>
    <div className="inline-block px-2 py-0.5 bg-slate-100 rounded text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-wider">
      {type}
    </div>
    <h4 className="font-bold text-slate-800 mb-2">{title}</h4>
    <div className="flex justify-between items-center text-xs text-slate-400">
      <span>{date}</span>
      <span><i className="fas fa-eye mr-1"></i> {views}</span>
    </div>
  </div>
);

const QuizListItem: React.FC<{ title: string; questions: number; time: string }> = ({ title, questions, time }) => (
  <div className="bg-white p-5 rounded-2xl flex items-center justify-between border hover:border-blue-200 transition">
    <div className="flex items-center">
      <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center mr-4">
        <i className="fas fa-file-alt"></i>
      </div>
      <div>
        <h4 className="font-bold text-slate-800">{title}</h4>
        <div className="text-sm text-slate-400">{questions} Questions • {time} Limit</div>
      </div>
    </div>
    <div className="flex space-x-2">
      <button className="p-2 text-slate-400 hover:text-blue-500 transition"><i className="fas fa-edit"></i></button>
      <button className="p-2 text-slate-400 hover:text-red-500 transition"><i className="fas fa-trash"></i></button>
    </div>
  </div>
);

export default TeacherDashboard;
