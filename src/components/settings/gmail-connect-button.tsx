"use client";

import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type GmailConnectButtonProps = {
  disabled?: boolean;
  disabledReason?: string;
};

export function GmailConnectButton({
  disabled,
  disabledReason,
}: GmailConnectButtonProps) {
  function handleConnect() {
    if (disabled) {
      toast.error(disabledReason ?? "Google OAuth is not ready yet");
      return;
    }

    signIn("google", { callbackUrl: "/settings?gmail=connected" });
  }

  return (
    <Button type="button" onClick={handleConnect} disabled={disabled}>
      Connect Gmail for sending
    </Button>
  );
}
