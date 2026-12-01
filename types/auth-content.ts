export type AuthPageContent = {
  schemaVersion: number;
  page: "auth";
  signIn: { title: string; description: string; submitLabel: string; switchLabel: string };
  signUp: { title: string; description: string; submitLabel: string; switchLabel: string };
  fields: { name: string; email: string; password: string };
  googleLabel: string;
  dividerLabel: string;
  consent: string;
  artwork: { statement: string; note: string };
  onboarding: {
    title: string;
    description: string;
    fields: { displayName: string; phone: string; birthDate: string; interests: string; avatarUrl: string };
    interestsHint: string;
    submitLabel: string;
  };
};
