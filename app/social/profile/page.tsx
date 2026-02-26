import { redirect } from "next/navigation";
import { getUser } from "@/config/auth-dal";
import { APP_ROUTES } from "@/config/constants";

export default async function ProfileRedirectPage() {
  const user = await getUser();

  if (!user || !user.username) {
    redirect(APP_ROUTES.LOGIN);
  }

  // Redirect to the user's specific profile page under /social
  redirect(`/social/profile/${user.username}`);
}
