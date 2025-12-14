import {
  users,
  genres,
  anime,
  animeToGenres,
  seasons,
  episodes,
  watchHistory,
  favorites,
  type User,
  type UpsertUser,
  type Genre,
  type InsertGenre,
  type Anime,
  type InsertAnime,
  type Season,
  type InsertSeason,
  type Episode,
  type InsertEpisode,
  type WatchHistory,
  type InsertWatchHistory,
  type Favorite,
  type InsertFavorite,
  type AnimeWithGenres,
  type AnimeWithDetails,
  type WatchHistoryWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, ilike, or, desc, sql, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Genre operations
  getAllGenres(): Promise<Genre[]>;
  createGenre(genre: InsertGenre): Promise<Genre>;
  
  // Anime operations
  getAnime(id: number): Promise<Anime | undefined>;
  getAnimeWithGenres(id: number): Promise<AnimeWithGenres | undefined>;
  getAnimeWithDetails(id: number): Promise<AnimeWithDetails | undefined>;
  getAllAnime(filters?: { search?: string; genre?: string; year?: number; status?: string }): Promise<AnimeWithGenres[]>;
  getFeaturedAnime(): Promise<AnimeWithGenres[]>;
  getTrendingAnime(): Promise<AnimeWithGenres[]>;
  getRecentAnime(): Promise<AnimeWithGenres[]>;
  getPopularAnime(): Promise<AnimeWithGenres[]>;
  createAnime(animeData: InsertAnime): Promise<Anime>;
  addGenreToAnime(animeId: number, genreId: number): Promise<void>;
  
  // Season operations
  createSeason(season: InsertSeason): Promise<Season>;
  getSeasonsByAnime(animeId: number): Promise<Season[]>;
  
  // Episode operations
  getEpisode(id: number): Promise<Episode | undefined>;
  getEpisodesByAnime(animeId: number): Promise<Episode[]>;
  getEpisodesBySeason(seasonId: number): Promise<Episode[]>;
  createEpisode(episode: InsertEpisode): Promise<Episode>;
  
  // Watch history operations
  saveWatchProgress(history: InsertWatchHistory): Promise<WatchHistory>;
  getWatchHistory(userId: string): Promise<WatchHistoryWithDetails[]>;
  getWatchProgress(userId: string, episodeId: number): Promise<WatchHistory | undefined>;
  
  // Favorites operations
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(userId: string, animeId: number): Promise<void>;
  getFavorites(userId: string): Promise<AnimeWithGenres[]>;
  checkFavorite(userId: string, animeId: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Genre operations
  async getAllGenres(): Promise<Genre[]> {
    return await db.select().from(genres).orderBy(genres.name);
  }

  async createGenre(genre: InsertGenre): Promise<Genre> {
    const [newGenre] = await db.insert(genres).values(genre).returning();
    return newGenre;
  }

  // Anime operations
  async getAnime(id: number): Promise<Anime | undefined> {
    const [animeItem] = await db.select().from(anime).where(eq(anime.id, id));
    return animeItem;
  }

  async getAnimeWithGenres(id: number): Promise<AnimeWithGenres | undefined> {
    const animeItem = await this.getAnime(id);
    if (!animeItem) return undefined;

    const animeGenres = await db
      .select({ genre: genres })
      .from(animeToGenres)
      .innerJoin(genres, eq(animeToGenres.genreId, genres.id))
      .where(eq(animeToGenres.animeId, id));

    return {
      ...animeItem,
      genres: animeGenres.map((g) => g.genre),
    };
  }

  async getAnimeWithDetails(id: number): Promise<AnimeWithDetails | undefined> {
    const animeWithGenres = await this.getAnimeWithGenres(id);
    if (!animeWithGenres) return undefined;

    const animeSeasons = await db
      .select()
      .from(seasons)
      .where(eq(seasons.animeId, id))
      .orderBy(seasons.number);

    const seasonsWithEpisodes = await Promise.all(
      animeSeasons.map(async (season) => {
        const seasonEpisodes = await db
          .select()
          .from(episodes)
          .where(eq(episodes.seasonId, season.id))
          .orderBy(episodes.number);
        return { ...season, episodes: seasonEpisodes };
      })
    );

    return {
      ...animeWithGenres,
      seasons: seasonsWithEpisodes,
    };
  }

  async getAllAnime(filters?: { search?: string; genre?: string; year?: number; status?: string }): Promise<AnimeWithGenres[]> {
    let query = db.select().from(anime);
    const conditions = [];

    if (filters?.search) {
      conditions.push(
        or(
          ilike(anime.titleEn, `%${filters.search}%`),
          ilike(anime.titleRu, `%${filters.search}%`),
          ilike(anime.titleJp, `%${filters.search}%`)
        )
      );
    }

    if (filters?.year) {
      conditions.push(eq(anime.year, filters.year));
    }

    if (filters?.status) {
      conditions.push(eq(anime.status, filters.status));
    }

    let animeList: Anime[];
    if (conditions.length > 0) {
      animeList = await db.select().from(anime).where(and(...conditions));
    } else {
      animeList = await db.select().from(anime);
    }

    // Filter by genre if specified
    if (filters?.genre) {
      const genreRecord = await db
        .select()
        .from(genres)
        .where(eq(genres.slug, filters.genre))
        .limit(1);
      
      if (genreRecord.length > 0) {
        const animeWithGenre = await db
          .select({ animeId: animeToGenres.animeId })
          .from(animeToGenres)
          .where(eq(animeToGenres.genreId, genreRecord[0].id));
        
        const animeIds = animeWithGenre.map((a) => a.animeId);
        animeList = animeList.filter((a) => animeIds.includes(a.id));
      }
    }

    // Get genres for each anime
    return await Promise.all(
      animeList.map(async (animeItem) => {
        const animeGenres = await db
          .select({ genre: genres })
          .from(animeToGenres)
          .innerJoin(genres, eq(animeToGenres.genreId, genres.id))
          .where(eq(animeToGenres.animeId, animeItem.id));

        return {
          ...animeItem,
          genres: animeGenres.map((g) => g.genre),
        };
      })
    );
  }

  async getFeaturedAnime(): Promise<AnimeWithGenres[]> {
    const featured = await db
      .select()
      .from(anime)
      .where(eq(anime.status, "RELEASING"))
      .orderBy(desc(anime.rating))
      .limit(5);

    return await Promise.all(
      featured.map(async (animeItem) => {
        const animeGenres = await db
          .select({ genre: genres })
          .from(animeToGenres)
          .innerJoin(genres, eq(animeToGenres.genreId, genres.id))
          .where(eq(animeToGenres.animeId, animeItem.id));

        return {
          ...animeItem,
          genres: animeGenres.map((g) => g.genre),
        };
      })
    );
  }

  async getTrendingAnime(): Promise<AnimeWithGenres[]> {
    const trending = await db
      .select()
      .from(anime)
      .orderBy(desc(anime.rating))
      .limit(10);

    return await Promise.all(
      trending.map(async (animeItem) => {
        const animeGenres = await db
          .select({ genre: genres })
          .from(animeToGenres)
          .innerJoin(genres, eq(animeToGenres.genreId, genres.id))
          .where(eq(animeToGenres.animeId, animeItem.id));

        return {
          ...animeItem,
          genres: animeGenres.map((g) => g.genre),
        };
      })
    );
  }

  async getRecentAnime(): Promise<AnimeWithGenres[]> {
    const recent = await db
      .select()
      .from(anime)
      .orderBy(desc(anime.createdAt))
      .limit(10);

    return await Promise.all(
      recent.map(async (animeItem) => {
        const animeGenres = await db
          .select({ genre: genres })
          .from(animeToGenres)
          .innerJoin(genres, eq(animeToGenres.genreId, genres.id))
          .where(eq(animeToGenres.animeId, animeItem.id));

        return {
          ...animeItem,
          genres: animeGenres.map((g) => g.genre),
        };
      })
    );
  }

  async getPopularAnime(): Promise<AnimeWithGenres[]> {
    const popular = await db
      .select()
      .from(anime)
      .where(eq(anime.status, "FINISHED"))
      .orderBy(desc(anime.rating))
      .limit(10);

    return await Promise.all(
      popular.map(async (animeItem) => {
        const animeGenres = await db
          .select({ genre: genres })
          .from(animeToGenres)
          .innerJoin(genres, eq(animeToGenres.genreId, genres.id))
          .where(eq(animeToGenres.animeId, animeItem.id));

        return {
          ...animeItem,
          genres: animeGenres.map((g) => g.genre),
        };
      })
    );
  }

  async createAnime(animeData: InsertAnime): Promise<Anime> {
    const [newAnime] = await db.insert(anime).values(animeData).returning();
    return newAnime;
  }

  async addGenreToAnime(animeId: number, genreId: number): Promise<void> {
    await db.insert(animeToGenres).values({ animeId, genreId }).onConflictDoNothing();
  }

  // Season operations
  async createSeason(season: InsertSeason): Promise<Season> {
    const [newSeason] = await db.insert(seasons).values(season).returning();
    return newSeason;
  }

  async getSeasonsByAnime(animeId: number): Promise<Season[]> {
    return await db
      .select()
      .from(seasons)
      .where(eq(seasons.animeId, animeId))
      .orderBy(seasons.number);
  }

  // Episode operations
  async getEpisode(id: number): Promise<Episode | undefined> {
    const [episode] = await db.select().from(episodes).where(eq(episodes.id, id));
    return episode;
  }

  async getEpisodesByAnime(animeId: number): Promise<Episode[]> {
    return await db
      .select()
      .from(episodes)
      .where(eq(episodes.animeId, animeId))
      .orderBy(episodes.number);
  }

  async getEpisodesBySeason(seasonId: number): Promise<Episode[]> {
    return await db
      .select()
      .from(episodes)
      .where(eq(episodes.seasonId, seasonId))
      .orderBy(episodes.number);
  }

  async createEpisode(episode: InsertEpisode): Promise<Episode> {
    const [newEpisode] = await db.insert(episodes).values(episode).returning();
    return newEpisode;
  }

  // Watch history operations
  async saveWatchProgress(history: InsertWatchHistory): Promise<WatchHistory> {
    const existing = await db
      .select()
      .from(watchHistory)
      .where(
        and(
          eq(watchHistory.userId, history.userId),
          eq(watchHistory.episodeId, history.episodeId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(watchHistory)
        .set({
          progress: history.progress,
          completed: history.completed,
          watchedAt: new Date(),
        })
        .where(eq(watchHistory.id, existing[0].id))
        .returning();
      return updated;
    }

    const [newHistory] = await db.insert(watchHistory).values(history).returning();
    return newHistory;
  }

  async getWatchHistory(userId: string): Promise<WatchHistoryWithDetails[]> {
    const history = await db
      .select()
      .from(watchHistory)
      .where(eq(watchHistory.userId, userId))
      .orderBy(desc(watchHistory.watchedAt))
      .limit(20);

    return await Promise.all(
      history.map(async (h) => {
        const [episode] = await db.select().from(episodes).where(eq(episodes.id, h.episodeId));
        const [animeItem] = await db.select().from(anime).where(eq(anime.id, h.animeId));
        return {
          ...h,
          episode,
          anime: animeItem,
        };
      })
    );
  }

  async getWatchProgress(userId: string, episodeId: number): Promise<WatchHistory | undefined> {
    const [progress] = await db
      .select()
      .from(watchHistory)
      .where(
        and(
          eq(watchHistory.userId, userId),
          eq(watchHistory.episodeId, episodeId)
        )
      );
    return progress;
  }

  // Favorites operations
  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const existing = await db
      .select()
      .from(favorites)
      .where(
        and(
          eq(favorites.userId, favorite.userId),
          eq(favorites.animeId, favorite.animeId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return existing[0];
    }

    const [newFavorite] = await db.insert(favorites).values(favorite).returning();
    return newFavorite;
  }

  async removeFavorite(userId: string, animeId: number): Promise<void> {
    await db
      .delete(favorites)
      .where(
        and(
          eq(favorites.userId, userId),
          eq(favorites.animeId, animeId)
        )
      );
  }

  async getFavorites(userId: string): Promise<AnimeWithGenres[]> {
    const userFavorites = await db
      .select({ animeId: favorites.animeId })
      .from(favorites)
      .where(eq(favorites.userId, userId))
      .orderBy(desc(favorites.createdAt));

    if (userFavorites.length === 0) return [];

    const animeIds = userFavorites.map((f) => f.animeId);
    const animeList = await db
      .select()
      .from(anime)
      .where(inArray(anime.id, animeIds));

    return await Promise.all(
      animeList.map(async (animeItem) => {
        const animeGenres = await db
          .select({ genre: genres })
          .from(animeToGenres)
          .innerJoin(genres, eq(animeToGenres.genreId, genres.id))
          .where(eq(animeToGenres.animeId, animeItem.id));

        return {
          ...animeItem,
          genres: animeGenres.map((g) => g.genre),
        };
      })
    );
  }

  async checkFavorite(userId: string, animeId: number): Promise<boolean> {
    const [favorite] = await db
      .select()
      .from(favorites)
      .where(
        and(
          eq(favorites.userId, userId),
          eq(favorites.animeId, animeId)
        )
      )
      .limit(1);
    return !!favorite;
  }
}

export const storage = new DatabaseStorage();
