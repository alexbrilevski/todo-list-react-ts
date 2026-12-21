import type { FieldError, ResponseData } from '@/common/api/types';

const DEFAULT_ERROR_MESSAGE = 'Some error occurred';

export type ThunkError = {
  message: string,
  fieldsErrors?: Array<FieldError>,
};

export const responseError = <T>(data: ResponseData<T>): ThunkError => ({
  message: data.messages[0] ?? DEFAULT_ERROR_MESSAGE,
  fieldsErrors: data.fieldsErrors,
});

export const requestError = (error: unknown): ThunkError => ({
  message: error instanceof Error ? error.message : DEFAULT_ERROR_MESSAGE,
});

export const getThunkErrorMessage = (payload: unknown, fallback?: string) => {
  const message = (payload as ThunkError | undefined)?.message;

  return message ?? fallback ?? DEFAULT_ERROR_MESSAGE;
};
