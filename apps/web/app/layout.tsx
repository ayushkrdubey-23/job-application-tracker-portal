import type { Metadata } from "next";
import { AuthProvider } from "../context/auth-context";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "JobTrack | Job Application Tracker",
    template: "%s | JobTrack",
  },
  description:
    "Organize job applications, manage interviews, track tasks, and stay on top of your career journey.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}








