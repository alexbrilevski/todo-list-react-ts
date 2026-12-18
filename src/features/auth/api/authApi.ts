import { baseInstance } from '../../../common/api/instance';
import type { ResponseData } from '../../../common/api/types';

export type LoginParams = {
  email: string,
  password: string,
  rememberMe?: boolean,
  captcha?: string,
};

export const authAPI = {
  me() {
    return baseInstance
      .get<ResponseData<{id: number, email: string, login: string}>>('auth/me');
  },
  login(payload: LoginParams) {
    return baseInstance
      .post<ResponseData<{userId?: number}>>('auth/login', payload);
  },
  logout() {
    return baseInstance
      .delete<ResponseData>('auth/login');
  }
};
