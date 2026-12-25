import { sync } from "./service";
import { db } from "../../lib/database";
try {
  const result = await sync();
  console.log(result);
  if (result.failed || !result.ran) process.exitCode = 1;
  await db().end();
} catch {
  console.error("Sync failed. Check database and feed configuration.");
  process.exitCode = 1;
}
