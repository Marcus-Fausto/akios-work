import { redirect } from "next/navigation";

// The Akiostic site is a static front-end served from /public.
// "/" lands on the site's home page; the backend lives under /api/*.
export default function Home() {
  redirect("/index.html");
}
