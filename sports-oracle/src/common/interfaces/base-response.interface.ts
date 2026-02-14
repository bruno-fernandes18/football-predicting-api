/**
 * @file base-response.interface.ts
 * @description Standardized API response envelope.
 */

export interface BaseResponse<T> {
  success : boolean;
  data    : T;
  metadata?: {
    timestamp  : string;
    pagination?: {
      page      : number;
      limit     : number;
      total     : number;
      totalPages: number;
    };
  };
}