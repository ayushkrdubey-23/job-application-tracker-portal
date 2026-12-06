"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  ListTodo,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  AlertCircle,
  CalendarDays,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { apiClient } from "@/services/api-client";

interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority?: string;
  dueDate?: string | null;
  createdAt?: string;
}

type FilterType = "ALL" | "PENDING" | "COMPLETED";

function formatDate(value?: string | null) {
  if (!value) return "No due date";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No due date";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function priorityStyle(priority?: string) {
  switch (priority) {
    case "URGENT":
      return "border-red-200 bg-red-50 text-red-700";
    case "HIGH":
      return "border-orange-200 bg-orange-50 text-orange-700";
    case "MEDIUM":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "LOW":
      return "border-slate-200 bg-slate-50 text-slate-600";
    default:
      return "border-slate-200 bg-slate-50 text-slate-600";
  }
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadTasks = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await apiClient("/tasks");

      if (!response.ok) {
        throw new Error("Unable to load tasks. Please try again.");
      }

      const data = await response.json();
      setTasks(Array.isArray(data.tasks) ? data.tasks : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  async function createTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Please enter a task title.");
      return;
    }

    setCreating(true);
    setError("");
    setSuccess("");

    try {
      const response = await apiClient("/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: cleanTitle }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.message || "Unable to create the task.",
        );
      }

      setTitle("");
      setSuccess("Your task was created successfully.");
      await loadTasks(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create task.",
      );
    } finally {
      setCreating(false);
    }
  }

  async function toggleTask(task: Task) {
    setUpdatingId(task.id);
    setError("");
    setSuccess("");

    try {
      const response = await apiClient(`/tasks/${task.id}/complete`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ completed: !task.completed }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Unable to update this task.");
      }

      setTasks((current) =>
        current.map((item) =>
          item.id === task.id
            ? { ...item, completed: !task.completed }
            : item,
        ),
      );

      setSuccess(
        task.completed
          ? "Task moved back to pending."
          : "Task marked as completed.",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update task.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteTask(task: Task) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`,
    );

    if (!confirmed) return;

    setDeletingId(task.id);
    setError("");
    setSuccess("");

    try {
      const response = await apiClient(`/tasks/${task.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Unable to delete this task.");
      }

      setTasks((current) =>
        current.filter((item) => item.id !== task.id),
      );
      setSuccess("Task deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete task.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(query);
      const matchesFilter =
        filter === "ALL" ||
        (filter === "PENDING" && !task.completed) ||
        (filter === "COMPLETED" && task.completed);

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  const pendingCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-7xl space-y-7">
        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
              <ListTodo size={17} />
              TASK MANAGEMENT
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Your Tasks
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Organize your job search activities and stay focused on your
              next career milestone.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => void loadTasks(true)}
              disabled={loading || refreshing}
            >
              <RefreshCw
                size={16}
                className={`mr-2 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>

            <Link
              href="/tasks/new"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md"
            >
              <Plus size={17} />
              Advanced Task
            </Link>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <Card className="border-slate-200 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <ListTodo size={22} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Tasks
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {loading ? "â€”" : tasks.length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock3 size={22} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Pending
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {loading ? "â€”" : pendingCount}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Completed
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {loading ? "â€”" : completedCount}
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5">
            <form
              onSubmit={createTask}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Plus
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  placeholder="What do you need to accomplish?"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="h-11 rounded-xl pl-10"
                  maxLength={200}
                  disabled={creating}
                />
              </div>

              <Button
                type="submit"
                disabled={creating || !title.trim()}
                className="h-11 min-w-32"
              >
                {creating ? "Adding..." : "Quick Add"}
                {!creating && <Plus size={16} className="ml-2" />}
              </Button>
            </form>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
              >
                <CheckCircle2 size={17} />
                {success}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-slate-200 shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Task List
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review and update your activities
                </p>
              </div>

              <div className="relative w-full lg:max-w-xs">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  placeholder="Search your tasks..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-10 rounded-xl pl-9"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {([
                ["ALL", "All tasks", tasks.length],
                ["PENDING", "Pending", pendingCount],
                ["COMPLETED", "Completed", completedCount],
              ] as const).map(([value, label, count]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                    filter === value
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                  <span className="ml-2 opacity-75">{count}</span>
                </button>
              ))}
            </div>
          </div>

          <CardContent className="p-0">
            {loading ? (
              <div className="space-y-4 p-6">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="flex animate-pulse gap-4">
                    <div className="h-6 w-6 rounded-full bg-slate-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-2/3 rounded bg-slate-100" />
                      <div className="h-3 w-1/3 rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
                <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-500">
                  {search || filter !== "ALL" ? (
                    <Search size={26} />
                  ) : (
                    <CheckCircle2 size={26} />
                  )}
                </div>
                <h3 className="font-semibold text-slate-800">
                  {search || filter !== "ALL"
                    ? "No matching tasks"
                    : "Your task list is clear"}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-slate-500">
                  {search || filter !== "ALL"
                    ? "Try another search term or change the selected filter."
                    : "Create a task to plan your next job search activity."}
                </p>
                {!search && filter === "ALL" && (
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .querySelector<HTMLInputElement>(
                          'input[placeholder="What do you need to accomplish?"]',
                        )
                        ?.focus()
                    }
                    className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
                  >
                    Create your first task
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className="group flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <button
                        type="button"
                        onClick={() => void toggleTask(task)}
                        disabled={updatingId === task.id}
                        aria-label={
                          task.completed
                            ? `Reopen ${task.title}`
                            : `Complete ${task.title}`
                        }
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-all ${
                          task.completed
                            ? "bg-emerald-500 text-white"
                            : "border-2 border-slate-300 text-transparent hover:border-blue-500 hover:text-blue-500"
                        } disabled:opacity-50`}
                      >
                        {updatingId === task.id ? (
                          <RefreshCw size={13} className="animate-spin" />
                        ) : task.completed ? (
                          <Check size={14} />
                        ) : (
                          <Circle size={13} />
                        )}
                      </button>

                      <div className="min-w-0">
                        <p
                          className={`break-words text-sm font-semibold ${
                            task.completed
                              ? "text-slate-400 line-through"
                              : "text-slate-800"
                          }`}
                        >
                          {task.title}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                            <CalendarDays size={13} />
                            {formatDate(task.dueDate)}
                          </span>

                          <Badge
                            className={priorityStyle(task.priority)}
                          >
                            {task.priority || "NORMAL"}
                          </Badge>

                          <span
                            className={`text-xs font-medium ${
                              task.completed
                                ? "text-emerald-600"
                                : "text-amber-600"
                            }`}
                          >
                            {task.completed ? "Completed" : "Pending"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-9 sm:pl-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void toggleTask(task)}
                        disabled={updatingId === task.id}
                      >
                        {task.completed ? "Reopen" : "Complete"}
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => void deleteTask(task)}
                        disabled={deletingId === task.id}
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        {deletingId === task.id ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                        <span className="ml-1">Delete</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
