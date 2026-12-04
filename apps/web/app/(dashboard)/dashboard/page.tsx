"use client";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useAuth } from "@/context/auth-context";
import { apiClient } from "@/services/api-client";

const statCards = [
  {
    title: "Total Applications",
    value: "--",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Applied",
    value: "--",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Interviews",
    value: "--",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    title: "Offers",
    value: "--",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    title: "Pending Tasks",
    value: "--",
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
];

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-600">
              Welcome back, {user?.firstName}. Here's your job search overview.
            </p>
          </div>
          <Button asChild>
            <Link href="/applications/new">
              Add Application
            </Link>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">
                  {stat.title}
                </CardTitle>
                <span className={`w-5 h-5 rounded-full ${stat.color} bg-slate-100 flex items-center justify-center`}>
                  ÃƒÂ¢Ã¢â‚¬â€Ã‚Â
                </span>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Applications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                No applications yet. Start by adding your first application.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                No upcoming tasks.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}










