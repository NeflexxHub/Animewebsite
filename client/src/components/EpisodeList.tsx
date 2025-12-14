import { Link } from "wouter";
import { Play, Check, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Episode, Season } from "@shared/schema";

interface EpisodeCardProps {
  episode: Episode;
  animeId: number;
  isActive?: boolean;
  watchProgress?: number;
  isCompleted?: boolean;
}

export function EpisodeCard({
  episode,
  animeId,
  isActive = false,
  watchProgress = 0,
  isCompleted = false,
}: EpisodeCardProps) {
  const progressPercent = episode.duration ? (watchProgress / episode.duration) * 100 : 0;

  const formatDuration = (seconds: number | null | undefined) => {
    if (!seconds) return "";
    const mins = Math.floor(seconds / 60);
    return `${mins} мин.`;
  };

  return (
    <Link href={`/watch/${animeId}/${episode.id}`}>
      <div
        className={`group relative overflow-hidden rounded-lg border transition-colors hover:border-primary ${
          isActive ? "border-primary bg-primary/5" : "border-border"
        }`}
        data-testid={`card-episode-${episode.id}`}
      >
        <div className="relative aspect-video overflow-hidden">
          {episode.thumbnail ? (
            <img
              src={episode.thumbnail}
              alt={episode.title || `Серия ${episode.number}`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <Play className="h-8 w-8 text-muted-foreground" />
            </div>
          )}

          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
              <Play className="h-6 w-6 text-primary-foreground" fill="currentColor" />
            </div>
          </div>

          {isCompleted && (
            <div className="absolute right-2 top-2">
              <Badge variant="default" className="gap-1">
                <Check className="h-3 w-3" />
                Просмотрено
              </Badge>
            </div>
          )}

          {progressPercent > 0 && progressPercent < 100 && (
            <div className="absolute bottom-0 left-0 right-0">
              <Progress value={progressPercent} className="h-1 rounded-none" />
            </div>
          )}
        </div>

        <div className="p-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium">
                Серия {episode.number}
                {episode.title && `: ${episode.title}`}
              </p>
              {episode.duration && (
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {formatDuration(episode.duration)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

interface SeasonEpisodesProps {
  season: Season;
  episodes: Episode[];
  animeId: number;
  currentEpisodeId?: number;
  watchHistory?: Record<number, { progress: number; completed: boolean }>;
}

export function SeasonEpisodes({
  season,
  episodes,
  animeId,
  currentEpisodeId,
  watchHistory = {},
}: SeasonEpisodesProps) {
  return (
    <div className="space-y-4">
      <h3 className="font-semibold" data-testid={`text-season-${season.id}`}>
        {season.title || `Сезон ${season.number}`}
      </h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {episodes.map((episode) => (
          <EpisodeCard
            key={episode.id}
            episode={episode}
            animeId={animeId}
            isActive={episode.id === currentEpisodeId}
            watchProgress={watchHistory[episode.id]?.progress || 0}
            isCompleted={watchHistory[episode.id]?.completed || false}
          />
        ))}
      </div>
    </div>
  );
}

export function EpisodeSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-lg border">
      <div className="aspect-video bg-muted" />
      <div className="p-3">
        <div className="h-4 w-3/4 rounded bg-muted" />
        <div className="mt-2 h-3 w-1/4 rounded bg-muted" />
      </div>
    </div>
  );
}
