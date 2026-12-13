import { createRoute } from '@tanstack/react-router';

import { mainLayoutRoute } from 'routes/root';

import Notes from './Notes';
import { TNoteDetailSearch } from './Notes.types';
import NoteDetail from './views/NoteDetail';

export const notesRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: '/notes',
  component: Notes,
});

export const noteDetailRoute = createRoute({
  getParentRoute: () => mainLayoutRoute,
  path: '/notes/$noteId',
  component: NoteDetail,
  validateSearch: (search: Record<string, unknown>) => search as TNoteDetailSearch,
});

export default [notesRoute, noteDetailRoute];
