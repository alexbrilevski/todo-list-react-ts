import { createAction } from '@reduxjs/toolkit';

// Dispatched on logout: every slice that holds user data resets itself
export const clearDataAC = createAction('common/clearData');
