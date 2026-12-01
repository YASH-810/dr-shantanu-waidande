"use client";

import DashboardShell from '@/components/DashboardShell';

export default function DashboardLayout({ children }) {
  return <DashboardShell mode="dashboard">{children}</DashboardShell>;
}
