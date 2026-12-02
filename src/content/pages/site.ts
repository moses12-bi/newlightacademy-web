import { definePage } from "@/lib/content/schema";

/**
 * The header, the menu (desktop and phone) and the footer of every page —
 * src/components/layout/ (Header, MobileNav and Footer, which SiteChrome
 * renders). Only the words live here: where each link goes, and how many links
 * each list has, stay in src/lib/navigation.ts, whose lists run in the same
 * order as these, one entry per link. No browser-tab section: this is not a
 * page of its own.
 */
export default definePage({
  id: "site",
  path: "/",
  title: "Header, menu and footer",
  sections: [
    {
      id: "header",
      title: "Header and menu",
      description:
        "The white bar at the top of every page: the menu and the button beside it. On phones both open from the menu button (three lines) at the top right. The phone number is changed in School details.",
      fields: {
        menu: {
          type: "items",
          label: "Menu links",
          hint: "Left to right along the top of the page (top to bottom in the phone menu). In order they open the Home page, About, Programs, Admissions, For Our Parents and Location. They share one line, so keep each one short.",
          itemLabel: "Link",
          fixed: true,
          parts: [{ key: "label", label: "Text", type: "text", max: 30 }],
          default: [
            { label: "Home" },
            { label: "About" },
            { label: "Programs" },
            { label: "Admissions" },
            { label: "Parents" },
            { label: "Location" },
          ],
        },
        about: {
          type: "items",
          label: "Links under About",
          hint: "The list that drops down from the second menu link. In order they open the Gallery, Our Teachers, Careers and Daily Schedule pages.",
          itemLabel: "Link",
          fixed: true,
          parts: [{ key: "label", label: "Text", type: "text" }],
          default: [{ label: "Gallery" }, { label: "Our Teachers" }, { label: "Careers" }, { label: "A Day at School" }],
        },
        admissions: {
          type: "items",
          label: "Links under Admissions",
          hint: "The list that drops down from the fourth menu link. In order they open the Tuition, How to Apply, FAQ, Schedule a Tour and Coming Soon pages.",
          itemLabel: "Link",
          fixed: true,
          parts: [{ key: "label", label: "Text", type: "text" }],
          default: [
            { label: "Fees Information" },
            { label: "How to Apply" },
            { label: "FAQ" },
            { label: "Book a Visit" },
            { label: "Coming Soon" },
          ],
        },
        parents: {
          type: "items",
          label: "Links under Parents",
          hint: "The list that drops down from the fifth menu link. In order they open the Make a Payment, Student Handbook, School Calendar and Blog pages.",
          itemLabel: "Link",
          fixed: true,
          parts: [{ key: "label", label: "Text", type: "text" }],
          default: [
            { label: "Paying School Fees" },
            { label: "Pupil Handbook" },
            { label: "School Calendar" },
            { label: "Blog" },
          ],
        },
        button: {
          type: "text",
          label: "Button text",
          hint: "The green button at the right of the menu, and at the bottom of the phone menu. It opens the Schedule a Tour page.",
          max: 30,
          default: "Book a Visit",
        },
      },
    },
    {
      id: "footer",
      title: "Footer",
      description:
        "The bottom of every page. The address, phone number, email address and social media links are changed in School details.",
      fields: {
        firstColumn: {
          type: "items",
          label: "First column of links",
          hint: "In order they open the Admissions, Programs and School Calendar pages. The same links, with the same words, also sit in the small row at the very bottom of the page.",
          itemLabel: "Link",
          fixed: true,
          parts: [{ key: "label", label: "Text", type: "text" }],
          default: [{ label: "Admissions" }, { label: "Programs" }, { label: "School Calendar" }],
        },
        secondColumn: {
          type: "items",
          label: "Second column of links",
          hint: "In order they open the Blog, About and Location pages.",
          itemLabel: "Link",
          fixed: true,
          parts: [{ key: "label", label: "Text", type: "text" }],
          default: [{ label: "Blog" }, { label: "About Us" }, { label: "Location" }],
        },
        findUs: {
          type: "text",
          label: "Link under the address",
          hint: "The link opens the Location page.",
          default: "Find us",
        },
        phone: {
          type: "text",
          label: "Word before the phone number",
          hint: "The number itself is set in School details.",
          default: "Phone:",
        },
        button: { type: "text", label: "Button text", hint: "The button opens the Schedule a Tour page.", default: "Book a Visit" },
        copyright: {
          type: "text",
          label: "Copyright line",
          hint: "The small print at the very bottom of the page. The © sign, the year and the school's name come before it and are filled in automatically.",
          default: "All rights reserved.",
        },
      },
    },
  ],
});
