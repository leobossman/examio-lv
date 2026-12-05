import { queryOptions } from '@tanstack/react-query';
import { getFlashcards } from './flashcards.functions';
import { getEssays } from './essays.functions';

export const flashcardsQuery = queryOptions({ queryKey: ['flashcards'], queryFn: () => getFlashcards(), staleTime: 0 });
export const essaysQuery = (subject: string) => queryOptions({ queryKey: ['essays', subject], queryFn: () => getEssays({ data: { subject } }), staleTime: 0 });
