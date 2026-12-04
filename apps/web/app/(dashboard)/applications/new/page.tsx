"use client";
export const dynamic = 'force-dynamic';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { apiClient } from "@/services/api-client";
import Link from "next/link";

const STATUSES = [
  { value: "SAVED", label: "Saved" },
  { value: "APPLIED", label: "Applied" },
  { value: "OA", label: "Online Assessment" },
  { value: "SCREEN", label: "Screening" },
  { value: "TECH", label: "Technical Interview" },
  { value: "HM", label: "Hiring Manager" },
  { value: "OFFER", label: "Offer" },
  { value: "REJECT", label: "Rejected" },
  { value: "ACCEPTED", label: "Accepted" },
];

export default function NewApplicationPage() {
  const [formData, setFormData] = useState({
    jobTitle: "",
    company: "",
    jobUrl: "",
    location: "",
    employmentType: "",
    description: "",
    status: "APPLIED",
    source: "",
    salaryMin: "",
    salaryMax: "",
    currency: "INR",
    appliedAt: "",
    followUpAt: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await apiClient("/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}`,
        },
        body: JSON.stringify({
          jobTitle: formData.jobTitle,
          companyId: undefined,
          contactId: undefined,
          jobUrl: formData.jobUrl || undefined,
          status: formData.status,
          source: formData.source || undefined,
          salaryMin: formData.salaryMin ? parseInt(formData.salaryMin, 10) : undefined,
          salaryMax: formData.salaryMax ? parseInt(formData.salaryMax, 10) : undefined,
          currency: formData.currency || undefined,
          location: formData.location || undefined,
          employmentType: formData.employmentType || undefined,
          description: formData.description || undefined,
          appliedAt: formData.appliedAt || undefined,
          followUpAt: formData.followUpAt || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        setError(err.message || "Failed to create application");
        setLoading(false);
        return;
      }

      if (typeof window !== "undefined") {
        window.location.href = "/applications";
      }
    } catch {
      setError("An unexpected error occurred");
      setLoading(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <Link href="/applications" className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 mb-6">
          Back to applications
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-bold">New Application</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 mb-4">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Job Title *
                  </label>
                  <Input
                    required
                    value={formData.jobTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, jobTitle: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Status
                  </label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: string) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Company Name
                  </label>
                  <Input
                    value={formData.company}
                    onChange={(e) =>
                      setFormData({ ...formData, company: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Source
                  </label>
                  <Select
                    value={formData.source}
                    onValueChange={(value: string) =>
                      setFormData({ ...formData, source: value })
                    }
                  >
                    <option value="">Select source</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Referral">Referral</option>
                    <option value="Company Website">Company Website</option>
                    <option value="Job Board">Job Board</option>
                    <option value="Other">Other</option>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Job URL
                  </label>
                  <Input
                    type="url"
                    value={formData.jobUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, jobUrl: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Location
                  </label>
                  <Input
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Employment Type
                  </label>
                  <Select value={formData.employmentType} onValueChange={(value: string) =>
                      setFormData({ ...formData, employmentType: value })
                    }>
                    <option value="">Select type</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Currency
                  </label>
                  <Select value={formData.currency} onValueChange={(value: string) =>
                      setFormData({ ...formData, currency: value })
                    }>
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Salary Min
                  </label>
                  <Input
                    type="number"
                    value={formData.salaryMin}
                    onChange={(e) =>
                      setFormData({ ...formData, salaryMin: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Salary Max
                  </label>
                  <Input
                    type="number"
                    value={formData.salaryMax}
                    onChange={(e) =>
                      setFormData({ ...formData, salaryMax: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Applied Date
                </label>
                <Input
                  type="date"
                  value={formData.appliedAt}
                  onChange={(e) =>
                    setFormData({ ...formData, appliedAt: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Follow-up Date
                </label>
                <Input
                  type="date"
                  value={formData.followUpAt}
                  onChange={(e) =>
                    setFormData({ ...formData, followUpAt: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  className="flex h-32 w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating..." : "Create Application"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
