export type ResponseData<D = {}> = {
  data: D,
  resultCode: number,
  messages: Array<string>,
  fieldsErrors: Array<string>,
};
