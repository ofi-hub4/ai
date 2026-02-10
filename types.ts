
export enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  isApproved: boolean;
  joinedDate: string;
}

export interface Lesson {
  id: string;
  title: string;
  subject: string;
  grade: string;
  type: 'html' | 'video' | 'image';
  contentUrl: string;
  teacherId: string;
  timestamp: string;
}

export interface Quiz {
  id: string;
  title: string;
  subject: string;
  questions: Question[];
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
}

export interface Notification {
  id: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface StudentScore {
  studentId: string;
  quizId: string;
  score: number;
  total: number;
  timestamp: string;
}
