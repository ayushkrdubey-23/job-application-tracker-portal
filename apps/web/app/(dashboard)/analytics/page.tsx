"use client";

export const dynamic = "force-dynamic";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { apiClient } from "@/services/api-client";

interface AnalyticsOverview {
  totalApplications: number;
  applied: number;
  interviews: number;
  offers: number;
  rejections: number;
  accepted: number;
  successRate: number;
  pendingTasks: number;
  completedTasks: number;
  monthlyActivity: Record<string, number>;
  statusDistribution: Record<string, number>;
}

interface StatusDistributionItem {
  status: string;
  _count: number | { _all?: number };
}

interface MonthlyActivityItem {
  month: string;
  applications: number;
}

const CHART_COLORS = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#64748b",
  "#14b8a6",
];

const STATUS_LABELS: Record<string, string> = {
  SAVED: "Saved",
  APPLIED: "Applied",
  OA: "Online Assessment",
  SCREEN: "Screening",
  TECH: "Technical Interview",
  HM: "Hiring Manager",
  OFFER: "Offer",
  REJECT: "Rejected",
  ACCEPTED: "Accepted",
};

function formatStatus(status: string) {
  return STATUS_LABELS[status] ?? status.replaceAll("_", " ");
}

function formatMonth(value: string) {
  const date = new Date(`${value}-01T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "2-digit",
  }).format(date);
}

function percentage(numerator: number, denominator: number) {
  if (!denominator) return "0.0%";
  return `${((numerator / denominator) * 100).toFixed(1)}%`;
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>
        <div className={`rounded-xl p-3 ${iconClass}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [distribution, setDistribution] = useState<StatusDistributionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [overviewResponse, distributionResponse] = await Promise.all([
        apiClient("/analytics/overview"),
        apiClient("/analytics/status-distribution"),
      ]);

      if (!overviewResponse.ok) {
        throw new Error(`Overview request failed (${overviewResponse.status})`);
      }

      if (!distributionResponse.ok) {
        throw new Error(
          `Status distribution request failed (${distributionResponse.status})`,
        );
      }

      const overviewData = await overviewResponse.json();
      const distributionData = await distributionResponse.json();

      setOverview(overviewData as AnalyticsOverview);
      setDistribution(
        Array.isArray(distributionData) ? distributionData : [],
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load analytics. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const monthlyData = useMemo<MonthlyActivityItem[]>(() => {
    const activity = overview?.monthlyActivity;

    if (!activity || typeof activity !== "object") return [];

    return Object.entries(activity)
      .sort(([first], [second]) => first.localeCompare(second))
      .map(([month, count]) => ({
        month: formatMonth(month),
        applications: Number(count) || 0,
      }));
  }, [overview]);

  const pieData = useMemo(
    () =>
      distribution
        .map((item) => ({
          status: item.status,
          label: formatStatus(item.status),
          count:
            typeof item._count === "number"
              ? item._count
              : Number(item._count?._all ?? 0),
        }))
        .filter((item) => item.count > 0),
    [distribution],
  );

  const total = overview?.totalApplications ?? 0;
  const interviews = overview?.interviews ?? 0;
  const offers = overview?.offers ?? 0;
  const accepted = overview?.accepted ?? 0;
  const successRate = overview?.successRate ?? 0;
  const pendingTasks = overview?.pendingTasks ?? 0;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-7 pb-10">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-800 px-6 py-8 text-white shadow-lg sm:px-9 sm:py-10">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100">
                <BarChart3 size={14} />
                Performance overview
              </div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Your Career Analytics
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
                Understand your application progress, track conversion rates,
                and make better decisions in your job search.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadAnalytics()}
              disabled={loading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh analytics
            </button>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 shrink-0 text-red-600" size={20} />
              <div>
                <p className="font-semibold text-red-800">
                  Unable to load analytics
                </p>
                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadAnalytics()}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )}

        {loading && !overview ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
              />
            ))}
            <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 sm:col-span-2 xl:col-span-4" />
          </div>
        ) : overview ? (
          <>
            <section>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    At a glance
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your current job search snapshot
                  </p>
                </div>
                <span className="text-xs text-slate-400">
                  Live account data
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  title="Total Applications"
                  value={total}
                  description="Applications in your tracker"
                  icon={BriefcaseBusiness}
                  iconClass="bg-indigo-50 text-indigo-600"
                />
                <MetricCard
                  title="Interview Progress"
                  value={interviews}
                  description="Assessment and interview stages"
                  icon={TrendingUp}
                  iconClass="bg-blue-50 text-blue-600"
                />
                <MetricCard
                  title="Success Rate"
                  value={`${Number(successRate).toFixed(1)}%`}
                  description="Accepted applications"
                  icon={CheckCircle2}
                  iconClass="bg-emerald-50 text-emerald-600"
                />
                <MetricCard
                  title="Pending Tasks"
                  value={pendingTasks}
                  description="Tasks waiting for completion"
                  icon={ClipboardList}
                  iconClass="bg-amber-50 text-amber-600"
                />
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <h2 className="text-lg font-bold text-slate-900">
                    Application Status
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    How your applications are distributed across stages
                  </p>
                </div>

                {pieData.length > 0 ? (
                  <>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            dataKey="count"
                            nameKey="label"
                            cx="50%"
                            cy="50%"
                            innerRadius={58}
                            outerRadius={95}
                            paddingAngle={3}
                          >
                            {pieData.map((entry, index) => (
                              <Cell
                                key={entry.status}
                                fill={CHART_COLORS[index % CHART_COLORS.length]}
                                stroke="none"
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value, name) => [value, name]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-3">
                      {pieData.map((entry, index) => (
                        <div
                          key={entry.status}
                          className="flex items-center gap-2 text-xs text-slate-600"
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor:
                                CHART_COLORS[index % CHART_COLORS.length],
                            }}
                          />
                          {entry.label}
                          <span className="font-semibold text-slate-900">
                            {entry.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex h-64 flex-col items-center justify-center text-center">
                    <BarChart3 size={34} className="text-slate-300" />
                    <p className="mt-3 font-semibold text-slate-700">
                      No application data yet
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Add applications to see your status distribution.
                    </p>
                    <Link
                      href="/applications/new"
                      className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Add your first application
                    </Link>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-slate-900">
                    Conversion Metrics
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    See how applications move through your hiring pipeline
                  </p>
                </div>

                <div className="space-y-6">
                  {[
                    {
                      label: "Application to Interview",
                      value: percentage(interviews, total),
                      width: total ? (interviews / total) * 100 : 0,
                      color: "bg-indigo-500",
                    },
                    {
                      label: "Interview to Offer",
                      value: percentage(offers, interviews),
                      width: interviews ? (offers / interviews) * 100 : 0,
                      color: "bg-blue-500",
                    },
                    {
                      label: "Offer to Acceptance",
                      value: percentage(accepted, offers),
                      width: offers ? (accepted / offers) * 100 : 0,
                      color: "bg-emerald-500",
                    },
                  ].map((metric) => (
                    <div key={metric.label}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-slate-600">
                          {metric.label}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {metric.value}
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${metric.color}`}
                          style={{
                            width: `${Math.min(100, metric.width)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Offers received
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {offers}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-4">
                    <p className="text-xs font-medium text-emerald-700">
                      Accepted offers
                    </p>
                    <p className="mt-1 text-2xl font-bold text-emerald-800">
                      {accepted}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Monthly Application Activity
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Track how many applications you add over time
                  </p>
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  Monthly trend
                </span>
              </div>

              {monthlyData.length > 0 ? (
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={monthlyData}
                      margin={{ top: 10, right: 12, left: -15, bottom: 4 }}
                    >
                      <CartesianGrid
                        stroke="#e2e8f0"
                        strokeDasharray="4 4"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="month"
                        tick={{ fill: "#64748b", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: "#64748b", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 12,
                          border: "1px solid #e2e8f0",
                          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="applications"
                        name="Applications"
                        stroke="#6366f1"
                        strokeWidth={3}
                        dot={{ r: 4, fill: "#6366f1", strokeWidth: 2 }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <TrendingUp size={34} className="text-slate-300" />
                  <p className="mt-3 font-semibold text-slate-700">
                    No monthly activity available
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Your application trend will appear here as you add
                    applications.
                  </p>
                </div>
              )}
            </section>

            <section className="flex flex-col gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="font-bold text-slate-900">
                  Keep your job search moving
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Update applications and complete tasks to keep your
                  analytics meaningful.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/applications"
                  className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  View applications
                </Link>
                <Link
                  href="/tasks"
                  className="rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                  Manage tasks
                </Link>
              </div>
            </section>
          </>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <BarChart3 size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 font-semibold text-slate-800">
              Analytics are not available
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Refresh the page or try loading your analytics again.
            </p>
            <button
              type="button"
              onClick={() => void loadAnalytics()}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
