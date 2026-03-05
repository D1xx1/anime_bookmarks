"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createAnime, updateAnime } from "@/lib/anime-actions";
import { useState } from "react";
import { useRouter } from "next/navigation";

const formSchema = z.object({
  title: z.string().min(1, "Введите название"),
  description: z.string().min(1, "Введите описание"),
  imageUrl: z.string().optional(),
  kodikUrl: z.string().optional(),
  status: z.enum(["ONGOING", "COMPLETED"]),
  episodes: z.coerce.number().min(0),
});

interface AnimeFormProps {
  initialData?: {
    id: string;
    title: string;
    description: string;
    imageUrl?: string | null;
    kodikUrl?: string | null;
    status: "ONGOING" | "COMPLETED" | string;
    episodes: number;
  };
}

export function AnimeForm({ initialData }: AnimeFormProps) {
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      imageUrl: initialData?.imageUrl || "",
      kodikUrl: initialData?.kodikUrl || "",
      status: (initialData?.status as "ONGOING" | "COMPLETED") || "ONGOING",
      episodes: initialData?.episodes || 0,
    },
  });

  const statusValue = watch("status");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setError(null);
    try {
      if (initialData) {
        await updateAnime(initialData.id, values);
      } else {
        await createAnime(values);
      }
    } catch (e) {
      setError("Произошла ошибка при сохранении");
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{initialData ? "Редактировать аниме" : "Добавить аниме"}</CardTitle>
        <CardDescription>Заполните информацию о тайтле</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Название</Label>
            <Input id="title" {...register("title")} />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              {...register("description")}
            />
            {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Статус</Label>
              <Select onValueChange={(val) => setValue("status", val as any)} defaultValue={statusValue}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите статус" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ONGOING">Онгоинг</SelectItem>
                  <SelectItem value="COMPLETED">Завершен</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="episodes">Количество серий</Label>
              <Input type="number" id="episodes" {...register("episodes")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">URL обложки</Label>
            <Input id="imageUrl" {...register("imageUrl")} placeholder="https://..." />
          </div>

          <div className="space-y-2">
            <Label htmlFor="kodikUrl">Kodik URL (iframe src)</Label>
            <Input id="kodikUrl" {...register("kodikUrl")} placeholder="//kodik.info/..." />
            <p className="text-xs text-muted-foreground">Вставьте ссылку для iframe плеера</p>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex justify-end gap-4 pt-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Отмена
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Сохранение..." : "Сохранить"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
