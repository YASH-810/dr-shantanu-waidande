"use client";

import DashboardShell from '@/components/DashboardShell';

export default function DemoLayout({ children }) {
  return <DashboardShell mode="demo">{children}</DashboardShell>;
}
