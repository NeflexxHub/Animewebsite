import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { User, Heart, Clock, Play, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { AnimeWithGenres, WatchHistoryWithDetails } from "@shared/schema";

export default function Profile() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Требуется авторизация",
        description: "Войдите в аккаунт для доступа к профилю",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: favorites } = useQuery<AnimeWithGenres[]>({
    queryKey: ["/api/favorites"],
    enabled: isAuthenticated,
  });

  const { data: history } = useQuery<WatchHistoryWithDetails[]>({
    queryKey: ["/api/watch-history"],
    enabled: isAuthenticated,
  });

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
        <div className="mx-auto max-w-4xl px-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || "User"} />
                  <AvatarFallback className="bg-primary text-2xl text-primary-foreground">
                    {user?.firstName?.[0] || user?.email?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 text-center sm:text-left">
                  <h1 className="text-2xl font-bold" data-testid="text-profile-name">
                    {user?.firstName} {user?.lastName}
                  </h1>
                  <p className="text-muted-foreground">{user?.email}</p>

                  <div className="mt-4 flex flex-wrap justify-center gap-4 sm:justify-start">
                    <div className="text-center">
                      <p className="text-2xl font-bold">{favorites?.length || 0}</p>
                      <p className="text-xs text-muted-foreground">В избранном</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">{history?.length || 0}</p>
                      <p className="text-xs text-muted-foreground">Просмотрено</p>
                    </div>
                  </div>
                </div>

                <a href="/api/logout">
                  <Button variant="outline" className="gap-2" data-testid="button-logout">
                    <LogOut className="h-4 w-4" />
                    Выйти
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                <CardTitle className="flex items-center gap-2 text-base font-medium">
                  <Heart className="h-5 w-5 text-primary" />
                  Избранное
                </CardTitle>
                <Link href="/favorites">
                  <Button variant="ghost" size="sm">Все</Button>
                </Link>
              </CardHeader>
              <CardContent>
                {favorites && favorites.length > 0 ? (
                  <div className="space-y-3">
                    {favorites.slice(0, 3).map((anime) => (
                      <Link key={anime.id} href={`/anime/${anime.id}`}>
                        <div className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted">
                          <div className="h-12 w-8 flex-shrink-0 overflow-hidden rounded">
                            {anime.coverImage ? (
                              <img
                                src={anime.coverImage}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-muted">
                                <Play className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <p className="line-clamp-1 text-sm font-medium">
                            {anime.titleRu || anime.titleEn}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    Нет избранных аниме
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                <CardTitle className="flex items-center gap-2 text-base font-medium">
                  <Clock className="h-5 w-5 text-primary" />
                  Недавно просмотрено
                </CardTitle>
                <Link href="/history">
                  <Button variant="ghost" size="sm">Все</Button>
                </Link>
              </CardHeader>
              <CardContent>
                {history && history.length > 0 ? (
                  <div className="space-y-3">
                    {history.slice(0, 3).map((item) => (
                      <Link key={item.id} href={`/watch/${item.animeId}/${item.episodeId}`}>
                        <div className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted">
                          <div className="h-12 w-8 flex-shrink-0 overflow-hidden rounded">
                            {item.anime?.coverImage ? (
                              <img
                                src={item.anime.coverImage}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-muted">
                                <Play className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="line-clamp-1 text-sm font-medium">
                              {item.anime?.titleRu || item.anime?.titleEn}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Серия {item.episode?.number}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    История пуста
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
