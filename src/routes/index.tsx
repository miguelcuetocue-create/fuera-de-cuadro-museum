import { createFileRoute } from "@tanstack/react-router";
import { Museum } from "@/museum/museum";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Fuera de cuadro — Museo cinematográfico" },
    { name: "description", content: "Recorre un museo cinematográfico virtual sobre cuerpos, género, relaciones de poder y resistencias de las mujeres." },
    { property: "og:title", content: "Fuera de cuadro — Las historias que el cine nos obliga a mirar" },
    { property: "og:description", content: "Nueve salas y diez películas en una exposición feminista, interseccional y territorial." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Museum,
});
