import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Clock, Play, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { WatchHistoryWithDetails } from "@shared/schema";

export default function History() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Требуется авторизация",
        description: "Войдите в аккаунт, чтобы просмотреть историю",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: history, isLoading } = useQuery<WatchHistoryWithDetails[]>({
    queryKey: ["/api/watch-history"],
    enabled: isAuthenticated,
  });

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="py-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-6 flex items-center gap-3">
            <Clock className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold" data-testid="text-history-title">
              История просмотров
            </h1>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex animate-pulse gap-4 rounded-lg border p-4">
                  <div className="aspect-video w-48 rounded bg-muted" />
                  <div className="flex-1">
                    <div className="h-5 w-64 rounded bg-muted" />
                    <div className="mt-2 h-4 w-32 rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : history && history.length > 0 ? (
            <div className="space-y-4">
              {history.map((item) => {
                const progressPercent = item.episode?.duration
                  ? (item.progress / item.episode.duration) * 100
                  : 0;

                return (
                  <Link
                    key={item.id}
                    href={`/watch/${item.animeId}/${item.episodeId}`}
                  >
                    <div
                      className="group flex gap-4 rounded-lg border p-4 transition-colors hover:border-primary"
                      data-testid={`card-history-${item.id}`}
                    >
                      <div className="relative aspect-video w-48 flex-shrink-0 overflow-hidden rounded-md">
                        {item.episode?.thumbnail || item.anime?.bannerImage ? (
                          <img
                            src={item.episode?.thumbnail || item.anime?.bannerImage || ""}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-muted">
                            <Play className="h-8 w-8 text-muted-foreground" />
                          </div>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
                            <Play className="h-5 w-5" fill="currentColor" />
                          </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0">
                          <Progress value={progressPercent} className="h-1 rounded-none" />
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <h3 className="font-medium">
                            {item.anime?.titleRu || item.anime?.titleEn}
                          </h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Серия {item.episode?.number}
                            {item.episode?.title && `: ${item.episode.title}`}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(item.watchedAt)}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed">
              <Clock className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="text-lg font-medium">История пуста</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Начните смотреть аниме, и они появятся здесь
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
