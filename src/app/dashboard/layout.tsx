import { Sidebar } from '@/components/layout/Sidebar';
import { Toaster } from '@/components/ui/toaster';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <main className="md:ml-64 min-h-screen">
        <div className="container mx-auto px-4 py-8 md:px-8">
          {children}
        </div>
      </main>
      <Toaster />
    </div>
  );
}
