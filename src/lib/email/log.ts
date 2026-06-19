import { prisma } from "@/lib/prisma";
import type { EmailLogStatus } from "@/generated/prisma/client";
import { EMAIL_LOG_TYPE } from "@/lib/email/constants";

export { EMAIL_LOG_TYPE } from "@/lib/email/constants";

export async function recordEmailLog(params: {
  type: string;
  period?: string;
  status: EmailLogStatus;
  subject?: string;
  recipient?: string;
  message?: string;
}) {
  await prisma.emailLog.create({
    data: {
      type: params.type,
      period: params.period,
      status: params.status,
      subject: params.subject,
      recipient: params.recipient,
      message: params.message,
    },
  });
}

export async function wasEmailDelivered(
  type: string,
  period: string,
): Promise<boolean> {
  const existing = await prisma.emailLog.findFirst({
    where: {
      type,
      period,
      status: { in: ["SENT", "COMPLETED"] },
    },
  });
  return !!existing;
}
