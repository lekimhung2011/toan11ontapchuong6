export type Lang = 'vi' | 'en';
export type TabId = 'theory' | 'lab' | 'textbook' | 'practice' | 'tutor';
export type LabToolId = 'identity' | 'grapher' | 'domain' | 'models' | 'benford';

export interface NavPayload {
  tab: TabId;
  canvas?: 'power-check' | 'log-check' | 'graph-bases' | 'eq-ineq-recap';
  labTool?: LabToolId;
  labPreset?: string;
  tutorPrompt?: string;
  tutorTitle?: string;
}
