import { Link } from "wouter";
import { Play, Plus, Star, Calendar, Tv } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { AnimeWithGenres } from "@shared/schema";

interface HeroSectionProps {
  anime: AnimeWithGenres | null;
  isLoading?: boolean;
}

export function HeroSection({ anime, isLoading }: HeroSectionProps) {
  if (isLoading) {
    return (
      <div className="relative h-[70vh] min-h-[500px] w-full animate-pulse bg-muted">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="mx-auto max-w-7xl">
            <div className="h-12 w-96 max-w-full rounded-md bg-muted-foreground/20" />
            <div className="mt-4 h-20 w-[600px] max-w-full rounded-md bg-muted-foreground/10" />
            <div className="mt-6 flex gap-3">
              <div className="h-11 w-32 rounded-full bg-muted-foreground/20" />
              <div className="h-11 w-40 rounded-full bg-muted-foreground/10" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="relative flex h-[70vh] min-h-[500px] w-full items-center justify-center bg-gradient-to-br from-primary/20 via-background to-background">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        <div className="relative z-10 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
              <Play className="h-10 w-10 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold md:text-5xl">Добро пожаловать в AniStream</h1>
          <p className="mx-auto mt-4 max-w-md text-lg text-muted-foreground">
            Смотрите любимые аниме онлайн бесплатно в высоком качестве
          </p>
          <Link href="/browse">
            <Button size="lg" className="mt-8 rounded-full px-8" data-testid="button-hero-browse">
              Смотреть каталог
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const statusLabel = anime.status === "RELEASING" ? "Онгоинг" : anime.status === "FINISHED" ? "Завершено" : "Скоро";
  const statusVariant = anime.status === "RELEASING" ? "default" : "secondary";

  return (
    <div className="relative h-[70vh] min-h-[500px] w-full">
      {anime.bannerImage && (
        <img
          src={anime.bannerImage}
          alt={anime.titleRu || anime.titleEn || ""}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />

      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={statusVariant} className="text-xs" data-testid="badge-status">
              {statusLabel}
            </Badge>
            {anime.rating && (
              <Badge variant="outline" className="flex items-center gap-1 text-xs">
                <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                {anime.rating.toFixed(1)}
              </Badge>
            )}
            {anime.year && (
              <Badge variant="outline" className="flex items-center gap-1 text-xs">
                <Calendar className="h-3 w-3" />
                {anime.year}
              </Badge>
            )}
            {anime.episodesCount && (
              <Badge variant="outline" className="flex items-center gap-1 text-xs">
                <Tv className="h-3 w-3" />
                {anime.episodesCount} эп.
              </Badge>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl lg:text-6xl" data-testid="text-hero-title">
            {anime.titleRu || anime.titleEn}
          </h1>

          {anime.titleJp && (
            <p className="mt-1 text-lg text-muted-foreground md:text-xl">{anime.titleJp}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {anime.genres?.slice(0, 5).map((genre) => (
              <Badge key={genre.id} variant="secondary" className="text-xs" data-testid={`badge-genre-${genre.id}`}>
                {genre.name}
              </Badge>
            ))}
          </div>

          {anime.description && (
            <p className="mt-4 line-clamp-3 max-w-2xl text-sm text-muted-foreground md:text-base" data-testid="text-hero-description">
              {anime.description.replace(/<[^>]*>/g, '')}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/anime/${anime.id}`}>
              <Button size="lg" className="gap-2 rounded-full px-8" data-testid="button-hero-watch">
                <Play className="h-5 w-5" fill="currentColor" />
                Смотреть
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="gap-2 rounded-full px-6 backdrop-blur-md" data-testid="button-hero-add-list">
              <Plus className="h-5 w-5" />
              В список
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
