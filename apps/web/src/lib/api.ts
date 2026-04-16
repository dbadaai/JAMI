export interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

/**
 * Wrapper around standard fetch to automatically inject
 * JAMI tenant development boundaries using the dev session cookie.
 * 
 * TODO: Replace this entirely with Auth0 / Provider JWT token injection for Production.
 */
export async function jamiFetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/$/, '');
  
  // Format query parameters
  const urlParams = new URLSearchParams();
  if (options.params) {
    Object.entries(options.params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        urlParams.append(key, String(value));
      }
    });
  }
  const queryString = urlParams.toString() ? `?${urlParams.toString()}` : '';

  // Smart-join endpoint ensuring we always have /api/v1/ prefix exactly once
  // Path Cleaning: Defensively ensure we don't double-prefix with api/v1 or have leading slashes
  const cleanEndpoint = endpoint
    .replace(/^(\/)?api\/v1\//, '') // Remove leading api/v1/ or /api/v1/
    .replace(/^\//, '');            // Remove any remaining leading slash

  const url = `${baseUrl}/api/v1/${cleanEndpoint}${queryString}`;

  let cookieString = '';

  // Extract from Next.js server context if we are running in an RSC
  if (typeof window === 'undefined') {
    try {
      const { cookies } = await import('next/headers');
      const cookieStore = await cookies();
      const devCookie = cookieStore.get('jami-dev-context');
      if (devCookie) {
        cookieString = `jami-dev-context=${devCookie.value}`;
      }
    } catch (err) {
      // Ignore if out of context
    }
  } else {
    // Client side, standard document parsing
    cookieString = document.cookie;
  }

  const config: RequestInit = {
    ...options,
    credentials: 'include', // Ensure cookies are sent automatically by the browser (if permitted)
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  // If we have context (from cookie), explicitly send it in headers to bypass cross-port cookie restrictions
  // JAMI controllers trust x-tenant-id and x-person-id headers in development mode.
  if (cookieString) {
    try {
        const match = cookieString.match(new RegExp('(^| )jami-dev-context=([^;]+)'));
        if (match) {
            const context = JSON.parse(decodeURIComponent(match[2]));
            if (context.tenantId) {
                (config.headers as Record<string, string>)['x-tenant-id'] = context.tenantId;
            }
            if (context.personId) {
                (config.headers as Record<string, string>)['x-person-id'] = context.personId;
            }
            if (context.companyId) {
                (config.headers as Record<string, string>)['x-company-id'] = context.companyId;
            }
        }
    } catch (e) {
        // failed to parse cookie, fallback to default fetch
    }
  }

  // If we have a cookie string (e.g. from RSC server-side), we still want to pass it
  if (typeof window === 'undefined' && cookieString) {
    (config.headers as Record<string, string>)['Cookie'] = cookieString;
  }

  // Assuming RSC or Client fetches where we want cache flexibility
  if (!config.cache && !config.next) {
    // Default to a small revalidation window to keep dashboard snappy but not totally real-time
    config.next = { revalidate: 10 };
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `API Error: ${response.status} ${response.statusText}`);
  }

  // APIs typically return a JSON object, but could return 204 No Content
  if (response.status === 204) {
    return {} as T;
  }
  
  return response.json();
}
