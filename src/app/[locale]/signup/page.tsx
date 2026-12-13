import { AuthForm } from "@/components/AuthForm";
import type { Locale } from "@/lib/i18n/config";

export default async function SignupPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <AuthForm mode="signup" locale={locale} />;
}
