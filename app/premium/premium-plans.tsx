
"use client";

import { useState } from "react";
import type { PremiumPageContent } from "@/types/premium-content";

const vnd = (n: number) =>
  n === 0 ? "0đ" : `${n.toLocaleString("vi-VN")}đ`;

const membershipFeatures = [
  {
    name: "Khám phá địa điểm ẩn và trải nghiệm đặc sắc",
    free: true,
    premium: true,
  },
  {
    name: "Bản đồ khám phá địa phương",
    free: true,
    premium: true,
  },
  {
    name: "Cộng đồng du lịch và chia sẻ trải nghiệm",
    free: true,
    premium: true,
  },
  {
    name: "Cẩm nang làng nghề và thông tin đã xác minh",
    free: true,
    premium: true,
  },
  {
    name: "Trợ lý AI du lịch theo đặc trưng từng vùng",
    free: false,
    premium: true,
  },
  {
    name: "Lịch trình thông minh và tối ưu hóa tuyến đường",
    free: false,
    premium: true,
  },
  {
    name: "Đặc quyền thành viên và ưu đãi độc quyền",
    free: false,
    premium: true,
  },
  {
    name: "Khám phá địa phương chuyên sâu",
    free: false,
    premium: true,
  },
];

function FeatureCheck({ available }: { available: boolean }) {
  return available ? (
    <span className="premiumFeatureCheck" aria-label="Có hỗ trợ">
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m5 12 4 4L19 6" />
      </svg>
    </span>
  ) : (
    <span className="premiumFeatureUnavailable" aria-label="Không hỗ trợ">
      –
    </span>
  );
}

export default function PremiumPlans({
  content,
}: {
  content: PremiumPageContent;
}) {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  return (
    <>
      <div className="premiumFreeTier">
        <div className="premiumFreeInfo">
          <span className="premiumFreeTag">Gói hiện tại</span>
          <h2>{content.freeTier.name}</h2>
          <p>{content.freeTier.audience}</p>
        </div>
        <span className="premiumFreePrice">
          {vnd(content.freeTier.priceVnd)}
        </span>
      </div>

      <div className="premiumPlanGrid">
        {content.plans.map((plan) => (
          <article
            className={`premiumPlan ${
              plan.recommended ? "premiumPlanRecommended" : ""
            }`}
            key={plan.id}
          >
            <div className="premiumPlanTopline">
              <h2>{plan.name}</h2>
              {plan.recommended && <span>Phù hợp nhất</span>}
            </div>

            <p className="premiumAudience">{plan.audience}</p>

            <p className="premiumPrice">
              <strong>{vnd(plan.priceVnd)}</strong>
              <span> / {plan.days} ngày</span>
            </p>

            <p className="premiumPlanDescription">
              {plan.description}
            </p>

            <ul>
              <li>Quyền truy cập Premium trong {plan.days} ngày</li>
              <li>Gợi ý &amp; hành trình không giới hạn</li>
              <li>Không tự động gia hạn</li>
            </ul>

            <button
              type="button"
              onClick={() => setSelectedPlan(plan.id)}
              aria-describedby="premium-plan-status"
            >
              {content.selectLabel}
            </button>
          </article>
        ))}
      </div>

      <p
        className="premiumPlanStatus"
        id="premium-plan-status"
        role="status"
        aria-live="polite"
      >
        {selectedPlan ? content.pendingMessage : ""}
      </p>

      {/* MEMBERSHIP COMPARISON TABLE */}

      <section
        className="premiumComparison"
        aria-labelledby="premium-comparison-title"
      >
        <h2
          className="premiumComparisonTitle"
          id="premium-comparison-title"
        >
          Bảng so sánh tính năng thành viên
        </h2>

        <div className="premiumComparisonTableWrap">
          <table className="premiumComparisonTable">
            <colgroup>
              <col className="premiumComparisonFeatureCol" />
              <col className="premiumComparisonFreeCol" />
              <col className="premiumComparisonPaidCol" />
            </colgroup>

            <thead>
              <tr>
                <th scope="col">Tính năng</th>

                <th scope="col">
                  <span className="premiumComparisonDesktopLabel">
                    Thành viên miễn phí
                  </span>
                  <span className="premiumComparisonMobileLabel">
                    Miễn phí
                  </span>
                </th>

                <th scope="col">
                  <span className="premiumComparisonDesktopLabel">
                    Thành viên Premium
                  </span>
                  <span className="premiumComparisonMobileLabel">
                    Premium
                  </span>
                </th>
              </tr>
            </thead>

            <tbody>
              {membershipFeatures.map((feature) => (
                <tr key={feature.name}>
                  <th scope="row">{feature.name}</th>

                  <td>
                    <FeatureCheck available={feature.free} />
                  </td>

                  <td>
                    <FeatureCheck available={feature.premium} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
