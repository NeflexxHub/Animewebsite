import { AnimeCard, AnimeCardSkeleton } from "./AnimeCard";
import type { Anime, AnimeWithGenres } from "@shared/schema";

interface AnimeGridProps {
  title: string;
  anime: (Anime | AnimeWithGenres)[];
  isLoading?: boolean;
  showGenres?: boolean;
  emptyMessage?: string;
}

export function AnimeGrid({
  title,
  anime,
  isLoading = false,
  showGenres = false,
  emptyMessage = "Аниме не найдено",
}: AnimeGridProps) {
  return (
    <section className="py-8">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="mb-6 text-2xl font-bold" data-testid={`text-section-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {title}
        </h2>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <AnimeCardSkeleton key={i} />
            ))}
          </div>
        ) : anime.length === 0 ? (
          <div className="flex h-48 items-center justify-center rounded-lg border border-dashed">
            <p className="text-muted-foreground">{emptyMessage}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {anime.map((item) => (
              <AnimeCard key={item.id} anime={item} showGenres={showGenres} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

interface AnimeRowProps {
  title: string;
  anime: (Anime | AnimeWithGenres)[];
  isLoading?: boolean;
}

export function AnimeRow({ title, anime, isLoading = false }: AnimeRowProps) {
  return (
    <section className="py-6">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="mb-4 text-xl font-bold md:text-2xl" data-testid={`text-row-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {title}
        </h2>

        <div className="scrollbar-hide -mx-4 flex gap-4 overflow-x-auto px-4 pb-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="w-36 flex-shrink-0 md:w-44">
                  <AnimeCardSkeleton />
                </div>
              ))
            : anime.map((item) => (
                <div key={item.id} className="w-36 flex-shrink-0 md:w-44">
                  <AnimeCard anime={item} />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
}
