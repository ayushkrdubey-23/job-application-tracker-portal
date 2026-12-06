"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  FilePlus2,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useAuth } from "@/context/auth-context";
import { apiClient } from "@/services/api-client";
import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_COLORS,
} from "@/lib/constants";

interface Overview {
  totalApplications: number;
  applied: number;
  interviews: number;
  offers: number;
  rejections: number;
  accepted: number;
  successRate: number;
  pendingTasks: number;
  completedTasks: number;
}

interface Application {
  id: string;
  jobTitle: string;
  company?: { name: string } | null;
  status: string;
  appliedAt?: string | null;
  createdAt: string;
}

interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority?: string;
  dueDate?: string | null;
}

const initialOverview: Overview = {
  totalApplications: 0,
  applied: 0,
  interviews: 0,
  offers: 0,
  rejections: 0,
  accepted: 0,
  successRate: 0,
  pendingTasks: 0,
  completedTasks: 0,
};

function formatDate(value?: string | null) {
  if (!value) return "Not scheduled";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not scheduled";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function statusLabel(status: string) {
  return (
    APPLICATION_STATUS_LABELS[
      status as keyof typeof APPLICATION_STATUS_LABELS
    ] || status.replaceAll("_", " ")
  );
}

export default function DashboardPage() {
  const { user } = useAuth();

  const [overview, setOverview] = useState<Overview>(initialOverview);
  const [applications, setApplications] = useState<Application[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [overviewResponse, applicationsResponse, tasksResponse] =
        await Promise.all([
          apiClient("/analytics/overview"),
          apiClient("/applications"),
          apiClient("/tasks"),
        ]);

      if (!overviewResponse.ok) {
        throw new Error("Unable to load dashboard analytics.");
      }

      const overviewData = await overviewResponse.json();
      setOverview({
        ...initialOverview,
        ...overviewData,
      });

      if (applicationsResponse.ok) {
        const applicationData = await applicationsResponse.json();
        setApplications(
          Array.isArray(applicationData.applications)
            ? applicationData.applications.slice(0, 5)
            : [],
        );
      } else {
        setApplications([]);
      }

      if (tasksResponse.ok) {
        const taskData = await tasksResponse.json();
        setTasks(
          Array.isArray(taskData.tasks)
            ? taskData.tasks
                .filter((task: Task) => !task.completed)
                .slice(0, 5)
            : [],
        );
      } else {
        setTasks([]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the dashboard.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const statCards = [
    {
      title: "Total Applications",
      value: overview.totalApplications,
      icon: BriefcaseBusiness,
      description: "All tracked applications",
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      title: "Applied",
      value: overview.applied,
      icon: FilePlus2,
      description: "Applications submitted",
      iconStyle: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Interviews",
      value: overview.interviews,
      icon: Users,
      description: "Interview-stage applications",
      iconStyle: "bg-violet-50 text-violet-600",
    },
    {
      title: "Offers",
      value: overview.offers,
      icon: TrendingUp,
      description: "Offers received",
      iconStyle: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Pending Tasks",
      value: overview.pendingTasks,
      icon: Clock3,
      description: "Tasks still to complete",
      iconStyle: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-7xl space-y-7">
        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
              <Activity size={16} />
              YOUR CAREER OVERVIEW
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back{user?.firstName ? `, ${user.firstName}` : ""}!
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Stay organized, monitor your applications, and keep moving
              towards your next career opportunity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => void loadDashboard(true)}
              disabled={loading || refreshing}
            >
              <RefreshCw
                size={16}
                className={`mr-2 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>

            <Link
              href="/applications/new"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <FilePlus2 size={17} />
              Add Application
            </Link>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadDashboard(true)}
              className="font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                At a glance
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your job search activity and progress
              </p>
            </div>
            <span className="text-xs font-medium text-slate-400">
              Live account data
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <Card
                  key={stat.title}
                  className="group border-slate-200 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          {stat.title}
                        </p>
                        <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                          {loading ? "—" : stat.value}
                        </p>
                      </div>

                      <div
                        className={`rounded-xl p-3 transition-transform duration-200 group-hover:scale-110 ${stat.iconStyle}`}
                      >
                        <Icon size={20} />
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-slate-400">
                      {stat.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <Card className="overflow-hidden border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-slate-100 pb-4">
              <div>
                <CardTitle className="text-base font-bold text-slate-900">
                  Recent Applications
                </CardTitle>
                <p className="mt-1 text-xs text-slate-500">
                  Your latest job opportunities
                </p>
              </div>

              <Link
                href="/applications"
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-800"
              >
                View all <ArrowRight size={15} />
              </Link>
            </CardHeader>

            <CardContent className="p-0">
              {loading ? (
                <div className="space-y-4 p-5">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="flex animate-pulse gap-3">
                      <div className="h-10 w-10 rounded-xl bg-slate-100" />
                      <div className="flex-1 space-y-2 py-1">
                        <div className="h-3 w-2/3 rounded bg-slate-100" />
                        <div className="h-3 w-1/3 rounded bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : applications.length === 0 ? (
                <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
                  <div className="mb-3 rounded-2xl bg-blue-50 p-4 text-blue-600">
                    <BriefcaseBusiness size={25} />
                  </div>
                  <h3 className="font-semibold text-slate-800">
                    No applications yet
                  </h3>
                  <p className="mt-1 max-w-xs text-sm text-slate-500">
                    Add your first job application to start tracking your
                    career progress.
                  </p>
                  <Link
                    href="/applications/new"
                    className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
                  >
                    Create application
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {applications.map((application) => (
                    <Link
                      key={application.id}
                      href={`/applications/${application.id}`}
                      className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {application.jobTitle}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {application.company?.name || "Company not specified"}
                          {" · "}
                          {formatDate(
                            application.appliedAt || application.createdAt,
                          )}
                        </p>
                      </div>

                      <Badge
                        className={
                          APPLICATION_STATUS_COLORS[
                            application.status as keyof typeof APPLICATION_STATUS_COLORS
                          ] || "bg-slate-100 text-slate-700"
                        }
                      >
                        {statusLabel(application.status)}
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-slate-100 pb-4">
              <div>
                <CardTitle className="text-base font-bold text-slate-900">
                  Upcoming Tasks
                </CardTitle>
                <p className="mt-1 text-xs text-slate-500">
                  Keep your next actions on track
                </p>
              </div>

              <Link
                href="/tasks"
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-800"
              >
                View all <ArrowRight size={15} />
              </Link>
            </CardHeader>

            <CardContent className="p-0">
              {loading ? (
                <div className="space-y-4 p-5">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="flex animate-pulse gap-3">
                      <div className="h-5 w-5 rounded-full bg-slate-100" />
                      <div className="h-3 flex-1 rounded bg-slate-100" />
                    </div>
                  ))}
                </div>
              ) : tasks.length === 0 ? (
                <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
                  <div className="mb-3 rounded-2xl bg-emerald-50 p-4 text-emerald-600">
                    <CheckCircle2 size={25} />
                  </div>
                  <h3 className="font-semibold text-slate-800">
                    You are all caught up
                  </h3>
                  <p className="mt-1 max-w-xs text-sm text-slate-500">
                    No pending tasks right now. Add a task when you have a
                    new action to complete.
                  </p>
                  <Link
                    href="/tasks/new"
                    className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
                  >
                    Add a task
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <Clock3
                          size={17}
                          className="mt-0.5 shrink-0 text-amber-500"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {task.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {task.dueDate
                              ? `Due ${formatDate(task.dueDate)}`
                              : "No due date"}
                          </p>
                        </div>
                      </div>

                      <Badge
                        className={
                          task.priority === "URGENT"
                            ? "bg-red-50 text-red-700"
                            : task.priority === "HIGH"
                              ? "bg-orange-50 text-orange-700"
                              : "bg-slate-100 text-slate-600"
                        }
                      >
                        {task.priority || "NORMAL"}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Completed Tasks</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {loading ? "—" : overview.completedTasks}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <TrendingUp size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Acceptance Rate</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {loading ? "—" : `${Number(overview.successRate || 0).toFixed(1)}%`}
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </DashboardLayout>
  );
}