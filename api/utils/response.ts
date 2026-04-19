export function EmptyResponse(init?: ResponseInit) {
  return new Response(null, init);
}

export function RedirectResponse(to = "/", init?: ResponseInit) {
  const headers = init?.headers instanceof Headers
    ? init.headers
    : new Headers();

  headers.set("Location", to);

  return EmptyResponse({
    status: 303,
    ...init,
    headers,
  });
}
