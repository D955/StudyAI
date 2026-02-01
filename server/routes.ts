import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { z } from "zod";
import OpenAI from "openai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Initialize OpenAI (only if key is present)
  let openai: OpenAI | null = null;
  if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  // === BOOKS & CHAPTERS ===
  app.get(api.books.list.path, async (req, res) => {
    const { grade, subject } = req.query as { grade?: string; subject?: string };
    const books = await storage.getBooks(grade, subject);
    res.json(books);
  });

  app.get(api.books.get.path, async (req, res) => {
    const book = await storage.getBook(Number(req.params.id));
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json(book);
  });

  app.get(api.books.getChapters.path, async (req, res) => {
    const chapters = await storage.getChapters(Number(req.params.id));
    res.json(chapters);
  });

  // === USER BOOKS ===
  app.get(api.userBooks.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const userId = (req.user as any).claims.sub;
    const books = await storage.getUserBooks(userId);
    res.json(books);
  });

  app.post(api.userBooks.add.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    try {
      const { bookId } = api.userBooks.add.input.parse(req.body);
      const userId = (req.user as any).claims.sub;
      const userBook = await storage.addUserBook(userId, bookId);
      res.status(201).json(userBook);
    } catch (e) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.delete(api.userBooks.remove.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    const userId = (req.user as any).claims.sub;
    await storage.removeUserBook(userId, Number(req.params.id));
    res.status(204).send();
  });

  // === STUDY MATERIALS & AI GENERATION ===
  app.get(api.study.getMaterial.path, async (req, res) => {
    const materials = await storage.getStudyMaterials(Number(req.params.id));
    res.json(materials);
  });

  app.post(api.study.generate.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    if (!openai) return res.status(503).json({ message: "OpenAI API key missing" });

    try {
      const { chapterId, type } = api.study.generate.input.parse(req.body);
      const chapter = await storage.getChapter(chapterId);
      if (!chapter) return res.status(404).json({ message: "Chapter not found" });

      const promptContext = chapter.content 
        ? `Content: ${chapter.content}` 
        : `Topic: ${chapter.title} (from book chapter)`;

      let systemPrompt = "You are a helpful tutor for Dutch VWO students.";
      let userPrompt = "";

      if (type === 'summary') {
        userPrompt = `Create a concise summary in Dutch for the following study material. \n\n${promptContext}`;
      } else if (type === 'flashcards') {
        systemPrompt += " Output strictly valid JSON format: { \"cards\": [{ \"front\": \"string\", \"back\": \"string\" }] }";
        userPrompt = `Create 5-10 flashcards in Dutch for this material. \n\n${promptContext}`;
      } else if (type === 'quiz') {
        systemPrompt += " Output strictly valid JSON format: { \"questions\": [{ \"question\": \"string\", \"options\": [\"string\"], \"answer\": \"string\" }] }";
        userPrompt = `Create 5 multiple choice questions in Dutch for this material. \n\n${promptContext}`;
      } else if (type === 'explanation') {
        userPrompt = `Explain the core concepts of this material in simple terms in Dutch. \n\n${promptContext}`;
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Using 4o as per blueprint recommendation for general tasks if gpt-5 not available or for better JSON
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        response_format: (type === 'flashcards' || type === 'quiz') ? { type: "json_object" } : { type: "text" },
      });

      const contentRaw = response.choices[0].message.content || "";
      let contentParsed;

      if (type === 'flashcards' || type === 'quiz') {
        contentParsed = JSON.parse(contentRaw);
      } else {
        contentParsed = { text: contentRaw };
      }

      const material = await storage.createStudyMaterial({
        chapterId,
        type,
        content: contentParsed,
      });

      res.status(201).json(material);

    } catch (e: any) {
      console.error("AI Generation error:", e);
      res.status(500).json({ message: "Failed to generate content: " + e.message });
    }
  });

  // Seed Data function
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const books = await storage.getBooks();
  if (books.length > 0) return;

  console.log("Seeding database...");

  const seedData = [
    {
      title: "Getal & Ruimte Flexboek VWO",
      subject: "Wiskunde B",
      grade: "VWO 5",
      author: "Noordhoff",
      chapters: [
        { title: "Hoofdstuk 1: Functies en grafieken", sequence: 1, content: "Domein, bereik, stijgen en dalen, asymptoten." },
        { title: "Hoofdstuk 2: De afgeleide functie", sequence: 2, content: "Differentiaalquotiënt, hellinggrafiek, regels voor differentiëren." },
        { title: "Hoofdstuk 3: Goniometrie", sequence: 3, content: "Radialen, eenheidscirkel, goniometrische formules." },
      ]
    },
    {
      title: "Seneca Maatschappijwetenschap VWO",
      subject: "Maatschappijwetenschap",
      grade: "VWO 4",
      author: "Seneca",
      chapters: [
        { title: "Hoofdstuk 1: Wat is maatschappijwetenschap?", sequence: 1, content: "Introductie tot sociale en politieke vraagstukken." },
        { title: "Hoofdstuk 2: Rechtsstaat", sequence: 2, content: "Grondwet, rechtsbescherming, criminaliteit en strafrecht." },
      ]
    },
    {
      title: "Bedrijfseconomie in Balans VWO",
      subject: "Bedrijfseconomie",
      grade: "VWO 6",
      author: "Van Vlimmeren",
      chapters: [
        { title: "Hoofdstuk 1: Het resultaat", sequence: 1, content: "Winst- en verliesrekening, toerekenen van kosten." },
        { title: "Hoofdstuk 2: Investeren", sequence: 2, content: "Netto contante waarde, terugverdientijd, investeringsselectie." },
      ]
    },
    {
      title: "Economie in Balans VWO",
      subject: "Economie",
      grade: "VWO 5",
      author: "Van Vlimmeren",
      chapters: [
        { title: "Hoofdstuk 1: Markten", sequence: 1, content: "Vraag en aanbod, marktstructuren, overheidsingrijpen." },
        { title: "Hoofdstuk 2: Ruilen over de tijd", sequence: 2, content: "Intertemporele ruil, rente, inflatie, pensioenen." },
      ]
    }
  ];

  for (const b of seedData) {
    const newBook = await storage.createBook({
      title: b.title,
      subject: b.subject,
      grade: b.grade,
      author: b.author,
      description: "Standard VWO textbook.",
    });

    for (const c of b.chapters) {
      await storage.createChapter({
        bookId: newBook.id,
        title: c.title,
        sequence: c.sequence,
        content: c.content
      });
    }
  }
  console.log("Database seeded!");
}
