export type FieldErrors = Readonly<Record<string, string>>;

export type QueryParamValue = string | number | boolean | undefined;
export type QueryParams = Readonly<Record<string, QueryParamValue>>;

export interface Page<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly size: number;
  readonly totalItems: number;
  readonly totalPages: number;
}
