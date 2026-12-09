import { createFileRoute } from '@tanstack/react-router';
import { Admin } from '@/museum/admin';
export const Route = createFileRoute('/admin')({
  ssr: false,
  head: () => ({ meta: [
    { title: 'Estudio editorial — Fuera de cuadro' },
    { name: 'description', content: 'Acceso protegido al estudio de edición del museo cinematográfico Fuera de cuadro.' },
    { property: 'og:title', content: 'Estudio editorial — Fuera de cuadro' },
    { property: 'og:description', content: 'Administración de salas, películas y archivo de la exposición.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: Admin,
});