// app/page.js
// The home route ("/"). For an admin panel there's no public landing page,
// so we just send visitors to the dashboard. The auth guard takes over from
// there (dashboard → /login if you're not logged in).

import { redirect } from "next/navigation";

export default function Home() {
  redirect("/dashboard");
}
