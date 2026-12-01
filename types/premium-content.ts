export type PremiumPlan = {
  id: string;
  name: string;
  days: number;
  priceUsd: number;
  description: string;
  recommended: boolean;
};

export type PremiumPageContent = {
  schemaVersion: number;
  page: "premium";
  title: string;
  description: string;
  backLabel: string;
  selectLabel: string;
  pendingMessage: string;
  plans: PremiumPlan[];
};
