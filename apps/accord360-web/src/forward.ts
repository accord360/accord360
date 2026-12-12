declare const process: { env: { API_ORIGIN?: string } };

export async function forward(request: Request, path: "contact" | "interest") {
  if (request.headers.get("content-type") !== "application/json")
    return new Response(null, { status: 415 });
  try {
    const upstream = await fetch(
      (process.env.API_ORIGIN ?? "http://127.0.0.1:3001") + "/v1/" + path,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: await request.text(),
        signal: AbortSignal.timeout(8000),
      },
    );
    return new Response(null, { status: upstream.status });
  } catch {
    return new Response(null, { status: 503 });
  }
}
