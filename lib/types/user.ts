export interface UserProfile {
  name: string;
  email: string;
  role: string;
  school: string;
  schoolLocation: string;
}

export interface UserSettings {
  emailNotifications: boolean;
  gradingInsights: boolean;
  autoExpandQuestions: boolean;
}

export const DEFAULT_USER: UserProfile = {
  name: "Madhur Rastogi",
  email: "madhur.rastogi@dpsbokaro.edu.in",
  role: "Science Teacher",
  school: "Delhi Public School",
  schoolLocation: "Bokaro Steel City",
};

export const DEFAULT_SETTINGS: UserSettings = {
  emailNotifications: true,
  gradingInsights: true,
  autoExpandQuestions: false,
};
