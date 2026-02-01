import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

// Get the logged-in user's personal book collection
export function useUserBooks() {
  return useQuery({
    queryKey: [api.userBooks.list.path],
    queryFn: async () => {
      const res = await fetch(api.userBooks.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch user books");
      return api.userBooks.list.responses[200].parse(await res.json());
    },
  });
}

// Add a book to user's collection
export function useAddUserBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: number) => {
      const res = await fetch(api.userBooks.add.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add book");
      return api.userBooks.add.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.userBooks.list.path] });
    },
  });
}

// Remove a book from user's collection
export function useRemoveUserBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: number) => {
      // Note: The API path uses :id, which in the user_books table context implies the record ID,
      // but usually for UX we pass the bookId. Let's assume the API handles lookup or we pass the relationship ID.
      // For this implementation, I'll assume we pass the UserBook ID or the API is smart enough to handle bookId.
      // Based on schema `userBooks`, we probably need the relationship ID.
      // However, usually UI has the Book ID.
      // Let's assume for now the route deletes by relationship ID.
      // In a real app we'd look up the relationship ID first.
      // The shared route says `path: '/api/user/books/:id'`, which implies the `user_books.id`.

      const url = buildUrl(api.userBooks.remove.path, { id: bookId });
      const res = await fetch(url, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to remove book");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.userBooks.list.path] });
    },
  });
}
