"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const animeSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  imageUrl: z.string().url().optional().or(z.literal("")),
  kodikUrl: z.string().url().optional().or(z.literal("")),
  status: z.enum(["ONGOING", "COMPLETED"]),
  episodes: z.coerce.number().min(0),
});

const listEntrySchema = z.object({
  animeId: z.string(),
  status: z.enum(["WATCHING", "COMPLETED", "PLANNED", "DROPPED", "PAUSED"]),
  score: z.coerce.number().min(0).max(10).optional(),
  progress: z.coerce.number().min(0),
});

export async function createAnime(values: z.infer<typeof animeSchema>) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return { error: "Доступ запрещен" };
  }

  const validated = animeSchema.safeParse(values);
  if (!validated.success) {
    return { error: "Неверные данные" };
  }

  const { title, description, imageUrl, kodikUrl, status, episodes } = validated.data;

  try {
    await prisma.anime.create({
      data: {
        title,
        description,
        imageUrl: imageUrl || null,
        kodikUrl: kodikUrl || null,
        status,
        episodes,
      },
    });
  } catch (error) {
    return { error: "Ошибка при создании аниме" };
  }

  revalidatePath("/anime");
  redirect("/anime");
}

export async function updateAnime(id: string, values: z.infer<typeof animeSchema>) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return { error: "Доступ запрещен" };
  }

  const validated = animeSchema.safeParse(values);
  if (!validated.success) {
    return { error: "Неверные данные" };
  }

  try {
    await prisma.anime.update({
      where: { id },
      data: {
        ...validated.data,
        imageUrl: validated.data.imageUrl || null,
        kodikUrl: validated.data.kodikUrl || null,
      },
    });
  } catch (error) {
    return { error: "Ошибка при обновлении аниме" };
  }

  revalidatePath(`/anime/${id}`);
  revalidatePath("/anime");
  redirect(`/anime/${id}`);
}

export async function updateListEntry(values: z.infer<typeof listEntrySchema>) {
  const session = await auth();
  if (!session?.user?.email) {
    return { error: "Необходимо авторизоваться" };
  }

  const validated = listEntrySchema.safeParse(values);
  if (!validated.success) {
    return { error: "Неверные данные" };
  }

  const { animeId, status, score, progress } = validated.data;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) return { error: "Пользователь не найден" };

  try {
    await prisma.listEntry.upsert({
      where: {
        userId_animeId: {
          userId: user.id,
          animeId: animeId,
        },
      },
      update: {
        status,
        score,
        progress,
      },
      create: {
        userId: user.id,
        animeId,
        status,
        score,
        progress,
      },
    });
  } catch (error) {
    return { error: "Ошибка сохранения" };
  }

  revalidatePath(`/anime/${animeId}`);
  revalidatePath("/dashboard");
  return { success: true };
}
