import Admin from "@/components/admin/Admin";
import { live } from "@/lib/database";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default function Page() {
  return (
    <main>
      <h2>1 bhk flat for Ankit bhai administration</h2>
      {live &&
      process.env.DATABASE_URL &&
      (process.env.ADMIN_SECRET?.length || 0) >= 32 ? (
        <Admin />
      ) : (
        <section>
          Access disabled. A production database and admin credential are
          required.
        </section>
      )}
      <Link href="/">Back to 1 bhk flat for Ankit bhai</Link>
    </main>
  );
}
