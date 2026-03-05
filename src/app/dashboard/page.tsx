"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { Button } from "./ui/button";

interface Stats {
  watching: number;
  completed: number;
  planned: number;
  dropped: number;
  paused: number;
}

interface AnimeEntry {
  id: string;
  anime: {
    id: string;
    title: string;
    imageUrl: string | null;
  };
  status: string;
  progress: number;
  score: number | null;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<Stats>({ watching: 0, completed: 0, planned: 0, dropped: 0, paused: 0 });
  const [entries, setEntries] = useState<AnimeEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.email) {
      fetch("/api/user/list")
        .then((res) => res.json())
        .then((data) => {
          setEntries(data.entries);
          setStats(data.stats);
          setLoading(false);
        });
    }
  }, [session]);

  if (loading) {
    return <div className="p-8">Загрузка...</div>;
  }

  const data = [
    { name: "Смотрю", value: stats.watching, color: "#3b82f6" },
    { name: "Просмотрено", value: stats.completed, color: "#22c55e" },
    { name: "Запланировано", value: stats.planned, color: "#eab308" },
    { name: "Отложено", value: stats.paused, color: "#f97316" },
    { name: "Брошено", value: stats.dropped, color: "#ef4444" },
  ].filter((item) => item.value > 0);

  const getEntriesByStatus = (status: string) => {
    return entries.filter((e) => e.status === status);
  };

  return (
    <div className="container py-8 max-w-screen-xl">
      <h1 className="text-3xl font-bold mb-8">Мой профиль</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Статистика</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              {data.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  Нет данных
                </div>
              )}
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="flex items-center"><span className="w-3 h-3 rounded-full bg-blue-500 mr-2"></span>Смотрю</span>
                <span>{stats.watching}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="flex items-center"><span className="w-3 h-3 rounded-full bg-green-500 mr-2"></span>Просмотрено</span>
                <span>{stats.completed}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="flex items-center"><span className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></span>Запланировано</span>
                <span>{stats.planned}</span>
              </div>
               <div className="flex justify-between text-sm">
                <span className="flex items-center"><span className="w-3 h-3 rounded-full bg-orange-500 mr-2"></span>Отложено</span>
                <span>{stats.paused}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="flex items-center"><span className="w-3 h-3 rounded-full bg-red-500 mr-2"></span>Брошено</span>
                <span>{stats.dropped}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2">
          <Tabs defaultValue="WATCHING" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="WATCHING">Смотрю</TabsTrigger>
              <TabsTrigger value="COMPLETED">Просмотрено</TabsTrigger>
              <TabsTrigger value="PLANNED">В планах</TabsTrigger>
              <TabsTrigger value="PAUSED">Отложено</TabsTrigger>
              <TabsTrigger value="DROPPED">Брошено</TabsTrigger>
            </TabsList>
            
            {["WATCHING", "COMPLETED", "PLANNED", "PAUSED", "DROPPED"].map((status) => (
              <TabsContent key={status} value={status}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                  {getEntriesByStatus(status).map((entry) => (
                    <Card key={entry.id} className="overflow-hidden">
                      <div className="flex h-full">
                         {entry.anime.imageUrl && (
                            <div className="w-24 h-32 relative flex-shrink-0">
                                <img src={entry.anime.imageUrl} alt={entry.anime.title} className="w-full h-full object-cover" />
                            </div>
                         )}
                         <div className="p-4 flex flex-col justify-between flex-1">
                             <div>
                                 <h3 className="font-semibold line-clamp-2 text-sm mb-1">{entry.anime.title}</h3>
                             </div>
                             <div className="flex justify-between items-end mt-2">
                                 <div className="text-xs text-muted-foreground">
                                     {status === 'WATCHING' && <span>Серия: {entry.progress}</span>}
                                     {status === 'COMPLETED' && <span className="text-green-500">Завершено</span>}
                                 </div>
                                 <Link href={`/anime/${entry.anime.id}`}>
                                    <Button variant="ghost" size="sm" className="h-8 text-xs">Перейти</Button>
                                 </Link>
                             </div>
                         </div>
                      </div>
                    </Card>
                  ))}
                   {getEntriesByStatus(status).length === 0 && (
                      <div className="col-span-full text-center py-8 text-muted-foreground">
                          Список пуст
                      </div>
                   )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
}
