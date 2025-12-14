import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AnimeGrid } from "@/components/AnimeGrid";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { AnimeWithGenres } from "@shared/schema";

export default function Favorites() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Требуется авторизация",
        description: "Войдите в аккаунт, чтобы просмотреть избранное",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: favorites, isLoading } = useQuery<AnimeWithGenres[]>({
    queryKey: ["/api/favorites"],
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
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-6 flex items-center gap-3">
            <Heart className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold" data-testid="text-favorites-title">
              Избранное
            </h1>
          </div>

          {isLoading ? (
            <AnimeGrid title="" anime={[]} isLoading showGenres />
          ) : favorites && favorites.length > 0 ? (
            <AnimeGrid title="" anime={favorites} showGenres />
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed">
              <Heart className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="text-lg font-medium">Список пуст</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Добавляйте аниме в избранное, чтобы не потерять их
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
