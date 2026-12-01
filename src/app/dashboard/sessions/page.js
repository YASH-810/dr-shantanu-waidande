"use client";

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function SessionsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const basePath = pathname?.startsWith('/demo') ? '/demo' : '/dashboard';

  useEffect(() => {
    router.replace(`${basePath}/patients`);
  }, [router, basePath]);

  return (
    <div className="p-12 text-center text-muted text-xs font-medium space-y-2">
      <p>Redirecting to Patient Directory & Rehabilitation Progression Logs...</p>
    </div>
  );
}
