import { AnimeForm } from "@/components/anime-form";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

interface PageProps {
  params: { id: string };
}

export default async function EditAnimePage({ params }: PageProps) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    redirect("/");
  }

  const anime = await prisma.anime.findUnique({
    where: { id: params.id },
  });

  if (!anime) {
    return <div className="container py-8">Аниме не найдено</div>;
  }

  return (
    <div className="container py-8">
      <AnimeForm initialData={anime} />
    </div>
  );
}
