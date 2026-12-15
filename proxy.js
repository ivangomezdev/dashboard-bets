const blankPage = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title></title></head><body></body></html>';

export function proxy() {
  return new Response(blankPage, {
    status: 503,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/html; charset=utf-8'
    }
  });
}
