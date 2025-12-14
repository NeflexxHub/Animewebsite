import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { AnimeRow, AnimeGrid } from "@/components/AnimeGrid";
import type { AnimeWithGenres, WatchHistoryWithDetails } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Play, Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";

function ContinueWatching() {
  const { data: history, isLoading } = useQuery<WatchHistoryWithDetails[]>({
    queryKey: ["/api/watch-history"],
  });

  if (isLoading) {
    return (
      <section className="py-6">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-4 text-xl font-bold md:text-2xl">Продолжить просмотр</h2>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-72 flex-shrink-0 animate-pulse">
                <div className="aspect-video rounded-lg bg-muted" />
                <div className="mt-2 h-4 w-3/4 rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!history || history.length === 0) return null;

  return (
    <section className="py-6">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="mb-4 text-xl font-bold md:text-2xl" data-testid="text-continue-watching">
          Продолжить просмотр
        </h2>
        <div className="scrollbar-hide -mx-4 flex gap-4 overflow-x-auto px-4 pb-4">
          {history.slice(0, 10).map((item) => {
            const progressPercent = item.episode?.duration
              ? (item.progress / item.episode.duration) * 100
              : 0;

            return (
              <Link
                key={item.id}
                href={`/watch/${item.animeId}/${item.episodeId}`}
                className="w-72 flex-shrink-0"
              >
                <div
                  className="group relative overflow-hidden rounded-lg"
                  data-testid={`card-continue-${item.id}`}
                >
                  <div className="relative aspect-video">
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
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
                        <Play className="h-6 w-6" fill="currentColor" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0">
                      <Progress value={progressPercent} className="h-1 rounded-none" />
                    </div>
                  </div>
                  <div className="mt-2">
                    <p className="line-clamp-1 text-sm font-medium">
                      {item.anime?.titleRu || item.anime?.titleEn}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      Серия {item.episode?.number}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { isAuthenticated } = useAuth();

  const { data: featured, isLoading: featuredLoading } = useQuery<AnimeWithGenres>({
    queryKey: ["/api/anime/featured"],
  });

  const { data: trending, isLoading: trendingLoading } = useQuery<AnimeWithGenres[]>({
    queryKey: ["/api/anime/trending"],
  });

  const { data: recent, isLoading: recentLoading } = useQuery<AnimeWithGenres[]>({
    queryKey: ["/api/anime/recent"],
  });

  const { data: popular, isLoading: popularLoading } = useQuery<AnimeWithGenres[]>({
    queryKey: ["/api/anime/popular"],
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main>
        <HeroSection anime={featured || null} isLoading={featuredLoading} />

        {isAuthenticated && <ContinueWatching />}

        <AnimeRow
          title="Популярные сейчас"
          anime={trending || []}
          isLoading={trendingLoading}
        />

        <AnimeRow
          title="Новые серии"
          anime={recent || []}
          isLoading={recentLoading}
        />

        <AnimeGrid
          title="Популярное за всё время"
          anime={popular || []}
          isLoading={popularLoading}
          showGenres
        />
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                <Play className="h-4 w-4 text-primary-foreground" fill="currentColor" />
              </div>
              <span className="font-bold">AniStream</span>
            </div>
            <p className="text-sm text-muted-foreground">
              2024 AniStream. Все права защищены.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
