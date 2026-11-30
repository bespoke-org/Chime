import { db } from "@/lib/db";

export const DEV_TEST_USER_ID = "chime-dev-test-user";

export function isDevTestUserEnabled() {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.CHIME_DEV_TEST_USER === "1"
  );
}

export async function ensureDevTestUser() {
  await db.user.createMany({
    data: {
      id: DEV_TEST_USER_ID,
      name: "Test User",
      firstName: "Test",
      secondName: "User",
    },
    skipDuplicates: true,
  });
}
