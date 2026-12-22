export type FieldError = {
  field: string,
  error: string,
};

// Requests without response data (e.g. deletes) return an empty `data` object
export type ResponseData<D = Record<string, never>> = {
  data: D,
  resultCode: number,
  messages: Array<string>,
  fieldsErrors: Array<FieldError>,
};
