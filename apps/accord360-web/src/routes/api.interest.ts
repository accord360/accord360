import { createFileRoute } from "@tanstack/react-router";
import { forward } from "../forward";
export const Route = createFileRoute("/api/interest")({
  server: { handlers: { POST: ({ request }) => forward(request, "interest") } },
});
