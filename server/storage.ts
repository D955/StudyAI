import { 
  users, books, chapters, studyMaterials, userBooks,
  type User, type InsertUser, type Book, type Chapter, type StudyMaterial, type UserBook,
  type CreateBookRequest, type CreateChapterRequest
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Books & Chapters
  getBooks(grade?: string, subject?: string): Promise<Book[]>;
  getBook(id: number): Promise<Book | undefined>;
  getChapters(bookId: number): Promise<Chapter[]>;
  getChapter(id: number): Promise<Chapter | undefined>;
  
  // User Books
  getUserBooks(userId: string): Promise<Book[]>;
  addUserBook(userId: string, bookId: number): Promise<UserBook>;
  removeUserBook(userId: string, bookId: number): Promise<void>;
  
  // Study Materials
  createStudyMaterial(material: any): Promise<StudyMaterial>;
  getStudyMaterials(chapterId: number): Promise<StudyMaterial[]>;
  
  // Seeding/Admin
  createBook(book: CreateBookRequest): Promise<Book>;
  createChapter(chapter: CreateChapterRequest): Promise<Chapter>;
}

export class DatabaseStorage implements IStorage {
  async getBooks(grade?: string, subject?: string): Promise<Book[]> {
    let query = db.select().from(books);
    if (grade && subject) {
      return await query.where(and(eq(books.grade, grade), eq(books.subject, subject)));
    } else if (grade) {
      return await query.where(eq(books.grade, grade));
    } else if (subject) {
      return await query.where(eq(books.subject, subject));
    }
    return await query;
  }

  async getBook(id: number): Promise<Book | undefined> {
    const [book] = await db.select().from(books).where(eq(books.id, id));
    return book;
  }

  async getChapters(bookId: number): Promise<Chapter[]> {
    return await db.select().from(chapters).where(eq(chapters.bookId, bookId)).orderBy(chapters.sequence);
  }

  async getChapter(id: number): Promise<Chapter | undefined> {
    const [chapter] = await db.select().from(chapters).where(eq(chapters.id, id));
    return chapter;
  }

  async getUserBooks(userId: string): Promise<Book[]> {
    const result = await db.select({
      book: books
    })
    .from(userBooks)
    .innerJoin(books, eq(userBooks.bookId, books.id))
    .where(eq(userBooks.userId, userId));
    
    return result.map(r => r.book);
  }

  async addUserBook(userId: string, bookId: number): Promise<UserBook> {
    const [existing] = await db.select().from(userBooks)
      .where(and(eq(userBooks.userId, userId), eq(userBooks.bookId, bookId)));
    
    if (existing) return existing;

    const [userBook] = await db.insert(userBooks)
      .values({ userId, bookId })
      .returning();
    return userBook;
  }

  async removeUserBook(userId: string, bookId: number): Promise<void> {
    await db.delete(userBooks)
      .where(and(eq(userBooks.userId, userId), eq(userBooks.bookId, bookId)));
  }

  async createStudyMaterial(material: any): Promise<StudyMaterial> {
    const [newMaterial] = await db.insert(studyMaterials)
      .values(material)
      .returning();
    return newMaterial;
  }

  async getStudyMaterials(chapterId: number): Promise<StudyMaterial[]> {
    return await db.select().from(studyMaterials)
      .where(eq(studyMaterials.chapterId, chapterId))
      .orderBy(studyMaterials.createdAt);
  }

  async createBook(book: CreateBookRequest): Promise<Book> {
    const [newBook] = await db.insert(books).values(book).returning();
    return newBook;
  }

  async createChapter(chapter: CreateChapterRequest): Promise<Chapter> {
    const [newChapter] = await db.insert(chapters).values(chapter).returning();
    return newChapter;
  }
}

export const storage = new DatabaseStorage();
