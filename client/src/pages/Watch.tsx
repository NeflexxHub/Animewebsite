import { useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link, useLocation } from "wouter";
import { ChevronLeft, ChevronRight, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Navbar } from "@/components/Navbar";
import { VideoPlayer } from "@/components/VideoPlayer";
import { EpisodeCard } from "@/components/EpisodeList";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { EpisodeWithAnime, Episode } from "@shared/schema";

export default function Watch() {
  const [, params] = useRoute("/watch/:animeId/:episodeId");
  const [, navigate] = useLocation();
  const animeId = params?.animeId ? parseInt(params.animeId) : 0;
  const episodeId = params?.episodeId ? parseInt(params.episodeId) : 0;
  const { isAuthenticated } = useAuth();

  const { data: episode, isLoading } = useQuery<EpisodeWithAnime>({
    queryKey: ["/api/episodes", episodeId],
    enabled: episodeId > 0,
  });

  const { data: allEpisodes } = useQuery<Episode[]>({
    queryKey: ["/api/anime", animeId, "episodes"],
    enabled: animeId > 0,
  });

  const saveProgressMutation = useMutation({
    mutationFn: async ({ progress, completed }: { progress: number; completed: boolean }) => {
      await apiRequest("POST", "/api/watch-history", {
        episodeId,
        animeId,
        progress,
        completed,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watch-history"] });
    },
  });

  const currentIndex = allEpisodes?.findIndex((ep) => ep.id === episodeId) ?? -1;
  const prevEpisode = currentIndex > 0 ? allEpisodes?.[currentIndex - 1] : null;
  const nextEpisode = currentIndex >= 0 && currentIndex < (allEpisodes?.length ?? 0) - 1 
    ? allEpisodes?.[currentIndex + 1] 
    : null;

  const handleTimeUpdate = useCallback(
    (currentTime: number, duration: number) => {
      if (!isAuthenticated) return;
      if (Math.floor(currentTime) % 10 === 0 && currentTime > 0) {
        const completed = duration > 0 && currentTime / duration > 0.9;
        saveProgressMutation.mutate({ progress: Math.floor(currentTime), completed });
      }
    },
    [isAuthenticated, saveProgressMutation]
  );

  const handleEnded = useCallback(() => {
    if (isAuthenticated) {
      saveProgressMutation.mutate({ progress: episode?.duration || 0, completed: true });
    }
    if (nextEpisode) {
      navigate(`/watch/${animeId}/${nextEpisode.id}`);
    }
  }, [isAuthenticated, nextEpisode, animeId, navigate, episode?.duration]);

  const goToPrev = () => {
    if (prevEpisode) {
      navigate(`/watch/${animeId}/${prevEpisode.id}`);
    }
  };

  const goToNext = () => {
    if (nextEpisode) {
      navigate(`/watch/${animeId}/${nextEpisode.id}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="aspect-video animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  if (!episode) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-[60vh] items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Серия не найдена</h1>
            <Link href="/browse">
              <Button className="mt-4">Перейти в каталог</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const videoType = episode.videoType === "hls" ? "hls" : "mp4";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="py-4">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-4 flex items-center gap-2 text-sm">
            <Link href={`/anime/${animeId}`} className="text-muted-foreground hover:text-foreground">
              {episode.anime?.titleRu || episode.anime?.titleEn}
            </Link>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <span>Серия {episode.number}</span>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div>
              <VideoPlayer
                src={episode.videoUrl || ""}
                type={videoType}
                poster={episode.thumbnail || episode.anime?.bannerImage || undefined}
                title={`Серия ${episode.number}${episode.title ? `: ${episode.title}` : ""}`}
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleEnded}
                onPrevEpisode={prevEpisode ? goToPrev : undefined}
                onNextEpisode={nextEpisode ? goToNext : undefined}
                hasPrev={!!prevEpisode}
                hasNext={!!nextEpisode}
              />

              <div className="mt-4 flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold" data-testid="text-episode-title">
                    Серия {episode.number}
                    {episode.title && `: ${episode.title}`}
                  </h1>
                  <Link href={`/anime/${animeId}`} className="text-sm text-muted-foreground hover:underline">
                    {episode.anime?.titleRu || episode.anime?.titleEn}
                  </Link>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!prevEpisode}
                    onClick={goToPrev}
                    data-testid="button-prev"
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Назад
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!nextEpisode}
                    onClick={goToNext}
                    data-testid="button-next"
                  >
                    Далее
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>

              {episode.description && (
                <p className="mt-4 text-sm text-muted-foreground">{episode.description}</p>
              )}
            </div>

            <div className="hidden lg:block">
              <div className="sticky top-20 rounded-lg border bg-card p-4">
                <div className="mb-4 flex items-center gap-2">
                  <List className="h-5 w-5" />
                  <h3 className="font-semibold">Все серии</h3>
                  <Badge variant="secondary" className="ml-auto">
                    {allEpisodes?.length || 0}
                  </Badge>
                </div>

                <ScrollArea className="h-[calc(100vh-240px)]">
                  <div className="space-y-3 pr-4">
                    {allEpisodes?.map((ep) => (
                      <Link key={ep.id} href={`/watch/${animeId}/${ep.id}`}>
                        <div
                          className={`rounded-lg border p-3 transition-colors hover:border-primary ${
                            ep.id === episodeId ? "border-primary bg-primary/5" : ""
                          }`}
                        >
                          <p className="text-sm font-medium">
                            Серия {ep.number}
                            {ep.title && `: ${ep.title}`}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
