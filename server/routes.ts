import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertWatchHistorySchema, insertFavoriteSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Genre routes
  app.get("/api/genres", async (_req, res) => {
    try {
      const genres = await storage.getAllGenres();
      res.json(genres);
    } catch (error) {
      console.error("Error fetching genres:", error);
      res.status(500).json({ message: "Failed to fetch genres" });
    }
  });

  // Anime routes
  app.get("/api/anime", async (req, res) => {
    try {
      const { search, genre, year, status } = req.query;
      const filters = {
        search: search as string | undefined,
        genre: genre as string | undefined,
        year: year ? parseInt(year as string) : undefined,
        status: status as string | undefined,
      };
      const animeList = await storage.getAllAnime(filters);
      res.json(animeList);
    } catch (error) {
      console.error("Error fetching anime:", error);
      res.status(500).json({ message: "Failed to fetch anime" });
    }
  });

  app.get("/api/anime/featured", async (_req, res) => {
    try {
      const featured = await storage.getFeaturedAnime();
      res.json(featured);
    } catch (error) {
      console.error("Error fetching featured anime:", error);
      res.status(500).json({ message: "Failed to fetch featured anime" });
    }
  });

  app.get("/api/anime/trending", async (_req, res) => {
    try {
      const trending = await storage.getTrendingAnime();
      res.json(trending);
    } catch (error) {
      console.error("Error fetching trending anime:", error);
      res.status(500).json({ message: "Failed to fetch trending anime" });
    }
  });

  app.get("/api/anime/recent", async (_req, res) => {
    try {
      const recent = await storage.getRecentAnime();
      res.json(recent);
    } catch (error) {
      console.error("Error fetching recent anime:", error);
      res.status(500).json({ message: "Failed to fetch recent anime" });
    }
  });

  app.get("/api/anime/popular", async (_req, res) => {
    try {
      const popular = await storage.getPopularAnime();
      res.json(popular);
    } catch (error) {
      console.error("Error fetching popular anime:", error);
      res.status(500).json({ message: "Failed to fetch popular anime" });
    }
  });

  app.get("/api/anime/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const animeItem = await storage.getAnimeWithDetails(id);
      if (!animeItem) {
        return res.status(404).json({ message: "Anime not found" });
      }
      res.json(animeItem);
    } catch (error) {
      console.error("Error fetching anime:", error);
      res.status(500).json({ message: "Failed to fetch anime" });
    }
  });

  app.get("/api/anime/:id/episodes", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const episodesList = await storage.getEpisodesByAnime(id);
      res.json(episodesList);
    } catch (error) {
      console.error("Error fetching episodes:", error);
      res.status(500).json({ message: "Failed to fetch episodes" });
    }
  });

  // Episode routes
  app.get("/api/episodes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const episode = await storage.getEpisode(id);
      if (!episode) {
        return res.status(404).json({ message: "Episode not found" });
      }
      res.json(episode);
    } catch (error) {
      console.error("Error fetching episode:", error);
      res.status(500).json({ message: "Failed to fetch episode" });
    }
  });

  // Watch history routes
  app.post("/api/watch-history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validated = insertWatchHistorySchema.parse({
        ...req.body,
        userId,
      });
      const history = await storage.saveWatchProgress(validated);
      res.json(history);
    } catch (error) {
      console.error("Error saving watch progress:", error);
      res.status(500).json({ message: "Failed to save watch progress" });
    }
  });

  app.get("/api/watch-history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getWatchHistory(userId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching watch history:", error);
      res.status(500).json({ message: "Failed to fetch watch history" });
    }
  });

  app.get("/api/watch-history/:episodeId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const episodeId = parseInt(req.params.episodeId);
      const progress = await storage.getWatchProgress(userId, episodeId);
      res.json(progress || { progress: 0 });
    } catch (error) {
      console.error("Error fetching watch progress:", error);
      res.status(500).json({ message: "Failed to fetch watch progress" });
    }
  });

  // Favorites routes
  app.post("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validated = insertFavoriteSchema.parse({
        ...req.body,
        userId,
      });
      const favorite = await storage.addFavorite(validated);
      res.json(favorite);
    } catch (error) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  app.get("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const favoritesList = await storage.getFavorites(userId);
      res.json(favoritesList);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.delete("/api/favorites/:animeId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const animeId = parseInt(req.params.animeId);
      await storage.removeFavorite(userId, animeId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  app.get("/api/favorites/check/:animeId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const animeId = parseInt(req.params.animeId);
      const isFavorite = await storage.checkFavorite(userId, animeId);
      res.json({ isFavorite });
    } catch (error) {
      console.error("Error checking favorite:", error);
      res.status(500).json({ message: "Failed to check favorite" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
