import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  url: string,
  options?: {
    method?: string;
    body?: any;
    headers?: Record<string, string>;
  }
): Promise<Response> {
  try {
    const method = options?.method || "GET";
    const headers = options?.headers || {};
    
    if (options?.body && typeof options.body === "object") {
      headers["Content-Type"] = "application/json";
    }
    
    const body = options?.body && typeof options.body === "object" 
      ? JSON.stringify(options.body) 
      : options?.body;
    
    const res = await fetch(url, {
      method,
      headers,
      body,
      credentials: "include",
    });

    await throwIfResNotOk(res);
    return res;
  } catch (error) {
    // Silent error handling for deployment - return error response
    return new Response(JSON.stringify({ error: "Network error" }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    try {
      const res = await fetch(queryKey[0] as string, {
        credentials: "include",
      });

      if (unauthorizedBehavior === "returnNull" && res.status === 401) {
        return null;
      }

      await throwIfResNotOk(res);
      return await res.json();
    } catch (error) {
      // Silent error handling for deployment - return null instead of throwing
      return null;
    }
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "returnNull" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
      // Remove deprecated onError - this causes unhandled rejections
    },
    mutations: {
      retry: false,
      // Remove deprecated onError - this causes unhandled rejections
    },
  },
});
