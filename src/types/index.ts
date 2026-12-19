export type UserRole = "manager" | "employee";

export interface SessionUser {
  email: string;
  role: UserRole;
  employeeCode?: string;
  name: string;
  exp: number;
}

export interface Employee {
  id: string;
  employee_code: string;
  full_name: string;
  email: string;
  department: string;
  designation: string;
  joining_date: string;
  created_at: string;
}

export interface Review {
  id: string;
  employee_id: string;
  review_month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  average_score: number;
  manager_comment: string;
  ai_summary: string | null;
  ai_strengths: string[] | null;
  ai_improvements: string[] | null;
  ai_recommendations: string[] | null;
  created_at: string;
}

export interface ReviewWithEmployee extends Review {
  employee: Employee;
}

export interface EmployeeWithStatus extends Employee {
  latest_review: Review | null;
  current_month_reviewed: boolean;
  total_reviews: number;
}

export interface AIInsights {
  summary: string;
  strengths: string[];
  improvements: string[];
  recommendations: string[];
}

export interface MonthlyTeamTrendPoint {
  month: string;
  label: string;
  averageScore: number;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  reviewCount: number;
}
