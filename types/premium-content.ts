export type PremiumPlan = {
  id: string;
  name: string;
  days: number;
  priceVnd: number;
  audience: string;
  description: string;
  recommended: boolean;
};

export type FreeTier = {
  name: string;
  priceVnd: number;
  audience: string;
};

export type PremiumPageContent = {
  schemaVersion: number;
  page: "premium";
  title: string;
  description: string;
  backLabel: string;
  selectLabel: string;
  pendingMessage: string;
  freeTier: FreeTier;
  plans: PremiumPlan[];
};
