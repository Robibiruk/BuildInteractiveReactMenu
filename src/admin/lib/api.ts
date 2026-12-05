function getCsrfToken(): string | null {
  const cookies = document.cookie ? document.cookie.split('; ') : [];
  for (const part of cookies) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const name = part.slice(0, eq);
    if (name.toLowerCase().includes('csrf')) {
      return decodeURIComponent(part.slice(eq + 1));
    }
  }
  return null;
}

export async function adminFetch(path: string, init: RequestInit = {}) {
  const method = (init.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = getCsrfToken();
    if (csrf) {
      headers['x-csrf-token'] = csrf;
    }
  }

  return fetch(path, {
    ...init,
    credentials: 'include',
    headers,
  });
}
