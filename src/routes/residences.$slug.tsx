import { createFileRoute, notFound } from "@tanstack/react-router";

import { ResidenceDetailPage } from "@/components/site/residence-detail-page";
import { getResidence } from "@/lib/residences";

/* File-based route: src/routes/residences.$slug.tsx  ->  /residences/2-bhk, /residences/penthouse, ... */
export const Route = createFileRoute("/residences/$slug")({
  loader: ({ params }) => {
    const residence = getResidence(params.slug);
    if (!residence) throw notFound();
    return residence;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.name} at TARC Maceo, Sector 91 Gurugram` },
      { name: "description", content: loaderData?.desc },
    ],
  }),
  component: ResidenceRoute,
});

function ResidenceRoute() {
  const { slug } = Route.useParams();
  return <ResidenceDetailPage slug={slug} />;
}