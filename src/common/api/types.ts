export type FieldError = {
  field: string,
  error: string,
};

export type ResponseData<D = {}> = {
  data: D,
  resultCode: number,
  messages: Array<string>,
  fieldsErrors: Array<FieldError>,
};
