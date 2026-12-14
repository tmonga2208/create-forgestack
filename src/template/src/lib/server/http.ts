import "server-only";

import { NextResponse } from "next/server";

export type ApiResult<T> = { success: true; data: T } | { success: false; error: string };

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiResult<T>>({ success: true, data }, { status });
}

export function fail(status: number, error: string) {
  return NextResponse.json<ApiResult<never>>({ success: false, error }, { status });
}
