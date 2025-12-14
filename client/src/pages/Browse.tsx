import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { AnimeGrid } from "@/components/AnimeGrid";
import { SearchFilters } from "@/components/SearchFilters";
import type { AnimeWithGenres, Genre } from "@shared/schema";

export default function Browse() {
  const [location] = useLocation();
  const urlParams = new URLSearchParams(location.split("?")[1] || "");

  const [searchQuery, setSearchQuery] = useState(urlParams.get("search") || "");
  const [selectedGenre, setSelectedGenre] = useState(urlParams.get("genre") || "all");
  const [selectedYear, setSelectedYear] = useState(urlParams.get("year") || "all");
  const [selectedStatus, setSelectedStatus] = useState(urlParams.get("status") || "all");

  const { data: genres } = useQuery<Genre[]>({
    queryKey: ["/api/genres"],
  });

  const buildQueryString = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (selectedGenre !== "all") params.set("genre", selectedGenre);
    if (selectedYear !== "all") params.set("year", selectedYear);
    if (selectedStatus !== "all") params.set("status", selectedStatus);
    return params.toString();
  };

  const { data: anime, isLoading } = useQuery<AnimeWithGenres[]>({
    queryKey: ["/api/anime", { search: searchQuery, genre: selectedGenre, year: selectedYear, status: selectedStatus }],
  });

  useEffect(() => {
    const queryString = buildQueryString();
    const newUrl = queryString ? `/browse?${queryString}` : "/browse";
    window.history.replaceState(null, "", newUrl);
  }, [searchQuery, selectedGenre, selectedYear, selectedStatus]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedGenre("all");
    setSelectedYear("all");
    setSelectedStatus("all");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="py-8">
        <div className="mx-auto max-w-7xl px-4">
          <h1 className="mb-6 text-3xl font-bold" data-testid="text-browse-title">
            Каталог аниме
          </h1>

          <SearchFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedGenre={selectedGenre}
            onGenreChange={setSelectedGenre}
            selectedYear={selectedYear}
            onYearChange={setSelectedYear}
            selectedStatus={selectedStatus}
            onStatusChange={setSelectedStatus}
            genres={genres || []}
            onClearFilters={clearFilters}
          />

          <div className="mt-8">
            <AnimeGrid
              title={searchQuery ? `Результаты поиска: "${searchQuery}"` : "Все аниме"}
              anime={anime || []}
              isLoading={isLoading}
              showGenres
              emptyMessage="По вашему запросу ничего не найдено"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
