export interface ProjectProfile {
  environmentType: string;
  availability: string;
  drRequirement: string;
  backupExpectation: string;
  costSensitivity: string;
}

export interface AIReviewRequest {
  projectProfile: ProjectProfile;
  topologySummary: string;
}
