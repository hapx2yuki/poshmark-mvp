"use client";

import { useCallback, useEffect, useState } from "react";

import type { ApiErrorResponse } from "@/lib/types";

interface RemoteState<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  isRefreshing: boolean;
}

export async function requestJson<T>(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorResponse | null;
    throw new Error(body?.error.message ?? "通信に失敗しました");
  }

  return (await response.json()) as T;
}

export function useApiResource<T>(url: string) {
  const [state, setState] = useState<RemoteState<T>>({
    data: null,
    error: null,
    isLoading: true,
    isRefreshing: false,
  });

  const fetchResource = useCallback(async (signal?: AbortSignal) => {
    setState((current) => ({
      ...current,
      error: null,
      isLoading: current.data === null,
      isRefreshing: current.data !== null,
    }));

    try {
      const nextData = await requestJson<T>(url, { signal });

      if (signal?.aborted) {
        return;
      }

      setState({
        data: nextData,
        error: null,
        isLoading: false,
        isRefreshing: false,
      });
    } catch (error) {
      if (signal?.aborted) {
        return;
      }

      setState((current) => ({
        ...current,
        error:
          error instanceof Error ? error.message : "データを取得できませんでした",
        isLoading: false,
        isRefreshing: false,
      }));
    }
  }, [url]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchResource(controller.signal);
    return () => controller.abort();
  }, [fetchResource]);

  async function reload() {
    await fetchResource();
  }

  return {
    ...state,
    reload,
  };
}
