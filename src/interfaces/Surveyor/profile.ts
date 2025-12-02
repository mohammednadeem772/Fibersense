export interface SurveyorRole {
  id: number;
  name: string;
  displayName: string;
  canSurvey: boolean;
  canVerify: boolean;
  canApprove: boolean;
  canAssign: boolean;
}

export interface SurveyorProfile {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: SurveyorRole;
  status: string;
  lastLoginAt: string;
  createdAt: string;
}
