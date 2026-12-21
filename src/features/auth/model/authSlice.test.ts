import { setupStore } from '@/app/store';
import { selectIsLoggedIn } from './authSlice';

test('Logged in flag is selected from the root state', () => {
  const store = setupStore({ auth: { isLoggedIn: true } });

  expect(selectIsLoggedIn(store.getState())).toBe(true);
});
