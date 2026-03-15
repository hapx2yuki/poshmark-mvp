import { NextResponse, type NextRequest } from "next/server";
import { type ZodTypeAny } from "zod";

import type {
  ApiListResponse,
  ApiSingleResponse,
  SortOrder,
} from "@/lib/types";

function normalizeValue(value: unknown) {
  if (typeof value === "string") {
    return value.toLowerCase();
  }

  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }

  return String(value ?? "").toLowerCase();
}

export function ok<T>(data: T) {
  return NextResponse.json({ data } satisfies ApiSingleResponse<T>);
}

export function created<T>(data: T) {
  return NextResponse.json({ data } satisfies ApiSingleResponse<T>, {
    status: 201,
  });
}

export function list<T>(
  items: T[],
  page: number,
  perPage: number
): NextResponse<ApiListResponse<T>> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const offset = (page - 1) * perPage;

  return NextResponse.json({
    data: items.slice(offset, offset + perPage),
    meta: {
      total,
      page,
      per_page: perPage,
      total_pages: totalPages,
    },
  });
}

export function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json(
    {
      error: {
        code,
        message,
      },
    },
    { status }
  );
}

export async function parseJsonBody<TSchema extends ZodTypeAny>(
  request: NextRequest,
  schema: TSchema
) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return {
      error: errorResponse(
        400,
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "入力内容を確認してください"
      ),
      data: null,
    };
  }

  return {
    error: null,
    data: parsed.data,
  };
}

export function getPaging(searchParams: URLSearchParams) {
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const perPage = Math.min(
    100,
    Math.max(1, Number(searchParams.get("per_page") ?? "10"))
  );

  return { page, perPage };
}

export function applyListQuery<T extends object>(
  items: T[],
  {
    searchParams,
    searchFields,
    defaultSortBy,
    defaultOrder = "desc",
    transform,
  }: {
    searchParams: URLSearchParams;
    searchFields: Array<keyof T>;
    defaultSortBy: keyof T;
    defaultOrder?: SortOrder;
    transform?: (item: T, searchParams: URLSearchParams) => boolean;
  }
) {
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const sortBy = (searchParams.get("sort_by") as keyof T | null) ?? defaultSortBy;
  const order = (searchParams.get("order") as SortOrder | null) ?? defaultOrder;

  const filtered = items.filter((item) => {
    const matchesQuery =
      query.length === 0 ||
      searchFields.some((field) =>
        String((item[field] as string | number | boolean | null | undefined) ?? "")
          .toLowerCase()
          .includes(query)
      );

    if (!matchesQuery) {
      return false;
    }

    return transform ? transform(item, searchParams) : true;
  });

  return filtered.sort((left, right) => {
    const leftValue = normalizeValue(
      left[sortBy] as string | number | boolean | null | undefined
    );
    const rightValue = normalizeValue(
      right[sortBy] as string | number | boolean | null | undefined
    );

    if (leftValue < rightValue) {
      return order === "asc" ? -1 : 1;
    }

    if (leftValue > rightValue) {
      return order === "asc" ? 1 : -1;
    }

    return 0;
  });
}

export function getSegments(
  params: Awaited<Promise<{ segments?: string[] }>> | { segments?: string[] }
) {
  return params.segments ?? [];
}
