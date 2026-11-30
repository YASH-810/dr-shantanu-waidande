"use client";

import React from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import QuickFAB from '@/components/QuickFAB';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  IndianRupee,
  Receipt,
  LogOut,
  Download,
  Stethoscope,
  ShieldCheck
} from 'lucide-react';
import { getLocalDB } from '@/lib/db';

export default function DashboardLayout({ children }) {
  const { user, logout, isDemoMode } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Patients', href: '/dashboard/patients', icon: Users },
    { name: 'Income', href: '/dashboard/income', icon: IndianRupee },
    { name: 'Receipts', href: '/dashboard/receipts', icon: Receipt },
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleExportJSON = () => {
    const db = getLocalDB();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `physioclinic_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-background text-foreground pb-20 md:pb-0">

        {/* Top Header */}
        <header className="sticky top-0 z-40 h-14 bg-surface border-b border-border flex items-center">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2.5 no-underline">
              <div className="w-8 h-8 rounded-lg bg-raised border border-border flex items-center justify-center">
                <Stethoscope className="w-4 h-4 text-primary" strokeWidth={1.5} />
              </div>
              <div>
                <span className="text-base font-medium text-foreground tracking-tight block leading-none">
                  PhysioClinic
                </span>
                <span className="text-xs text-muted block mt-0.5 leading-none">
                  Doctor register &amp; billing
                </span>
              </div>
            </Link>

            <div className="flex items-center gap-3">
              {isDemoMode && (
                <span className="inline-flex items-center gap-1.5 bg-raised text-secondary border border-border text-xs px-2.5 py-1 rounded-md font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
                  Demo
                </span>
              )}

              <div className="hidden sm:block text-right">
                <div className="text-xs font-medium text-foreground leading-tight">
                  {user?.displayName || 'Dr. Shantanu Waidande (PT)'}
                </div>
                <div className="text-xs text-muted leading-tight">{user?.email}</div>
              </div>

              <button
                onClick={handleLogout}
                className="w-9 h-9 rounded-lg bg-raised hover:bg-border border border-border text-secondary hover:text-foreground inline-flex items-center justify-center transition-colors duration-150"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </header>

        {/* Main Body with Sidebar + Content */}
        <div className="flex-1 flex max-w-7xl w-full mx-auto">

          {/* Desktop Sidebar */}
          <aside className="hidden md:flex flex-col w-60 bg-surface border-r border-border p-4 shrink-0">

            <div className="px-2 mb-2">
              <p className="text-xs font-medium text-muted m-0">Navigation</p>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm font-medium no-underline transition-colors duration-150 ${
                      isActive
                        ? 'bg-raised text-primary border border-border'
                        : 'text-secondary hover:bg-raised/60 hover:text-foreground border border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-primary' : 'text-muted'}`} strokeWidth={1.5} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 pt-4 border-t border-border">
              <p className="text-xs font-medium text-muted mb-2 px-2">Data</p>
              <button
                onClick={handleExportJSON}
                className="w-full flex items-center gap-2.5 h-9 px-3 text-sm font-medium text-secondary hover:bg-raised/60 hover:text-foreground rounded-lg transition-colors duration-150"
              >
                <Download className="w-4 h-4 text-muted shrink-0" strokeWidth={1.5} />
                <span>Backup JSON</span>
              </button>
            </div>

            {/* Doctor Card */}
            <div className="mt-auto bg-background border border-border rounded-xl p-3.5 text-xs space-y-1">
              <p className="font-medium text-foreground m-0">{user?.displayName || 'Dr. Shantanu Waidande (PT)'}</p>
              <p className="text-secondary m-0">{user?.qualification || 'B.P.Th, Msc Sport Medicine (UK)'}</p>
              <p className="text-muted font-mono m-0 tabular-nums">Reg: PT-2024/8912</p>
            </div>

          </aside>

          {/* Main Content Area */}
          <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
            {children}
          </main>

        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-border px-2 py-1 flex justify-around items-center z-40">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center min-h-[48px] min-w-[48px] px-2 py-1.5 rounded-lg no-underline transition-colors duration-150 ${
                  isActive ? 'text-primary font-medium' : 'text-muted hover:text-foreground'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] mb-1 ${isActive ? 'text-primary' : 'text-muted'}`} strokeWidth={1.5} />
                <span className="text-xs leading-none">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Global Floating Action Button */}
        <QuickFAB />

      </div>
    </ProtectedRoute>
  );
}
