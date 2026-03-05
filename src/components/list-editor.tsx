"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateListEntry } from "@/lib/anime-actions";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface ListEditorProps {
  animeId: string;
  initialData?: {
    status: string;
    score: number | null;
    progress: number;
  } | null;
}

export function ListEditor({ animeId, initialData }: ListEditorProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(initialData?.status || "PLANNED");
  const [progress, setProgress] = useState(initialData?.progress || 0);
  const [score, setScore] = useState(initialData?.score || 0);

  if (!session) {
    return (
      <div className="p-4 border rounded-lg bg-muted/50 text-center text-sm">
        <p>Войдите, чтобы добавить в список</p>
      </div>
    );
  }

  const handleSave = async () => {
    setLoading(true);
    await updateListEntry({
      animeId,
      status: status as any,
      progress: Number(progress),
      score: Number(score) || undefined,
    });
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="p-4 border rounded-lg space-y-4 bg-card">
      <h3 className="font-semibold text-lg">Мой список</h3>
      
      <div className="space-y-2">
        <Label>Статус</Label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="WATCHING">Смотрю</SelectItem>
            <SelectItem value="COMPLETED">Просмотрено</SelectItem>
            <SelectItem value="PLANNED">В планах</SelectItem>
            <SelectItem value="PAUSED">Отложено</SelectItem>
            <SelectItem value="DROPPED">Брошено</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
            <Label>Серии</Label>
            <Input 
                type="number" 
                min="0" 
                value={progress} 
                onChange={(e) => setProgress(Number(e.target.value))} 
            />
        </div>
        <div className="space-y-2">
            <Label>Оценка (0-10)</Label>
            <Input 
                type="number" 
                min="0" 
                max="10" 
                value={score} 
                onChange={(e) => setScore(Number(e.target.value))} 
            />
        </div>
      </div>

      <Button onClick={handleSave} disabled={loading} className="w-full">
        {loading ? "Сохранение..." : "Обновить"}
      </Button>
    </div>
  );
}
