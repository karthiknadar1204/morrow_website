import type { Metadata } from "next";
import { guides } from "./guides";
import { product, features, questions, siteOrigin } from "./product";

export const pages = {
  "": {
    title: product.title,
    description: product.description,
    sections: [
      {
        heading: product.headline,
        body: "Try the interactive preview with sample meetings, browse the calendar and explore saved links.",
      },
      ...features.map(({ title, text }) => ({ heading: title, body: text })),
      {
        heading: "Reminders on your terms",
        body: "Choose when you get a nudge. Hide meeting titles while sharing your screen.",
      },
      {
        heading: "Need a link right now?",
        body: "Create a Google Meet link from the menu bar, without adding a calendar event.",
      },
      {
        heading: "Pricing",
        body: [
          product.price,
          "USD.",
          product.license,
          product.compatibility + ".",
          product.availability,
        ].join(" "),
      },
      ...questions.map(([heading, body]) => ({ heading, body })),
    ],
  },
  ...guides,
};
export type PageKey = keyof typeof pages;
export const paths = Object.keys(pages) as PageKey[];

export function metadataFor(key: PageKey): Metadata {
  const page = pages[key];
  return {
    title: key ? page.title : { absolute: page.title },
    description: page.description,
    alternates: {
      canonical: siteOrigin ? "/" + key : undefined,
      types: { "text/markdown": "/" + (key || "index") + ".md" },
    },
    openGraph: siteOrigin
      ? {
          type: "website",
          title: page.title,
          description: page.description,
          url: "/" + key,
          siteName: "Morrow",
          images: ["/morning.webp"],
        }
      : undefined,
  };
}
