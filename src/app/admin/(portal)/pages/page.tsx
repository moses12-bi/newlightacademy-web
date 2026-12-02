import Link from "next/link";

import Flash from "@/components/admin/Flash";
import { PAGES } from "@/content/pages";
import siteContent from "@/content/pages/site";
import { requireUser } from "@/lib/server/auth";
import { mainNav } from "@/lib/navigation";
import { editedCount, pageContent } from "@/lib/server/page-content";

export const metadata = { title: "Website pages" };

/** What the website's menu calls each page, as staff have worded it: address → words. */
function menuNames(): Map<string, string> {
  const names = new Map<string, string>();
  for (const item of mainNav(pageContent(siteContent).header)) {
    names.set(item.href, item.label);
    for (const child of item.children ?? []) names.set(child.href, child.label);
  }
  return names;
}

export default async function WebsitePagesPage({ searchParams }: PageProps<"/admin/pages">) {
  await requireUser();
  const params = await searchParams;
  const inMenu = menuNames();

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Website pages</h1>
          <p>
            The words and photos on the public website. Open a page to change it; anything you have not changed keeps
            its original wording.
          </p>
        </div>
      </div>
      <Flash ok={params.ok} error={params.error} />

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Page</th>
              <th>Sections</th>
              <th>Changed</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {PAGES.map((page) => {
              const edited = editedCount(page);
              const menuName = page.id === siteContent.id ? undefined : inMenu.get(page.path);
              return (
                <tr key={page.id}>
                  <td>
                    <b>
                      <Link href={`/admin/pages/${page.id}`}>{page.title}</Link>
                    </b>
                    <br />
                    <span className="adm-small adm-muted">
                      {page.id === siteContent.id ? "On every page" : page.path}
                      {menuName && !page.title.toLowerCase().includes(menuName.toLowerCase())
                        ? ` · in the menu: ${menuName}`
                        : null}
                    </span>
                  </td>
                  <td>{page.sections.length}</td>
                  <td>{edited ? `${edited} field${edited === 1 ? "" : "s"}` : <span className="adm-muted">Original</span>}</td>
                  <td>
                    <Link href={`/admin/pages/${page.id}`} className="adm-btn adm-btn--sm">
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="adm-small adm-muted" style={{ marginTop: 12 }}>
        Blog posts, vacancies, the gallery, teacher cards and the school&apos;s contact details have their own
        sections in the menu.
      </p>
    </>
  );
}
