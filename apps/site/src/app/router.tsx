import { createBrowserRouter, useParams } from "react-router";
import { catalog } from "@cs/fields";
import { FieldPage } from "../site/field/field-page";
import { HomePage } from "../site/home/home-page";
import { NotFoundPage } from "../site/not-found/not-found-page";
import { TopicPage } from "../site/topic/topic-page";
import { RootLayout } from "./root-layout";

/**
 * Routes are generic: any field in the registry gets /:field and /:field/:topic
 * automatically. Adding content never means touching this file.
 */
export const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      children: [
        { index: true, element: <HomePage catalog={catalog} /> },
        {
          // Rarely visited reference page: loaded on demand.
          path: "design-system",
          lazy: async () => {
            const { DesignSystemPage } = await import("../site/design-system/design-system-page");
            return { element: <DesignSystemPage fields={catalog.fields} /> };
          },
        },
        { path: ":field", element: <FieldRoute /> },
        { path: ":field/:topic", element: <TopicRoute /> },
        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ],
  // The site may live under a sub-path (GitHub Pages serves it at /<repo>/). Vite's `base` sets BASE_URL.
  { basename: import.meta.env.BASE_URL.replace(/\/+$/, "") || "/" },
);

function FieldRoute() {
  const params = useParams();
  const field = catalog.getField(params.field ?? "");
  return field ? <FieldPage key={field.slug} catalog={catalog} field={field} /> : <NotFoundPage />;
}

function TopicRoute() {
  const params = useParams();
  const field = catalog.getField(params.field ?? "");
  const topic = field && catalog.getTopic(field.slug, params.topic ?? "");
  return field && topic ? (
    <TopicPage key={`${field.slug}/${topic.slug}`} catalog={catalog} field={field} topic={topic} />
  ) : (
    <NotFoundPage />
  );
}
