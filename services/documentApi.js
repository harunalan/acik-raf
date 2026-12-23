/** Client-side API Calls for Documents */

export async function fetchDocuments() {
  const res = await fetch('/api/documents', {
    cache: 'no-store',
    headers: { 'Accept': 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Belgeler yüklenemedi: ${res.status}`);
  }
  const contentType = res.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    throw new Error('Yanıt JSON formatında değil');
  }
  const json = await res.json();
  return Array.isArray(json) ? json : (Array.isArray(json?.data) ? json.data : []);
}

