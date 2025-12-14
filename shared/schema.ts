import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  real,
  primaryKey,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Genres table
export const genres = pgTable("genres", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
});

// Anime table
export const anime = pgTable("anime", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  anilistId: integer("anilist_id").unique(),
  titleRu: varchar("title_ru", { length: 500 }),
  titleEn: varchar("title_en", { length: 500 }),
  titleJp: varchar("title_jp", { length: 500 }),
  description: text("description"),
  coverImage: text("cover_image"),
  bannerImage: text("banner_image"),
  year: integer("year"),
  status: varchar("status", { length: 50 }), // RELEASING, FINISHED, NOT_YET_RELEASED
  rating: real("rating"),
  episodesCount: integer("episodes_count"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Anime to Genres many-to-many
export const animeToGenres = pgTable("anime_to_genres", {
  animeId: integer("anime_id").notNull().references(() => anime.id, { onDelete: 'cascade' }),
  genreId: integer("genre_id").notNull().references(() => genres.id, { onDelete: 'cascade' }),
}, (table) => ({
  pk: primaryKey({ columns: [table.animeId, table.genreId] }),
}));

// Seasons table
export const seasons = pgTable("seasons", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  animeId: integer("anime_id").notNull().references(() => anime.id, { onDelete: 'cascade' }),
  number: integer("number").notNull(),
  title: varchar("title", { length: 300 }),
  episodesCount: integer("episodes_count"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Episodes table
export const episodes = pgTable("episodes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  seasonId: integer("season_id").notNull().references(() => seasons.id, { onDelete: 'cascade' }),
  animeId: integer("anime_id").notNull().references(() => anime.id, { onDelete: 'cascade' }),
  number: integer("number").notNull(),
  title: varchar("title", { length: 300 }),
  description: text("description"),
  thumbnail: text("thumbnail"),
  videoUrl: text("video_url"),
  videoType: varchar("video_type", { length: 20 }), // mp4, hls
  duration: integer("duration"), // in seconds
  createdAt: timestamp("created_at").defaultNow(),
});

// Watch history table
export const watchHistory = pgTable("watch_history", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  episodeId: integer("episode_id").notNull().references(() => episodes.id, { onDelete: 'cascade' }),
  animeId: integer("anime_id").notNull().references(() => anime.id, { onDelete: 'cascade' }),
  progress: integer("progress").default(0), // in seconds
  completed: boolean("completed").default(false),
  watchedAt: timestamp("watched_at").defaultNow(),
});

// Favorites table
export const favorites = pgTable("favorites", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  animeId: integer("anime_id").notNull().references(() => anime.id, { onDelete: 'cascade' }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userAnimeIdx: index("favorites_user_anime_idx").on(table.userId, table.animeId),
}));

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  watchHistory: many(watchHistory),
  favorites: many(favorites),
}));

export const animeRelations = relations(anime, ({ many }) => ({
  seasons: many(seasons),
  episodes: many(episodes),
  genres: many(animeToGenres),
  watchHistory: many(watchHistory),
  favorites: many(favorites),
}));

export const genresRelations = relations(genres, ({ many }) => ({
  anime: many(animeToGenres),
}));

export const animeToGenresRelations = relations(animeToGenres, ({ one }) => ({
  anime: one(anime, {
    fields: [animeToGenres.animeId],
    references: [anime.id],
  }),
  genre: one(genres, {
    fields: [animeToGenres.genreId],
    references: [genres.id],
  }),
}));

export const seasonsRelations = relations(seasons, ({ one, many }) => ({
  anime: one(anime, {
    fields: [seasons.animeId],
    references: [anime.id],
  }),
  episodes: many(episodes),
}));

export const episodesRelations = relations(episodes, ({ one, many }) => ({
  season: one(seasons, {
    fields: [episodes.seasonId],
    references: [seasons.id],
  }),
  anime: one(anime, {
    fields: [episodes.animeId],
    references: [anime.id],
  }),
  watchHistory: many(watchHistory),
}));

export const watchHistoryRelations = relations(watchHistory, ({ one }) => ({
  user: one(users, {
    fields: [watchHistory.userId],
    references: [users.id],
  }),
  episode: one(episodes, {
    fields: [watchHistory.episodeId],
    references: [episodes.id],
  }),
  anime: one(anime, {
    fields: [watchHistory.animeId],
    references: [anime.id],
  }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
  anime: one(anime, {
    fields: [favorites.animeId],
    references: [anime.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ createdAt: true, updatedAt: true });
export const insertGenreSchema = createInsertSchema(genres).omit({ id: true });
export const insertAnimeSchema = createInsertSchema(anime).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSeasonSchema = createInsertSchema(seasons).omit({ id: true, createdAt: true });
export const insertEpisodeSchema = createInsertSchema(episodes).omit({ id: true, createdAt: true });
export const insertWatchHistorySchema = createInsertSchema(watchHistory).omit({ id: true, watchedAt: true });
export const insertFavoriteSchema = createInsertSchema(favorites).omit({ id: true, createdAt: true });

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertGenre = z.infer<typeof insertGenreSchema>;
export type Genre = typeof genres.$inferSelect;
export type InsertAnime = z.infer<typeof insertAnimeSchema>;
export type Anime = typeof anime.$inferSelect;
export type InsertSeason = z.infer<typeof insertSeasonSchema>;
export type Season = typeof seasons.$inferSelect;
export type InsertEpisode = z.infer<typeof insertEpisodeSchema>;
export type Episode = typeof episodes.$inferSelect;
export type InsertWatchHistory = z.infer<typeof insertWatchHistorySchema>;
export type WatchHistory = typeof watchHistory.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
export type Favorite = typeof favorites.$inferSelect;

// Extended types for API responses
export type AnimeWithGenres = Anime & {
  genres: Genre[];
};

export type AnimeWithDetails = Anime & {
  genres: Genre[];
  seasons: (Season & { episodes: Episode[] })[];
};

export type EpisodeWithAnime = Episode & {
  anime: Anime;
  season: Season;
};

export type WatchHistoryWithDetails = WatchHistory & {
  episode: Episode;
  anime: Anime;
};
