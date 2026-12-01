// Single source of truth for per-page <head> data. Used by the pages (react-helmet)
// and by the build step that writes a static HTML file for every public route,
// so crawlers see the right title and canonical without running JavaScript.
export const SITE_URL = "https://kogtistudio.by";

export interface SeoPage {
  path: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogType: "website" | "article";
}

export const SEO_PAGES = {
  about: {
    path: "/about",
    title: "О студии красоты KOGTI в Витебске — маникюр и педикюр",
    description:
      "KOGTI Beauty Studio — ведущая студия красоты в центре Витебска. Профессиональные мастера маникюра, педикюра и наращивания ногтей. ул. Янки Купалы 2.",
    ogTitle: "О студии красоты KOGTI в Витебске",
    ogDescription: "Ведущая студия маникюра и педикюра в центре Витебска. Опытные мастера, качественные материалы.",
    ogType: "article",
  },
  faq: {
    path: "/faq",
    title: "Частые вопросы о маникюре в Витебске — KOGTI",
    description:
      "Ответы на популярные вопросы о маникюре, педикюре и наращивании ногтей в студии KOGTI в Витебске. Цены, материалы, запись, адрес.",
    ogTitle: "Частые вопросы о маникюре в Витебске — KOGTI",
    ogDescription: "Цены, материалы, запись, адрес — отвечаем на популярные вопросы о наших услугах.",
    ogType: "article",
  },
  careers: {
    path: "/careers",
    title: "Работа мастером маникюра в Витебске — вакансии в студии KOGTI",
    description:
      "Вакансия мастера маникюра в Витебске. Студия красоты KOGTI приглашает в команду: процент до 45%, обучение, центр города (ул. Янки Купалы 2).",
    ogTitle: "Работа мастером маникюра в Витебске — KOGTI",
    ogDescription: "Вакансия мастера маникюра в студии KOGTI в центре Витебска. Процент до 45%, дружный коллектив, обучение.",
    ogType: "article",
  },
  privacy: {
    path: "/privacy",
    title: "Политика конфиденциальности | KOGTI",
    description:
      "Политика конфиденциальности студии KOGTI: обработка персональных данных, переписка в Instagram, сроки хранения и удаление данных в соответствии с Законом РБ №99-З.",
    ogTitle: "Политика конфиденциальности | KOGTI",
    ogDescription: "Как студия KOGTI обрабатывает и защищает персональные данные пользователей, включая переписку в Instagram.",
    ogType: "article",
  },
} satisfies Record<string, SeoPage>;

export const pageUrl = (page: SeoPage) => `${SITE_URL}${page.path}`;

const escapeAttr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const replaceOnce = (html: string, pattern: RegExp, replacement: string, what: string) => {
  if (!pattern.test(html)) throw new Error(`index.html has no ${what} to replace`);
  return html.replace(pattern, () => replacement);
};

/** Returns the built index.html with this page's own title, description, canonical and social tags. */
export function buildRouteHtml(indexHtml: string, page: SeoPage): string {
  const url = pageUrl(page);
  let html = indexHtml;
  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(page.title)}</title>`, "<title>");
  html = replaceOnce(
    html,
    /<meta\s+name="description"[^>]*>/,
    `<meta name="description" content="${escapeAttr(page.description)}" />`,
    "meta description",
  );
  html = replaceOnce(html, /<link\s+rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`, "canonical link");
  html = replaceOnce(
    html,
    /<meta\s+property="og:title"[^>]*>/,
    `<meta property="og:title" content="${escapeAttr(page.ogTitle)}" />`,
    "og:title",
  );
  html = replaceOnce(
    html,
    /<meta\s+property="og:description"[^>]*>/,
    `<meta property="og:description" content="${escapeAttr(page.ogDescription)}" />`,
    "og:description",
  );
  html = replaceOnce(html, /<meta\s+property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`, "og:url");
  html = replaceOnce(
    html,
    /<meta\s+property="og:type"[^>]*>/,
    `<meta property="og:type" content="${page.ogType}" />`,
    "og:type",
  );
  return html;
}
