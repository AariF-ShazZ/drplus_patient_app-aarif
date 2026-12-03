import { createAction } from '@reduxjs/toolkit';

/**
 * Dispatched when a patient logs out or refresh fails so every Redux slice resets cleanly.
 * Mirrors `doctorplus-aarif/src/app/store/session.ts`.
 */
export const sessionEnded = createAction('session/ended');
