import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Play, Heart, Star, Calendar, Tv, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Navbar } from "@/components/Navbar";
import { SeasonEpisodes, EpisodeSkeleton } from "@/components/EpisodeList";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { AnimeWithDetails, Episode } from "@shared/schema";

export default function AnimeDetail() {
  const [, params] = useRoute("/anime/:id");
  const animeId = params?.id ? parseInt(params.id) : 0;
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: anime, isLoading } = useQuery<AnimeWithDetails>({
    queryKey: ["/api/anime", animeId],
    enabled: animeId > 0,
  });

  const { data: isFavorite } = useQuery<boolean>({
    queryKey: ["/api/favorites/check", animeId],
    enabled: isAuthenticated && animeId > 0,
  });

  const favoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorite) {
        await apiRequest("DELETE", `/api/favorites/${animeId}`);
      } else {
        await apiRequest("POST", "/api/favorites", { animeId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites/check", animeId] });
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
      toast({
        title: isFavorite ? "Удалено из избранного" : "Добавлено в избранное",
      });
    },
  });

  const statusLabel =
    anime?.status === "RELEASING"
      ? "Онгоинг"
      : anime?.status === "FINISHED"
      ? "Завершено"
      : "Анонс";

  const firstEpisode = anime?.seasons?.[0]?.episodes?.[0];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="animate-pulse">
          <div className="h-[50vh] bg-muted" />
          <div className="mx-auto max-w-7xl px-4 py-8">
            <div className="h-8 w-64 rounded bg-muted" />
            <div className="mt-4 h-4 w-full max-w-2xl rounded bg-muted" />
            <div className="mt-2 h-4 w-3/4 max-w-2xl rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-[60vh] items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Аниме не найдено</h1>
            <Link href="/browse">
              <Button className="mt-4">Перейти в каталог</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="relative h-[50vh] min-h-[400px]">
        {anime.bannerImage && (
          <img
            src={anime.bannerImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
      </div>

      <div className="relative -mt-48 pb-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-col gap-8 md:flex-row">
            <div className="flex-shrink-0">
              <div className="relative w-48 overflow-hidden rounded-lg shadow-2xl md:w-64">
                {anime.coverImage ? (
                  <img
                    src={anime.coverImage}
                    alt={anime.titleRu || anime.titleEn || ""}
                    className="aspect-[2/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-full items-center justify-center bg-muted">
                    <Play className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={anime.status === "RELEASING" ? "default" : "secondary"}>
                  {statusLabel}
                </Badge>
                {anime.rating && (
                  <Badge variant="outline" className="gap-1">
                    <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                    {anime.rating.toFixed(1)}
                  </Badge>
                )}
                {anime.year && (
                  <Badge variant="outline" className="gap-1">
                    <Calendar className="h-3 w-3" />
                    {anime.year}
                  </Badge>
                )}
                {anime.episodesCount && (
                  <Badge variant="outline" className="gap-1">
                    <Tv className="h-3 w-3" />
                    {anime.episodesCount} эп.
                  </Badge>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-bold md:text-4xl" data-testid="text-anime-title">
                {anime.titleRu || anime.titleEn}
              </h1>

              {anime.titleJp && (
                <p className="mt-1 text-lg text-muted-foreground">{anime.titleJp}</p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {anime.genres?.map((genre) => (
                  <Badge key={genre.id} variant="secondary">
                    {genre.name}
                  </Badge>
                ))}
              </div>

              {anime.description && (
                <p className="mt-6 max-w-3xl text-muted-foreground" data-testid="text-anime-description">
                  {anime.description.replace(/<[^>]*>/g, "")}
                </p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                {firstEpisode && (
                  <Link href={`/watch/${anime.id}/${firstEpisode.id}`}>
                    <Button size="lg" className="gap-2 rounded-full" data-testid="button-watch-first">
                      <Play className="h-5 w-5" fill="currentColor" />
                      Смотреть
                    </Button>
                  </Link>
                )}
                {isAuthenticated && (
                  <Button
                    size="lg"
                    variant={isFavorite ? "secondary" : "outline"}
                    className="gap-2 rounded-full"
                    onClick={() => favoriteMutation.mutate()}
                    disabled={favoriteMutation.isPending}
                    data-testid="button-favorite"
                  >
                    <Heart className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
                    {isFavorite ? "В избранном" : "В избранное"}
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12">
            <h2 className="mb-6 text-2xl font-bold">Серии</h2>

            {anime.seasons && anime.seasons.length > 0 ? (
              <Tabs defaultValue={`season-${anime.seasons[0]?.id}`} className="w-full">
                {anime.seasons.length > 1 && (
                  <TabsList className="mb-6">
                    {anime.seasons.map((season) => (
                      <TabsTrigger key={season.id} value={`season-${season.id}`}>
                        {season.title || `Сезон ${season.number}`}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                )}

                {anime.seasons.map((season) => (
                  <TabsContent key={season.id} value={`season-${season.id}`}>
                    <SeasonEpisodes
                      season={season}
                      episodes={season.episodes || []}
                      animeId={anime.id}
                    />
                  </TabsContent>
                ))}
              </Tabs>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-lg border border-dashed">
                <p className="text-muted-foreground">Серии пока не добавлены</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
