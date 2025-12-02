import { Block } from '../Block';

export interface Coordinate {
  latitude: number;
  longitude: number;
  accuracy?: number;
  title?: string;
  description?: string;
  isStation?: boolean;
}

export interface SurveyorAssignment {
  surveyorId: number;
  surveyorName: string;
  totalAssigned?: number;
  inProgress?: number;
  completed?: number;
  submitted?: number;
  approved?: number;
  rejected?: number;
  blocks: Block[];
}
