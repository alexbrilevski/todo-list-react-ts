import type { ResultCode } from './resultCode';

export type FieldError = {
  field: string,
  error: string,
};

// Requests without response data (e.g. deletes) return an empty `data` object
export type ResponseData<D = Record<string, never>> = {
  data: D,
  resultCode: ResultCode,
  messages: Array<string>,
  fieldsErrors: Array<FieldError>,
};
