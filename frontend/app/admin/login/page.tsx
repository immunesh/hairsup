import { redirect } from "next/navigation";

// Admins sign in on the same page as everyone else, which also offers Google.
// This address is kept so old bookmarks still work.
export default function AdminLoginPage() {
  redirect("/login?next=/admin");
}
