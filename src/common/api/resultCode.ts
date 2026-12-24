// Mirrors the backend: business errors still come back as HTTP 200 with resultCode 1
export const ResultCode = {
  Success: 0,
  Error: 1,
} as const;

export type ResultCode = typeof ResultCode[keyof typeof ResultCode];
