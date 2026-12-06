"use client";

import Link from "next/link";
import { useAuth } from "@/context/auth-context";

export default function HomePage() {
  const { user, loading } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-16">
      <section className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <div className="mb-8 inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
          JobTrack · Career Management
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Your job search,{" "}
          <span className="text-blue-600">organized.</span>
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
          Track applications, organize interview tasks, manage company
          contacts, and follow your progress from application to offer.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          {loading ? (
            <span className="rounded-xl bg-slate-100 px-6 py-3 font-medium text-slate-500">
              Checking your session...
            </span>
          ) : user ? (
            <Link
              href="/dashboard"
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Sign In
              </Link>

              <Link
                href="/register"
                className="rounded-xl border border-blue-600 px-6 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Create Account
              </Link>
            </>
          )}

          <span className="rounded-xl border border-slate-200 px-6 py-3 font-medium text-slate-600">
            Career Management Platform
          </span>
        </div>

        <div className="mt-12 grid gap-4 border-t border-slate-100 pt-8 sm:grid-cols-3">
          <div>
            <p className="text-2xl font-bold text-slate-900">01</p>
            <p className="mt-1 text-sm text-slate-500">
              Track applications
            </p>
          </div>

          <div>
            <p className="text-2xl font-bold text-slate-900">02</p>
            <p className="mt-1 text-sm text-slate-500">
              Manage interviews
            </p>
          </div>

          <div>
            <p className="text-2xl font-bold text-slate-900">03</p>
            <p className="mt-1 text-sm text-slate-500">
              Measure progress
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
