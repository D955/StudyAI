import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
export * from "./models/auth";

// Books Table - specifically for VWO 4-6 textbooks
export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subject: text("subject").notNull(), // e.g., "Wiskunde B", "Maatschappijwetenschap"
  grade: text("grade").notNull(), // "VWO 4", "VWO 5", "VWO 6"
  author: text("author"),
  coverUrl: text("cover_url"),
  description: text("description"),
});

// Chapters/Topics within a book
export const chapters = pgTable("chapters", {
  id: serial("id").primaryKey(),
  bookId: integer("book_id").references(() => books.id).notNull(),
  title: text("title").notNull(),
  sequence: integer("sequence").notNull(),
  content: text("content"), // Context/text for AI to use
});

// Generated Study Materials (AI Output)
export const studyMaterials = pgTable("study_materials", {
  id: serial("id").primaryKey(),
  chapterId: integer("chapter_id").references(() => chapters.id).notNull(),
  type: text("type").notNull(), // 'summary', 'flashcards', 'quiz', 'explanation'
  content: jsonb("content").notNull(), // Structured content (e.g., array of flashcards)
  createdAt: timestamp("created_at").defaultNow(),
});

// User's selected books
export const userBooks = pgTable("user_books", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Matches auth user id
  bookId: integer("book_id").references(() => books.id).notNull(),
});

// Schemas
export const insertBookSchema = createInsertSchema(books).omit({ id: true });
export const insertChapterSchema = createInsertSchema(chapters).omit({ id: true });
export const insertStudyMaterialSchema = createInsertSchema(studyMaterials).omit({ id: true, createdAt: true });
export const insertUserBookSchema = createInsertSchema(userBooks).omit({ id: true });

// Types
export type Book = typeof books.$inferSelect;
export type Chapter = typeof chapters.$inferSelect;
export type StudyMaterial = typeof studyMaterials.$inferSelect;
export type UserBook = typeof userBooks.$inferSelect;

// API Types
export type CreateBookRequest = z.infer<typeof insertBookSchema>;
export type CreateChapterRequest = z.infer<typeof insertChapterSchema>;
export type GenerateContentRequest = {
  chapterId: number;
  type: 'summary' | 'flashcards' | 'quiz' | 'explanation';
};
