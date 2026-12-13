import { AuthForm } from "@/components/AuthForm";
import type { Locale } from "@/lib/i18n/config";

export default async function ForgotPasswordPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <AuthForm mode="forgot" locale={locale} />;
}
