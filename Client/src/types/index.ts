export type IssueStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Issue {
  id: number;
  title: string;
  description: string | null;
  status: IssueStatus;
  priority: Priority;
  severity: Severity;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface IssueFormData {
  title: string;
  description: string;
  priority: Priority;
  severity: Severity;
  status: IssueStatus;
}

export interface PaginatedIssues {
  issues: Issue[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface IssueStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
}

export interface User {
  id: number;
  email: string;
  name: string;
  created_at?: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}