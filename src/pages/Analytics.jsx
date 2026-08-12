import { useEffect, useState } from "react";

import { API_BASE_URL } from "../config/api";

function Analytics() {
  const [stats, setStats] = useState([
    { title: "Applications", value: 0 },
    { title: "Interviews", value: 0 },
    { title: "Referrals", value: 0 },
    { title: "Offers", value: 0 },
    { title: "Rejected", value: 0 },
  ]);

  const [performance, setPerformance] = useState({
    interviewRate: 0,
    referralRate: 0,
    offerRate: 0,
    sponsorshipRate: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/applications`
        );

        if (!response.ok) {
          throw new Error("Could not load applications");
        }

        const data = await response.json();

        // Makes sure we are working with an array.
        const applications = Array.isArray(data)
          ? data
          : data.applications || [];

        const totalApplications = applications.length;

        const interviews = applications.filter(
          (application) =>
            application.status?.trim().toLowerCase() === "interview"
        ).length;

        const referrals = applications.filter(
          (application) =>
            application.status?.trim().toLowerCase() === "referral"
        ).length;

        const offers = applications.filter(
          (application) =>
            application.status?.trim().toLowerCase() === "offer"
        ).length;

         const rejects = applications.filter(
          (application) =>
            application.status?.trim().toLowerCase() === "rejected"
        ).length;

        const sponsorshipSuccess = applications.filter((application) => {
          const sponsorship = application.sponsorship
            ?.trim()
            .toLowerCase();

          return (
            sponsorship === "yes" ||
            sponsorship === "sponsors" ||
            sponsorship === "available"
          );
        }).length;

        setStats([
          { title: "Applications", value: totalApplications },
          { title: "Interviews", value: interviews },
          { title: "Referrals", value: referrals },
          { title: "Offers", value: offers },
          { title: "Rejected", value: rejects },
        ]);

        setPerformance({
          interviewRate:
            totalApplications > 0
              ? ((interviews / totalApplications) * 100).toFixed(1)
              : 0,

          referralRate:
            totalApplications > 0
              ? ((referrals / totalApplications) * 100).toFixed(1)
              : 0,

          offerRate:
            totalApplications > 0
              ? ((offers / totalApplications) * 100).toFixed(1)
              : 0,
          rejectRate:
            totalApplications > 0
              ? ((rejects / totalApplications) * 100).toFixed(1)
              : 0,

          sponsorshipRate:
            totalApplications > 0
              ? (
                  (sponsorshipSuccess / totalApplications) *
                  100
                ).toFixed(1)
              : 0,
        });
      } catch (error) {
        console.error("Analytics error:", error);
        setError("Unable to load analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  return (
    <main className="flex-1 p-8">
      <h1 className="text-4xl font-bold mb-8">Analytics</h1>

      {error && (
        <div className="mb-6 rounded-xl border border-red-500 bg-red-950 p-4 text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
          >
            <h3 className="text-sm text-slate-400">
              {stat.title}
            </h3>

            <p className="mt-2 text-4xl font-bold">
              {loading ? "..." : stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 text-2xl font-semibold">
          Application Performance
        </h2>

        <div className="space-y-4">
          <p>
            Interview Rate:{" "}
            {loading ? "..." : `${performance.interviewRate}%`}
          </p>

          <p>
            Referral Rate:{" "}
            {loading ? "..." : `${performance.referralRate}%`}
          </p>

          <p>
            Offer Rate:{" "}
            {loading ? "..." : `${performance.offerRate}%`}
          </p>
          
           <p>
            Reject Rate:{" "}
            {loading ? "..." : `${performance.rejectRate}%`}
          </p>
          
          <p>
            Sponsorship Success Rate:{" "}
            {loading ? "..." : `${performance.sponsorshipRate}%`}
          </p>
        </div>
      </div>
    </main>
  );
}

export default Analytics;
