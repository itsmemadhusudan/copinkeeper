import { LoginPageClient } from "@/components/auth/login-page-client";
import { isGoogleAuthEnabled } from "@/lib/auth-env";

export default function LoginPage() {
  return <LoginPageClient googleEnabled={isGoogleAuthEnabled()} />;
}
