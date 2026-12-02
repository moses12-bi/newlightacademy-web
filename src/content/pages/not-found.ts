import { definePage } from "@/lib/content/schema";

/**
 * The page a visitor sees at an address that does not exist —
 * src/app/not-found.tsx. It has no browser-tab section: the page has never set
 * a title or description of its own, so it keeps the website's usual ones
 * (src/app/layout.tsx).
 */
export default definePage({
  id: "not-found",
  path: "/404",
  title: "Page not found",
  sections: [
    {
      id: "message",
      title: "The message",
      description: "What a visitor sees when they open an address that does not exist on the website.",
      fields: {
        kicker: {
          type: "text",
          label: "Small heading",
          hint: "Shown in capital letters above the heading.",
          default: "Error 404",
        },
        heading: { type: "text", label: "Heading", default: "This page has gone out to play" },
        body: {
          type: "lines",
          label: "Text",
          default:
            "We could not find the page you were looking for. It may have moved, or the link may have a typo in it. Try the menu above, or head back to the {school} home page — we are always happy to help you find your way.",
        },
        home: { type: "text", label: "First button text", hint: "The button opens the home page.", default: "Back home" },
        about: { type: "text", label: "Second button text", hint: "The button opens the About page.", default: "About us" },
      },
    },
  ],
});
