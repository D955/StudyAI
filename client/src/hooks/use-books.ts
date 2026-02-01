import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateBookRequest } from "@shared/routes";

// List all books available in the system
export function useBooks(filters?: { grade?: string; subject?: string }) {
  // Construct query key based on filters to ensure caching works correctly
  const queryKey = [api.books.list.path, filters?.grade, filters?.subject];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const url = new URL(window.location.origin + api.books.list.path);
      if (filters?.grade) url.searchParams.append("grade", filters.grade);
      if (filters?.subject) url.searchParams.append("subject", filters.subject);

      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch books");
      return api.books.list.responses[200].parse(await res.json());
    },
  });
}

// Get a single book by ID
export function useBook(id: number) {
  return useQuery({
    queryKey: [api.books.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.books.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) throw new Error("Book not found");
      if (!res.ok) throw new Error("Failed to fetch book");
      return api.books.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

// Get chapters for a specific book
export function useChapters(bookId: number) {
  return useQuery({
    queryKey: [api.books.getChapters.path, bookId],
    queryFn: async () => {
      const url = buildUrl(api.books.getChapters.path, { id: bookId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch chapters");
      return api.books.getChapters.responses[200].parse(await res.json());
    },
    enabled: !!bookId,
  });
}
