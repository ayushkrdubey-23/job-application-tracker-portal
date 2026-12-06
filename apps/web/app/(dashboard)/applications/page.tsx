"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { apiClient } from "@/services/api-client";
import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_COLORS,
} from "@/lib/constants";

interface Application {
  id: string;
  jobTitle: string;
  company?: { name: string } | null;
  contact?: { firstName: string; lastName: string } | null;
  status: string;
  source?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  currency?: string | null;
  appliedAt?: string | null;
  createdAt: string;
}

interface ApplicationsResponse {
  applications: Application[];
  total: number;
  page: number;
  limit: number;
}

const STATUSES = [
  "SAVED",
  "APPLIED",
  "OA",
  "SCREEN",
  "TECH",
  "HM",
  "OFFER",
  "REJECT",
  "ACCEPTED",
];

const PAGE_SIZE = 10;

function formatDate(value?: string | null) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatSalary(application: Application) {
  const { salaryMin, salaryMax, currency } = application;

  if (salaryMin == null && salaryMax == null) return null;

  const symbol = currency === "INR" ? "₹" : currency === "USD" ? "$" : "";

  const format = (amount: number) =>
    `${symbol}${amount.toLocaleString("en-IN")}`;

  if (salaryMin != null && salaryMax != null) {
    return `${format(salaryMin)} - ${format(salaryMax)}`;
  }

  if (salaryMin != null) return `From ${format(salaryMin)}`;

  return `Up to ${format(salaryMax!)}`;
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      if (debouncedSearch) params.set("search", debouncedSearch);
      if (statusFilter) params.set("status", statusFilter);

      const response = await apiClient(`/applications?${params.toString()}`);

      if (!response.ok) {
        throw new Error("Unable to load applications. Please try again.");
      }

      const data: ApplicationsResponse = await response.json();

      setApplications(Array.isArray(data.applications) ? data.applications : []);
      setTotal(typeof data.total === "number" ? data.total : 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading applications.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, statusFilter]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  async function deleteApplication(application: Application) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${application.jobTitle}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(application.id);
    setError("");
    setSuccessMessage("");

    try {
      const response = await apiClient(`/applications/${application.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete this application.");
      }

      setSuccessMessage("Application deleted successfully.");

      if (applications.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadApplications();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete application.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  function clearFilters() {
    setSearch("");
    setDebouncedSearch("");
    setStatusFilter("");
    setPage(1);
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-7 pb-10">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-6 text-white shadow-xl shadow-blue-950/10 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-52 w-52 rounded-full bg-indigo-400/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                <BriefcaseBusiness size={14} />
                Career workspace
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Your Applications
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80 sm:text-base">
                Keep every opportunity organized. Track progress, manage
                application details, and stay focused on your next career move.
              </p>
            </div>

            <Link
              href="/applications/new"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-950 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-950"
            >
              <Plus size={18} />
              Add Application
            </Link>
          </div>

          <div className="relative mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-5 text-sm text-blue-100">
            <span className="inline-flex items-center gap-2">
              <BriefcaseBusiness size={16} />
              <strong className="text-white">{total}</strong>
              Total matching applications
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={16} />
              Search and filter your opportunities
            </span>
          </div>
        </section>

        {successMessage && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} />
              {successMessage}
            </span>
            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              aria-label="Dismiss success message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-col gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Find an application
            </h2>
            <p className="text-sm text-slate-500">
              Search by job title or company and narrow results by hiring stage.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_240px_auto]">
            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search job title or company..."
                aria-label="Search applications"
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by application status"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-700 outline-none transition-all hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            >
              <option value="">All application statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {APPLICATION_STATUS_LABELS[status] || status}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void loadApplications()}
              disabled={loading}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {(search || statusFilter) && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                Active filters are applied to your application list.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-blue-700 transition-colors hover:text-blue-900"
              >
                Clear all filters
              </button>
            </div>
          )}
        </section>

        {error && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3 text-sm text-red-800">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadApplications()}
              className="shrink-0 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-red-700 shadow-sm transition-colors hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        )}

        <section className="space-y-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Application list
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {loading
                  ? "Loading your opportunities..."
                  : total === 0
                    ? "No matching applications"
                    : `Showing ${Math.min((page - 1) * PAGE_SIZE + 1, total)}–${Math.min(page * PAGE_SIZE, total)} of ${total} applications`}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="w-full space-y-3">
                      <div className="h-5 w-2/5 rounded bg-slate-200" />
                      <div className="h-4 w-1/3 rounded bg-slate-100" />
                      <div className="h-3 w-1/2 rounded bg-slate-100" />
                    </div>
                    <div className="h-8 w-24 rounded-full bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : applications.length === 0 && !error ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <BriefcaseBusiness size={29} />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">
                {search || statusFilter
                  ? "No matching applications"
                  : "Your career journey starts here"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {search || statusFilter
                  ? "Try another search term or clear your filters to see more opportunities."
                  : "Add your first job application to start tracking opportunities, interviews, and offers in one place."}
              </p>
              {search || statusFilter ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Clear filters
                </button>
              ) : (
                <Link
                  href="/applications/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md"
                >
                  <Plus size={17} />
                  Add your first application
                </Link>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {applications.map((application) => {
                const statusClass =
                  APPLICATION_STATUS_COLORS[application.status] ||
                  "bg-slate-100 text-slate-700";

                const statusLabel =
                  APPLICATION_STATUS_LABELS[application.status] ||
                  application.status;

                const salary = formatSalary(application);
                const contactName = application.contact
                  ? `${application.contact.firstName} ${application.contact.lastName}`.trim()
                  : null;

                return (
                  <article
                    key={application.id}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-950/5 sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}
                          >
                            {statusLabel}
                          </span>
                          {application.source && (
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                              {application.source}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 break-words text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-blue-700 sm:text-xl">
                          {application.jobTitle}
                        </h3>

                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 size={15} />
                            {application.company?.name || "Company not specified"}
                          </span>

                          {contactName && (
                            <span className="inline-flex items-center gap-1.5">
                              <Users size={15} />
                              {contactName}
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays size={15} />
                            {formatDate(application.appliedAt || application.createdAt)}
                          </span>
                        </div>

                        {salary && (
                          <p className="mt-3 text-sm font-semibold text-slate-700">
                            Salary: {salary}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 pt-3 lg:border-0 lg:pt-0">
                        <span className="mr-auto hidden items-center gap-1.5 text-xs text-slate-400 sm:inline-flex lg:mr-2">
                          <Clock3 size={14} />
                          {application.appliedAt ? "Applied" : "Created"}{" "}
                          {formatDate(application.appliedAt || application.createdAt)}
                        </span>

                        <button
                          type="button"
                          onClick={() => void deleteApplication(application)}
                          disabled={deletingId === application.id}
                          aria-label={`Delete ${application.jobTitle}`}
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-red-100 px-3 text-sm font-medium text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === application.id ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
              <p className="text-sm text-slate-500">
                Page <strong className="text-slate-800">{page}</strong> of{" "}
                <strong className="text-slate-800">{totalPages}</strong>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={page >= totalPages}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
