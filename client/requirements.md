## Packages
framer-motion | Smooth animations for flashcards, page transitions, and UI elements
date-fns | Formatting dates for study sessions
clsx | Utility for conditional classes (standard, but ensuring it's used)
tailwind-merge | Utility for merging tailwind classes (standard)

## Notes
- Using Replit Auth for user management.
- API endpoints strictly follow shared/routes.ts.
- Study material content is stored as JSONB, frontend needs to parse based on 'type' (flashcards vs summary).
- Flashcards expect an array of { front: string, back: string }.
- Quiz expects an array of { question: string, options: string[], correctIndex: number }.
- AI generation can take time, implementing loading states is critical.
