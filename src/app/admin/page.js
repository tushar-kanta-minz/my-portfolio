import { getAdminSession } from "@/lib/auth";
import { getAdminCmsPortfolio } from "@/lib/cms";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Console — Portfolio CMS",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLoginForm />;
  }

  const initialData = await getAdminCmsPortfolio();
  return <AdminDashboard initialData={initialData} user={session.sub} />;
}
