"use client";

import { useState } from "react";
import type { PremiumPageContent } from "@/types/premium-content";

export default function PremiumPlans({ content }: { content: PremiumPageContent }) {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  return (
    <>
      <div className="premiumPlanGrid">
        {content.plans.map((plan) => (
          <article className={`premiumPlan ${plan.recommended ? "premiumPlanRecommended" : ""}`} key={plan.id}>
            <div className="premiumPlanTopline">
              <h2>{plan.name}</h2>
              {plan.recommended && <span>Phù hợp nhất</span>}
            </div>
            <p className="premiumDuration"><strong>{plan.days}</strong> ngày</p>
            <p className="premiumPrice"><strong>${plan.priceUsd}</strong><span> / một lần</span></p>
            <p className="premiumPlanDescription">{plan.description}</p>
            <ul>
              <li>Quyền truy cập Premium trong {plan.days} ngày</li>
              <li>Không tự động gia hạn</li>
            </ul>
            <button type="button" onClick={() => setSelectedPlan(plan.id)} aria-describedby="premium-plan-status">{content.selectLabel}</button>
          </article>
        ))}
      </div>
      <p className="premiumPlanStatus" id="premium-plan-status" role="status" aria-live="polite">{selectedPlan ? content.pendingMessage : ""}</p>
    </>
  );
}
