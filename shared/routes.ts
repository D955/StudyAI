import { z } from 'zod';
import { insertBookSchema, insertChapterSchema, insertUserBookSchema, books, chapters, studyMaterials, userBooks } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  books: {
    list: {
      method: 'GET' as const,
      path: '/api/books',
      input: z.object({
        grade: z.string().optional(),
        subject: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof books.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/books/:id',
      responses: {
        200: z.custom<typeof books.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    getChapters: {
      method: 'GET' as const,
      path: '/api/books/:id/chapters',
      responses: {
        200: z.array(z.custom<typeof chapters.$inferSelect>()),
        404: errorSchemas.notFound,
      },
    }
  },
  userBooks: {
    list: {
      method: 'GET' as const,
      path: '/api/user/books',
      responses: {
        200: z.array(z.custom<typeof books.$inferSelect>()),
      },
    },
    add: {
      method: 'POST' as const,
      path: '/api/user/books',
      input: z.object({ bookId: z.number() }),
      responses: {
        201: z.custom<typeof userBooks.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    remove: {
      method: 'DELETE' as const,
      path: '/api/user/books/:id',
      responses: {
        204: z.void(),
      },
    }
  },
  study: {
    generate: {
      method: 'POST' as const,
      path: '/api/study/generate',
      input: z.object({
        chapterId: z.number(),
        type: z.enum(['summary', 'flashcards', 'quiz', 'explanation']),
      }),
      responses: {
        201: z.custom<typeof studyMaterials.$inferSelect>(),
        500: errorSchemas.internal,
      },
    },
    getMaterial: {
      method: 'GET' as const,
      path: '/api/chapters/:id/materials',
      responses: {
        200: z.array(z.custom<typeof studyMaterials.$inferSelect>()),
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
