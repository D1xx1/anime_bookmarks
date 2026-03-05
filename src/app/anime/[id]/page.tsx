import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ListEditor } from "@/components/list-editor";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Edit } from "lucide-react";

interface PageProps {
  params: { id: string };
}

export default async function AnimeDetailsPage({ params }: PageProps) {
  const session = await auth();
  const anime = await prisma.anime.findUnique({
    where: { id: params.id },
  });

  if (!anime) {
    return <div className="container py-8">Аниме не найдено</div>;
  }

  let listEntry = null;
  if (session?.user?.email) {
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (user) {
        listEntry = await prisma.listEntry.findUnique({
            where: {
                userId_animeId: {
                    userId: user.id,
                    animeId: anime.id,
                }
            }
        });
    }
  }

  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="container py-8 max-w-screen-xl">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="aspect-[2/3] overflow-hidden rounded-lg bg-secondary">
            {anime.imageUrl ? (
              <img
                src={anime.imageUrl}
                alt={anime.title}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                Нет изображения
              </div>
            )}
          </div>
          
          <ListEditor animeId={anime.id} initialData={listEntry} />

          {isAdmin && (
            <Link href={`/anime/${anime.id}/edit`} className="block w-full">
                <Button variant="outline" className="w-full">
                    <Edit className="w-4 h-4 mr-2" />
                    Редактировать
                </Button>
            </Link>
          )}

          <div className="text-sm space-y-2 text-muted-foreground">
            <p>Статус: <span className="text-foreground">{anime.status === "ONGOING" ? "Онгоинг" : "Завершен"}</span></p>
            <p>Эпизодов: <span className="text-foreground">{anime.episodes}</span></p>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-8">
          <div>
            <h1 className="text-4xl font-bold mb-4">{anime.title}</h1>
            <p className="text-lg text-muted-foreground whitespace-pre-line">{anime.description}</p>
          </div>

          {/* Player */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Смотреть онлайн</h2>
            <div className="aspect-video w-full bg-black rounded-lg overflow-hidden">
                {anime.kodikUrl ? (
                    <iframe 
                        src={anime.kodikUrl} 
                        className="w-full h-full border-0" 
                        allowFullScreen
                        allow="autoplay *; fullscreen *"
                    ></iframe>
                ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        Плеер недоступен
                    </div>
                )}
            </div>
            <p className="text-sm text-muted-foreground">
                Если плеер не работает, попробуйте отключить блокировщик рекламы или обновить страницу.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
