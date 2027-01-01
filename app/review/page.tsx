import { redirect } from "next/navigation";

export default function LegacyRateRedirectPage() {
  redirect("/rate");
}
