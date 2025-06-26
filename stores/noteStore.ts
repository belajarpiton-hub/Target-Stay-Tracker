import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Note, getNotes, saveNotes } from '@/utils/storage';

interface NoteState {
  notes: Note[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchNotes: () => Promise<void>;
  addNote: (title: string, content: string) => Promise<void>;
  updateNote: (id: string, title: string, content: string) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  clearNotes: () => Promise<void>;
}

export const useNoteStore = create<NoteState>()(
  (set, get) => ({
    notes: [],
    isLoading: false,
    error: null,
    
    fetchNotes: async () => {
      set({ isLoading: true, error: null });
      try {
        const notes = await getNotes();
        set({ notes, isLoading: false });
      } catch (error) {
        set({ error: 'Failed to fetch notes', isLoading: false });
      }
    },
    
    addNote: async (title: string, content: string) => {
      set({ isLoading: true, error: null });
      try {
        const newNote: Note = {
          id: Date.now().toString(),
          title,
          content,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        const updatedNotes = [...get().notes, newNote];
        await saveNotes(updatedNotes);
        set({ notes: updatedNotes, isLoading: false });
      } catch (error) {
        set({ error: 'Failed to add note', isLoading: false });
      }
    },
    
    updateNote: async (id: string, title: string, content: string) => {
      set({ isLoading: true, error: null });
      try {
        const updatedNotes = get().notes.map(note => 
          note.id === id 
            ? { ...note, title, content, updatedAt: Date.now() } 
            : note
        );
        
        await saveNotes(updatedNotes);
        set({ notes: updatedNotes, isLoading: false });
      } catch (error) {
        set({ error: 'Failed to update note', isLoading: false });
      }
    },
    
    deleteNote: async (id: string) => {
      set({ isLoading: true, error: null });
      try {
        const updatedNotes = get().notes.filter(note => note.id !== id);
        await saveNotes(updatedNotes);
        set({ notes: updatedNotes, isLoading: false });
      } catch (error) {
        set({ error: 'Failed to delete note', isLoading: false });
      }
    },
    
    clearNotes: async () => {
      set({ isLoading: true, error: null });
      try {
        await saveNotes([]);
        set({ notes: [], isLoading: false });
      } catch (error) {
        set({ error: 'Failed to clear notes', isLoading: false });
      }
    },
  })
);