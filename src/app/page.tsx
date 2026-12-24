import { Landing } from "@/components/landing/landing";
import { getI18n } from "@/lib/i18n/server";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: { absolute: t.landing.metaTitle }, description: t.landing.metaDescription };
}

/** Public landing page with the app install steps; signed-in users see it too, so they can install the app. */
export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return <Landing signedIn={!!user} />;
}
