import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { PlusCircle } from "lucide-react";

async function getAnimeList() {
  const animes = await prisma.anime.findMany({
    orderBy: { createdAt: "desc" },
  });
  return animes;
}

export default async function AnimePage() {
  const animes = await getAnimeList();
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="container py-8 max-w-screen-2xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Каталог аниме</h1>
        {isAdmin && (
          <Link href="/anime/create">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Добавить аниме
            </Button>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {animes.map((anime) => (
          <Link key={anime.id} href={`/anime/${anime.id}`} className="group transition-all hover:scale-105">
            <Card className="h-full overflow-hidden border-0 bg-transparent shadow-none">
              <div className="aspect-[2/3] overflow-hidden rounded-lg bg-secondary relative">
                {anime.imageUrl ? (
                  <img
                    src={anime.imageUrl}
                    alt={anime.title}
                    className="object-cover w-full h-full transition-transform group-hover:scale-110"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    Нет изображения
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    {anime.episodes > 0 ? `${anime.episodes} эп.` : 'Онгоинг'}
                </div>
              </div>
              <div className="pt-3">
                <h3 className="font-semibold leading-tight group-hover:text-primary transition-colors line-clamp-2">
                  {anime.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {anime.status === "ONGOING" ? "Онгоинг" : "Завершен"}
                </p>
              </div>
            </Card>
          </Link>
        ))}
        {animes.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
                Список пуст
            </div>
        )}
      </div>
    </div>
  );
}
