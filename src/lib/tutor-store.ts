import { useSyncExternalStore } from 'react';

/** The task a student opened the AI tutor from; "answer" is their own answer in readable form. */
export type TutorTask = { id: string; subject: string; topic: string; question: string; answer: string; checked: boolean };
type State = { open: boolean; task: TutorTask | null };

// lives outside React so any task on any page can open the single panel mounted in __root
let state: State = { open: false, task: null };
const closed: State = state;
const listeners = new Set<() => void>();
const set = (next: State) => { state = next; listeners.forEach((fn) => fn()); };

export const openTutor = (task?: TutorTask) => set({ open: true, task: task ?? state.task });
export const closeTutor = () => set({ ...state, open: false });
export const detachTutorTask = () => set({ ...state, task: null });
export const useTutor = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; }, () => state, () => closed);
