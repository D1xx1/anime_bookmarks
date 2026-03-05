import { AnimeForm } from "@/components/anime-form";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function CreateAnimePage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="container py-8">
      <AnimeForm />
    </div>
  );
}
