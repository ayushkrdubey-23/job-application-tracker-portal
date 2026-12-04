"use client";
export const dynamic = 'force-dynamic';

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useAuth } from "@/context/auth-context";
import { apiClient } from "@/services/api-client";
import { APPLICATION_STATUS_LABELS, APPLICATION_STATUS_COLORS } from "@/lib/constants";
import Link from "next/link";

interface Application {
  id: string;
  jobTitle: string;
  company?: { name: string } | null;
  contact?: { firstName: string; lastName: string } | null;
  status: string;
  source?: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  currency?: string;
  appliedAt?: string | null;
  createdAt: string;
}

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    loadApplications();
  }, [search, statusFilter]);

  async function loadApplications() {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);

    const res = await apiClient(`/applications?${params}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}` },
    });

    if (res.ok) {
      const data = await res.json();
      setApplications(data.applications);
    }
    setLoading(false);
  }

  async function deleteApplication(id: string) {
    if (!confirm("Delete this application?")) return;
    await apiClient(`/applications/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}` },
    });
    loadApplications();
  }

  const statuses = ["SAVED", "APPLIED", "OA", "SCREEN", "TECH", "HM", "OFFER", "REJECT", "ACCEPTED"];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Applications</h1>
            <p className="text-slate-600">Track and manage your job applications</p>
          </div>
          <Button asChild>
            <Link href="/applications/new">
              Add Application
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-24">Job Title</TableHead>
                    <TableHead className="w-32">Company</TableHead>
                    <TableHead className="w-24">Status</TableHead>
                    <TableHead className="w-24">Source</TableHead>
                    <TableHead className="w-24">Applied</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-32 text-center">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : applications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-32 text-center text-slate-400">
                        No applications found. Add your first application.
                      </TableCell>
                    </TableRow>
                  ) : (
                    applications.map((app) => (
                      <TableRow key={app.id}>
                        <TableCell className="font-medium text-slate-900">
                          <Link href={`/applications/${app.id}`} className="hover:underline">
                            {app.jobTitle}
                          </Link>
                        </TableCell>
                        <TableCell>
                          {app.company?.name || "ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â"}
                        </TableCell>
                        <TableCell>
                          <Badge className={APPLICATION_STATUS_COLORS[app.status] || "bg-slate-100 text-slate-700"}>
                            {APPLICATION_STATUS_LABELS[app.status] || app.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{app.source || "ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â"}</TableCell>
                        <TableCell>
                          {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : "ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â"}
                        </TableCell>
                        <TableCell className="flex gap-2">
                          <Link href={`/applications/${app.id}`}>
                            <Button variant="outline" size="sm">View</Button>
                          </Link>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteApplication(app.id)}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}











