import { Timestamp } from 'firebase/firestore';

export type ComplaintType = 'ORDINARY' | 'VBG' | 'WORKER' | 'OTHER';

export type ComplaintStatus = 'RECEIVED' | 'IN_REVIEW' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export type ComplaintSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Complaint {
  id?: string;
  projectId: string; // ID of the public works project
  location: string;
  category: ComplaintType;
  title: string;
  description: string;
  voiceUrl?: string; // URL to the recording in Firebase Storage
  status: ComplaintStatus;
  severity: ComplaintSeverity;
  submittedBy?: string; // Optional name
  contactInfo?: string; // Phone or Email
  isSensitive: boolean; // True for VBG
  createdAt: Timestamp; // Firestore Timestamp
  updatedAt: Timestamp;
  assignedTo?: string; // Admin User ID
  notes?: ComplaintNote[];
}

export interface ComplaintNote {
  authorId: string;
  authorName: string;
  text: string;
  createdAt: Timestamp;
}

export interface Project {
  id: string;
  name: string;
  company: string;
  location: string;
}
