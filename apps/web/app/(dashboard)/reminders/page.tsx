"use client";
export const dynamic = 'force-dynamic';

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { apiClient } from "@/services/api-client";
import Link from "next/link";

export default function RemindersPage() {
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadReminders();
  }, []);

  async function loadReminders() {
    const res = await apiClient("/reminders", {
      headers: { Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}` },
    });
    if (res.ok) {
      const data = await res.json();
      setReminders(data.reminders);
    }
    setLoading(false);
  }

  async function createReminder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCreating(true);
    try {
      const res = await apiClient("/reminders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}`,
        },
        body: JSON.stringify({ title, dueAt, channel: "IN_APP" }),
      });
      if (res.ok) {
        setTitle("");
        setDueAt("");
        loadReminders();
      } else {
        const err = await res.json();
        setError(err.message || "Failed to create reminder");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setCreating(false);
    }
  }

  async function dismissReminder(id: string) {
    await apiClient(`/reminders/${id}/dismiss`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}` },
    });
    loadReminders();
  }

  async function deleteReminder(id: string) {
    if (!confirm("Delete this reminder?")) return;
    await apiClient(`/reminders/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("access_token") ?? ""}` },
    });
    loadReminders();
  }

  const STATUS_COLORS: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    SENT: "bg-green-100 text-green-700",
    FAILED: "bg-red-100 text-red-700",
    CANCELLED: "bg-slate-100 text-slate-700",
    PROCESSING: "bg-blue-100 text-blue-700",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Reminders</h1>
            <p className="text-slate-600">Track follow-ups and important dates</p>
          </div>
          <Button asChild>
            <Link href="/reminders/new">
              Add Reminder
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quick Add Reminder</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
                {error}
              </div>
            )}
            <form onSubmit={createReminder} className="grid gap-3">
              <Input
                placeholder="Reminder title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Input
                type="datetime-local"
                value={dueAt}
                onChange={(e) => setDueAt(e.target.value)}
              />
              <Button type="submit" disabled={creating} className="col-start-1 md:col-start-3">
                {creating ? "Adding..." : "Add"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reminder List</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-40">Title</TableHead>
                    <TableHead className="w-32">Due Date</TableHead>
                    <TableHead className="w-24">Status</TableHead>
                    <TableHead className="w-32">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-32 text-center">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : reminders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-32 text-center text-slate-400">
                        No reminders yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    reminders.map((r: any) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.title}</TableCell>
                        <TableCell>
                          {r.dueAt ? new Date(r.dueAt).toLocaleString() : "ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â"}
                        </TableCell>
                        <TableCell>
                          <Badge className={STATUS_COLORS[r.status] || "bg-slate-100 text-slate-700"}>
                            {r.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="flex gap-2">
                          {r.status === "PENDING" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => dismissReminder(r.id)}
                            >
                              Dismiss
                            </Button>
                          )}
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteReminder(r.id)}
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











