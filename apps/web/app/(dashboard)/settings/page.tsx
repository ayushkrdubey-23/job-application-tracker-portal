"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LockKeyhole,
  RefreshCw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient } from "@/services/api-client";
import { useAuth } from "@/context/auth-context";

interface Profile {
  id?: string;
  email?: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  role?: string;
  createdAt?: string;
  _count?: {
    applications?: number;
    companies?: number;
    contacts?: number;
    tasks?: number;
    documents?: number;
    notes?: number;
  };
}

export default function SettingsPage() {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const loadProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError("");

    try {
      const response = await apiClient("/users/me");

      if (!response.ok) {
        throw new Error("Unable to load your profile. Please try again.");
      }

      const data: Profile = await response.json();

      setProfile(data);
      setFirstName(data.firstName || "");
      setLastName(data.lastName || "");
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Failed to load profile.",
      );
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const passwordChecks = useMemo(
    () => ({
      length: newPassword.length >= 8,
      uppercase: /[A-Z]/.test(newPassword),
      lowercase: /[a-z]/.test(newPassword),
      number: /\d/.test(newPassword),
      special: /[^A-Za-z0-9]/.test(newPassword),
    }),
    [newPassword],
  );

  const passwordStrength = Object.values(passwordChecks).filter(Boolean).length;

  async function updateProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setProfileMessage("");
    setProfileError("");

    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName.trim();

    if (!cleanFirstName || !cleanLastName) {
      setProfileError("First name and last name are required.");
      return;
    }

    if (cleanFirstName.length > 50 || cleanLastName.length > 50) {
      setProfileError("Names cannot exceed 50 characters.");
      return;
    }

    setProfileSaving(true);

    try {
      const response = await apiClient("/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: cleanFirstName,
          lastName: cleanLastName,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Unable to update your profile.");
      }

      setProfile((previous) =>
        previous
          ? { ...previous, ...data }
          : {
              firstName: cleanFirstName,
              lastName: cleanLastName,
              ...data,
            },
      );

      setFirstName(data.firstName || cleanFirstName);
      setLastName(data.lastName || cleanLastName);
      setProfileMessage("Your profile has been updated successfully.");
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Profile update failed.",
      );
    } finally {
      setProfileSaving(false);
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      setPasswordError("New password must contain 8–72 characters.");
      return;
    }

    if (passwordStrength !== 5) {
      setPasswordError(
        "Password must include uppercase, lowercase, number, and special character.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError("Your new password must be different from the current password.");
      return;
    }

    setPasswordSaving(true);

    try {
      const response = await apiClient("/users/me/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Unable to change your password.");
      }

      setPasswordMessage(
        data.message || "Password changed successfully. Please log in again.",
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // The backend revokes all refresh tokens after a password change.
      // Use the existing logout flow to clear the current session.
      await logout();
    } catch (error) {
      setPasswordError(
        error instanceof Error ? error.message : "Password change failed.",
      );
    } finally {
      setPasswordSaving(false);
    }
  }

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "U";
  const displayEmail = profile?.email || user?.email || "Email unavailable";

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-6xl space-y-8 pb-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <UserRound className="h-4 w-4" />
              Account preferences
            </div>
            <h1 className="page-heading">Settings</h1>
            <p className="page-description mt-2">
              Manage your personal information and keep your account secure.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <ShieldCheck className="h-5 w-5" />
            Account settings
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
          <Card className="overflow-hidden rounded-2xl border shadow-sm">
            <CardHeader className="border-b bg-gradient-to-r from-indigo-50 to-violet-50 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white p-2.5 text-indigo-600 shadow-sm">
                  <UserRound className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-lg">Personal information</CardTitle>
                  <p className="mt-1 text-sm text-gray-500">
                    Update the details associated with your account.
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6">
              {profileLoading ? (
                <div className="space-y-5 py-6">
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Loading your profile...
                  </div>
                  <div className="h-11 animate-pulse rounded-lg bg-gray-100" />
                  <div className="h-11 animate-pulse rounded-lg bg-gray-100" />
                </div>
              ) : (
                <>
                  {profileError && (
                    <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{profileError}</span>
                    </div>
                  )}

                  {profileMessage && (
                    <div className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{profileMessage}</span>
                    </div>
                  )}

                  {profileError && !profile && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void loadProfile()}
                      className="mb-5"
                    >
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Retry loading profile
                    </Button>
                  )}

                  <form onSubmit={updateProfile} className="space-y-5">
                    <div className="flex items-center gap-4 rounded-xl border bg-gray-50/80 p-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-bold text-white shadow-md">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-gray-900">
                          {firstName || lastName
                            ? `${firstName} ${lastName}`.trim()
                            : "Your profile"}
                        </p>
                        <p className="truncate text-sm text-gray-500">
                          {displayEmail}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <label htmlFor="firstName" className="text-sm font-medium text-gray-700">
                          First name
                        </label>
                        <Input
                          id="firstName"
                          value={firstName}
                          onChange={(event) => {
                            setFirstName(event.target.value);
                            setProfileMessage("");
                          }}
                          placeholder="Enter first name"
                          maxLength={50}
                          required
                          disabled={!profile || profileSaving}
                          className="h-11 rounded-xl"
                        />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="lastName" className="text-sm font-medium text-gray-700">
                          Last name
                        </label>
                        <Input
                          id="lastName"
                          value={lastName}
                          onChange={(event) => {
                            setLastName(event.target.value);
                            setProfileMessage("");
                          }}
                          placeholder="Enter last name"
                          maxLength={50}
                          required
                          disabled={!profile || profileSaving}
                          className="h-11 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium text-gray-700">
                        Email address
                      </label>
                      <Input
                        id="email"
                        value={displayEmail}
                        disabled
                        className="h-11 rounded-xl bg-gray-50 text-gray-500"
                      />
                      <p className="text-xs text-gray-400">
                        Your email address cannot be changed here.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
                      <p className="text-xs text-gray-400">
                        Keep your account information up to date.
                      </p>
                      <Button
                        type="submit"
                        disabled={!profile || profileSaving}
                        className="rounded-xl bg-indigo-600 hover:bg-indigo-700"
                      >
                        {profileSaving ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="mr-2 h-4 w-4" />
                        )}
                        {profileSaving ? "Saving..." : "Save changes"}
                      </Button>
                    </div>
                  </form>
                </>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="overflow-hidden rounded-2xl border shadow-sm">
              <CardHeader className="border-b bg-gradient-to-r from-emerald-50 to-teal-50 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white p-2.5 text-emerald-600 shadow-sm">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Account overview</CardTitle>
                    <p className="mt-1 text-xs text-gray-500">
                      Your account at a glance
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">Account role</span>
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {profile?.role || "USER"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">Applications</span>
                  <span className="font-semibold tabular-nums">
                    {profile?._count?.applications ?? "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">Companies</span>
                  <span className="font-semibold tabular-nums">
                    {profile?._count?.companies ?? "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">Tasks</span>
                  <span className="font-semibold tabular-nums">
                    {profile?._count?.tasks ?? "—"}
                  </span>
                </div>
                {profile?.createdAt && (
                  <div className="border-t pt-4">
                    <p className="text-xs text-gray-400">Member since</p>
                    <p className="mt-1 text-sm font-medium text-gray-700">
                      {new Date(profile.createdAt).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-600 to-violet-700 p-5 text-white shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <LockKeyhole className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">Protect your account</h3>
              <p className="mt-2 text-sm leading-relaxed text-indigo-100">
                Use a strong, unique password and never share your login credentials.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-indigo-100">
                <ShieldCheck className="h-4 w-4" />
                Secure password management
              </div>
            </div>
          </div>
        </div>

        <Card className="overflow-hidden rounded-2xl border shadow-sm">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-gray-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white p-2.5 text-slate-700 shadow-sm">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg">Password and security</CardTitle>
                <p className="mt-1 text-sm text-gray-500">
                  Change your password to keep your account protected.
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {passwordError && (
              <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordMessage && (
              <div className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{passwordMessage}</span>
              </div>
            )}

            <form onSubmit={changePassword} className="max-w-2xl space-y-5">
              <div className="space-y-2">
                <label htmlFor="currentPassword" className="text-sm font-medium text-gray-700">
                  Current password
                </label>
                <div className="relative">
                  <Input
                    id="currentPassword"
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    placeholder="Enter current password"
                    maxLength={72}
                    autoComplete="current-password"
                    required
                    disabled={passwordSaving}
                    className="h-11 rounded-xl pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((value) => !value)}
                    aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                  >
                    {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="newPassword" className="text-sm font-medium text-gray-700">
                  New password
                </label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => {
                      setNewPassword(event.target.value);
                      setPasswordError("");
                    }}
                    placeholder="Create a strong password"
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    required
                    disabled={passwordSaving}
                    className="h-11 rounded-xl pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((value) => !value)}
                    aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <div className="space-y-2 rounded-xl bg-gray-50 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-600">Password strength</span>
                    <span className="font-semibold text-gray-700">
                      {newPassword.length === 0
                        ? "Not entered"
                        : passwordStrength <= 2
                          ? "Weak"
                          : passwordStrength <= 4
                            ? "Almost there"
                            : "Strong"}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          passwordStrength >= level ? "bg-emerald-500" : "bg-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="grid gap-2 text-xs sm:grid-cols-2">
                    {[
                      ["At least 8 characters", passwordChecks.length],
                      ["One uppercase letter", passwordChecks.uppercase],
                      ["One lowercase letter", passwordChecks.lowercase],
                      ["One number", passwordChecks.number],
                      ["One special character", passwordChecks.special],
                    ].map(([label, passed]) => (
                      <div key={String(label)} className="flex items-center gap-2">
                        <CheckCircle2
                          className={`h-3.5 w-3.5 ${
                            passed ? "text-emerald-600" : "text-gray-300"
                          }`}
                        />
                        <span className={passed ? "text-emerald-700" : "text-gray-500"}>
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                  Confirm new password
                </label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Re-enter new password"
                    maxLength={72}
                    autoComplete="new-password"
                    required
                    disabled={passwordSaving}
                    className="h-11 rounded-xl pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {confirmPassword && (
                  <p className={`text-xs ${
                    confirmPassword === newPassword ? "text-emerald-600" : "text-red-600"
                  }`}>
                    {confirmPassword === newPassword
                      ? "Passwords match."
                      : "Passwords do not match."}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-md text-xs leading-relaxed text-gray-500">
                  After changing your password, all active sessions will be signed out.
                  You will need to log in again with your new password.
                </p>
                <Button
                  type="submit"
                  disabled={passwordSaving}
                  className="shrink-0 rounded-xl bg-slate-900 hover:bg-slate-800"
                >
                  {passwordSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <LockKeyhole className="mr-2 h-4 w-4" />
                  )}
                  {passwordSaving ? "Updating..." : "Update password"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
