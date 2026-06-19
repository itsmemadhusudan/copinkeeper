import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GmailConnectButton } from "@/components/settings/gmail-connect-button";
import { getEmailStatus } from "@/lib/actions/email-reports";

export async function EmailSettingsCard() {
  const status = await getEmailStatus();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Email Reports
          <Badge variant={status.configured ? "default" : "secondary"}>
            {status.configured ? "Configured" : "Not configured"}
          </Badge>
        </CardTitle>
        <CardDescription>
          Send expense alerts and PDF reports through your Gmail account (
          {status.recipient ?? "no recipient set"}).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="grid gap-2 sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground">Gmail account</p>
            <p className="font-medium">{status.gmailUser ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Send method</p>
            <p className="font-medium">
              {status.usingAppPassword
                ? "App Password (SMTP)"
                : status.gmailConnected
                  ? "Google OAuth"
                  : "Not connected"}
            </p>
          </div>
        </div>

        {!status.configured && (
          <div className="space-y-3 rounded-md border border-dashed p-4 text-muted-foreground">
            <p className="font-medium text-foreground">
              Your Google Client ID is for sign-in — not for sending email.
            </p>
            <ol className="list-inside list-decimal space-y-2">
              <li>
                In{" "}
                <a
                  href="https://console.cloud.google.com/apis/credentials"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline"
                >
                  Google Cloud Console
                </a>
                , open your OAuth client and copy the <strong>Client secret</strong>{" "}
                into <code className="text-xs">GOOGLE_CLIENT_SECRET</code> in{" "}
                <code className="text-xs">.env</code>.
              </li>
              <li>
                Enable the{" "}
                <a
                  href="https://console.cloud.google.com/apis/library/gmail.googleapis.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline"
                >
                  Gmail API
                </a>{" "}
                for your project.
              </li>
              <li>Restart the dev server, then click the button below.</li>
            </ol>

            <GmailConnectButton
              disabled={!status.googleOAuthReady}
              disabledReason="Add GOOGLE_CLIENT_SECRET to .env and restart the server first"
            />

            <p className="text-xs">
              Alternative: create a{" "}
              <a
                href="https://myaccount.google.com/apppasswords"
                target="_blank"
                rel="noreferrer"
                className="text-primary underline"
              >
                Gmail App Password
              </a>{" "}
              and set it as <code className="text-xs">SMTP_PASSWORD</code> in{" "}
              <code className="text-xs">.env</code>.
            </p>
          </div>
        )}

        {status.configured && (
          <ul className="list-inside list-disc space-y-1 text-muted-foreground">
            <li>New expenses trigger an email notification</li>
            <li>
              Previous month&apos;s report is emailed automatically on the 1st–3rd
              of each month
            </li>
            <li>Use Reports → Email buttons to send monthly or annual PDFs anytime</li>
          </ul>
        )}

        {status.configured && !status.usingAppPassword && (
          <GmailConnectButton disabled={!status.googleOAuthReady} />
        )}
      </CardContent>
    </Card>
  );
}
