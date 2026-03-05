import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();

  if (!session || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      listEntries: {
        include: {
          anime: true,
        },
        orderBy: {
            updatedAt: 'desc'
        }
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const stats = {
    watching: user.listEntries.filter((e) => e.status === "WATCHING").length,
    completed: user.listEntries.filter((e) => e.status === "COMPLETED").length,
    planned: user.listEntries.filter((e) => e.status === "PLANNED").length,
    dropped: user.listEntries.filter((e) => e.status === "DROPPED").length,
    paused: user.listEntries.filter((e) => e.status === "PAUSED").length,
  };

  return NextResponse.json({
    stats,
    entries: user.listEntries,
  });
}
