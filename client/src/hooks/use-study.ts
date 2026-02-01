import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type GenerateContentRequest } from "@shared/routes";

// Get existing study materials for a chapter
export function useStudyMaterials(chapterId: number) {
  return useQuery({
    queryKey: [api.study.getMaterial.path, chapterId],
    queryFn: async () => {
      const url = buildUrl(api.study.getMaterial.path, { id: chapterId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch study materials");
      return api.study.getMaterial.responses[200].parse(await res.json());
    },
    enabled: !!chapterId,
  });
}

// Generate new study material using AI
export function useGenerateMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: GenerateContentRequest) => {
      const res = await fetch(api.study.generate.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to generate material");
      }
      return api.study.generate.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      // Invalidate the materials list for this chapter so the new item shows up
      const url = buildUrl(api.study.getMaterial.path, { id: variables.chapterId });
      queryClient.invalidateQueries({ queryKey: [api.study.getMaterial.path, variables.chapterId] });
    },
  });
}
