import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

async function getAnimeList() {
  const animes = await prisma.anime.findMany({
    take: 20,
    orderBy: { createdAt: "desc" },
  });
  return animes;
}

export default async function Home() {
  const animes = await getAnimeList();

  return (
    <div className="container py-8 max-w-screen-2xl">
      <section className="mb-12 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-4">
          Добро пожаловать в AniTrack
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Создавайте списки, отслеживайте прогресс и наслаждайтесь просмотром любимых аниме в одном месте.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/anime">
            <Button size="lg">Перейти в каталог</Button>
          </Link>
          <Link href="/register">
             <Button variant="outline" size="lg">Создать аккаунт</Button>
          </Link>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold tracking-tight mb-6">Новинки</h2>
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
                Список аниме пока пуст. Администратор может добавить новые тайтлы.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
