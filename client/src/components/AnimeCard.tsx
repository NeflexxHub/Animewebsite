import { Link } from "wouter";
import { Play, Star, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Anime, AnimeWithGenres } from "@shared/schema";

interface AnimeCardProps {
  anime: Anime | AnimeWithGenres;
  showGenres?: boolean;
}

export function AnimeCard({ anime, showGenres = false }: AnimeCardProps) {
  const statusLabel = anime.status === "RELEASING" ? "Онгоинг" : anime.status === "FINISHED" ? "Завершено" : "";
  const genres = "genres" in anime ? anime.genres : [];

  return (
    <Link href={`/anime/${anime.id}`}>
      <div
        className="group relative cursor-pointer overflow-hidden rounded-lg bg-card transition-transform duration-200 hover:scale-105"
        data-testid={`card-anime-${anime.id}`}
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden">
          {anime.coverImage ? (
            <img
              src={anime.coverImage}
              alt={anime.titleRu || anime.titleEn || "Anime"}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <Play className="h-12 w-12 text-muted-foreground" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {statusLabel && (
              <Badge
                variant={anime.status === "RELEASING" ? "default" : "secondary"}
                className="text-[10px]"
              >
                {statusLabel}
              </Badge>
            )}
            {anime.episodesCount && (
              <Badge variant="outline" className="bg-background/80 text-[10px] backdrop-blur-sm">
                {anime.episodesCount} эп.
              </Badge>
            )}
          </div>

          <div className="absolute bottom-0 left-0 right-0 translate-y-full p-3 transition-transform duration-200 group-hover:translate-y-0">
            <div className="flex items-center justify-center rounded-full bg-primary py-2">
              <Play className="mr-2 h-4 w-4" fill="currentColor" />
              <span className="text-sm font-medium">Смотреть</span>
            </div>
          </div>
        </div>

        <div className="p-3">
          <h3
            className="line-clamp-2 text-sm font-medium leading-tight"
            data-testid={`text-anime-title-${anime.id}`}
          >
            {anime.titleRu || anime.titleEn}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {anime.rating && (
              <span className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                {anime.rating.toFixed(1)}
              </span>
            )}
            {anime.year && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {anime.year}
              </span>
            )}
          </div>

          {showGenres && genres.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {genres.slice(0, 2).map((genre) => (
                <Badge key={genre.id} variant="outline" className="px-1.5 py-0 text-[10px]">
                  {genre.name}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

export function AnimeCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-lg bg-card">
      <div className="aspect-[2/3] w-full bg-muted" />
      <div className="p-3">
        <div className="h-4 w-3/4 rounded bg-muted" />
        <div className="mt-2 h-3 w-1/2 rounded bg-muted" />
      </div>
    </div>
  );
}
