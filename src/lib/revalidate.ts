import { revalidatePath } from "next/cache";

export function revalidateApp() {
  for (const path of ["/", "/transactions", "/reports", "/email-logs", "/settings"]) {
    revalidatePath(path);
  }
}
