import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SITE = "https://www.nadeonlabs.com";
const FOLDERS = [
  "orders",
  "subscriptions",
  "forms",
  "journeys",
  "promotions",
  "newsletter",
];

const HEAD_FONT =
  "Archivo,'Arial Black','Helvetica Neue',Helvetica,Arial,sans-serif";
const BODY_FONT = "'DM Sans','Helvetica Neue',Helvetica,Arial,sans-serif";

// A cor sólida fica na linha: a Shopify apaga o bgcolor e junta cor e gradientes numa regra
// `background`, que é inválida com mais de um gradiente. O Outlook usa essa mesma cor.
const BROWN_ROW = '<tr style="background-color:#2a1710">';
const BROWN =
  "background-image:radial-gradient(ellipse 75% 170% at 0% 0%,rgba(224,166,60,.42),rgba(224,166,60,0) 72%),radial-gradient(ellipse 70% 180% at 100% 100%,rgba(224,90,138,.34),rgba(224,90,138,0) 72%),linear-gradient(115deg,#4b2a1b 0%,#2a1710 48%,#160b07 100%)";
const BROWN_BUTTON =
  "background-color:#2a1710;background-image:linear-gradient(100deg,#6b3d25 0%,#3a2016 45%,#1c0e09 100%)";

const NOTICES = {
  fda: "*These statements have not been evaluated by the Food and Drug Administration. These products are not intended to diagnose, treat, cure or prevent any disease.",
  pet: "For animal use only.",
  "pet-line": "Pet products: For animal use only.",
  equine: "Equine products: not for horses intended for food.",
};

const STYLES = `
:root{color-scheme:light dark;supported-color-schemes:light dark}
body{margin:0;padding:0;width:100%;background:#f3e9da;-webkit-text-size-adjust:100%}
table{border-collapse:collapse}
a{color:inherit}
.card{font-family:${BODY_FONT};font-size:14px;color:#5c4636}
img{display:block;border:0;max-width:100%}
.body{font-family:${BODY_FONT};color:#5c4636;font-size:16px;line-height:1.6}
.h1{margin:0;font-family:${HEAD_FONT};font-stretch:125%;font-weight:800;text-transform:uppercase;letter-spacing:-.01em;font-size:32px;line-height:1.08;color:#2a1710}
.h2{margin:0;font-family:${HEAD_FONT};font-stretch:125%;font-weight:800;text-transform:uppercase;font-size:20px;line-height:1.15;color:#2a1710}
.eyebrow{margin:0 0 10px;font-size:13px;line-height:1.4;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#8a5200}
.strong{color:#2a1710;font-weight:700}
.small{font-size:14px;line-height:1.55}
.line{border-top:1px solid #e6d6c2}
.link{color:#2a1710;text-decoration:underline}
@media (max-width:600px){
.pad{padding-left:22px!important;padding-right:22px!important}
.stack{display:block!important;width:100%!important;box-sizing:border-box}
.stack-gap{padding:18px 0 0!important}
.h1{font-size:27px!important}
.full{width:100%!important;box-sizing:border-box;text-align:center!important}
}
@media (prefers-color-scheme:dark){
body,.page{background:#16100c!important}
.card{background:#2a1710!important;color:#e8dccd!important}
.panel{background:#3a2419!important;border-color:#5c4636!important}
.body,.small{color:#e8dccd!important}
.h1,.h2,.strong,.link{color:#fff6ea!important}
.eyebrow{color:#e0a63c!important}
.line{border-color:#5c4636!important}
.btn-dark{background:linear-gradient(100deg,#f8dc86,#e0a63c 50%,#b97a22) #e0a63c!important}
.btn-dark a{color:#2a1710!important}
}`;

/** `[[button Label | https://...]]`. `button-fixed` keeps its colors in dark mode. */
function button(kind, label, href) {
  const cls = kind === "button" ? "btn-dark" : "";
  return `<table role="presentation" class="full" cellpadding="0" cellspacing="0"><tr><td class="full ${cls}" bgcolor="#2a1710" style="${BROWN_BUTTON};border-radius:999px;text-align:center"><a data-cta href="${href}" class="full" style="display:inline-block;padding:16px 30px;font-family:${BODY_FONT};font-size:16px;line-height:20px;font-weight:700;color:#fff6ea;text-decoration:none">${label}</a></td></tr></table>`;
}

function footer({ family, notices }) {
  const links = [
    ["Shop Human", "/human/shop"],
    ["Shop Pet", "/pet"],
    ["My account", "/account"],
    ["Help", "/help"],
  ]
    .map(
      ([label, href]) =>
        `<a href="${SITE}${href}" style="display:inline-block;padding:12px 6px;color:#fff6ea;font-weight:700;font-size:14px;text-decoration:none">${label}</a>`
    )
    .join(" ");
  const p = (html) =>
    `<p style="margin:12px 0 0;font-size:13px;line-height:1.6;color:#f3e9da">${html}</p>`;
  const a = (label, href) =>
    `<a href="${href}" style="color:#fff6ea;text-decoration:underline">${label}</a>`;

  return `${BROWN_ROW}<td class="pad" bgcolor="#2a1710" style="${BROWN};padding:26px 32px 32px;text-align:center;font-family:${BODY_FONT}">
${links}
${p(`Questions? Reply to this email or write to ${a("support@nadeonlabs.com", "mailto:support@nadeonlabs.com")}`)}
${notices.length ? p(notices.map((key) => NOTICES[key]).join(" ")) : ""}
${
  family === "marketing"
    ? p(
        // US law asks for a postal address in marketing emails, and only there.
        "Nadeon Labs, 1081 Paulison Ave, Suite&nbsp;3B, Clifton,&nbsp;NJ&nbsp;07011"
      ) +
      p(
        `You are receiving this because you signed up for Nadeon Labs emails.<br>${a("Email preferences", `${SITE}/account/email-preferences`)} &nbsp; ${a("Unsubscribe", "{{ unsubscribe_url }}")}{{ open_tracking_block }}`
      )
    : ""
}
</td></tr>`;
}

export function parseEmail(source, name) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${name}: missing header`);
  const meta = Object.fromEntries(
    match[1].split("\n").map((line) => {
      const at = line.indexOf(":");
      return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
    })
  );
  const notices = (meta.notices ?? "").split(/[ ,]+/).filter(Boolean);
  for (const key of notices)
    if (!NOTICES[key]) throw new Error(`${name}: unknown notice "${key}"`);
  if (!["order", "marketing"].includes(meta.family))
    throw new Error(`${name}: unknown family "${meta.family}"`);
  const { title, when, subject, preview, family } = meta;
  if (!title || !when || !subject || !preview)
    throw new Error(`${name}: missing title, when, subject or preview`);
  return {
    name,
    title,
    when,
    subject,
    preview,
    family,
    notices,
    body: match[2],
  };
}

/** Shopify's editor resets `align`, so every cell also says it in CSS. */
function alignInCss(html) {
  return html
    .replace(
      /<(t[dh])([^>]*) align="(\w+)"([^>]*)>/g,
      (_, tag, before, side, after) => {
        const attrs = `${before} align="${side}"${after}`;
        return attrs.includes('style="')
          ? `<${tag}${attrs.replace('style="', `style="text-align:${side};`)}>`
          : `<${tag}${attrs} style="text-align:${side}">`;
      }
    )
    .replace(
      /(<td[^>]* align="center"[^>]*>\s*<table role="presentation" class="full")/g,
      '$1 style="margin:0 auto"'
    );
}

export function renderEmail(email) {
  const body = email.body
    .replace(/\[\[> ([a-z-]+)\]\]/g, (_, file) =>
      fs
        .readFileSync(path.join(ROOT, `emails/partials/${file}.liquid`), "utf8")
        .trim()
    )
    .replaceAll("[[site]]", SITE)
    .replace(
      /\[\[(button(?:-fixed)?) ([^|\]]+?) \| ([^\]]+?)\]\]/g,
      (_, kind, label, href) => button(kind, label, href)
    );
  if (body.includes("[[")) throw new Error(`${email.name}: unknown [[tag]]`);

  return alignInCss(`<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${email.subject}</title>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,800&amp;family=DM+Sans:wght@400;700&amp;display=swap" rel="stylesheet">
<style>${STYLES}</style>
</head>
<body>
<div role="article" aria-roledescription="email" aria-label="${email.preview}" lang="en" dir="ltr" class="page" style="background:#f3e9da">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${email.preview}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" bgcolor="#fff6ea" style="max-width:600px;background:#fff6ea;text-align:left">
${BROWN_ROW}<td align="center" bgcolor="#2a1710" style="${BROWN};padding:26px 32px"><a href="${SITE}" style="display:inline-block"><img src="${SITE}/email/logo.png" width="210" height="36" alt="Nadeon Labs" style="color:#e0a63c;font-family:${BODY_FONT};font-size:20px;font-weight:700"></a></td></tr>
${body.trim()}
${footer(email)}
</table>
</td></tr></table>
</div>
</body>
</html>
`);
}

/** For Shopify's "Custom Liquid" section, which already brings the document and the preview text. */
export function renderSection(email) {
  const html = renderEmail(email);
  const style = html.match(/<style>[\s\S]*?<\/style>/)[0];
  const from = html.indexOf("<table", html.indexOf("<body>"));
  return `${style}\n${html.slice(from, html.lastIndexOf("</div>"))}`;
}

/** The site sends this one itself, so it is committed as code. */
function privacyModule(email) {
  return `// Gerado por scripts/build-emails.mjs a partir de emails/forms/22-privacy-request.liquid.\nexport const PRIVACY_MAIL_HTML = ${JSON.stringify(renderEmail(email))};\n`;
}

export function loadEmails() {
  return FOLDERS.flatMap((folder) => {
    const dir = path.join(ROOT, "emails", folder);
    return fs
      .readdirSync(dir)
      .filter((file) => file.endsWith(".liquid"))
      .sort()
      .map((file) =>
        parseEmail(
          fs.readFileSync(path.join(dir, file), "utf8"),
          `${folder}/${file.replace(".liquid", "")}`
        )
      );
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = path.join(ROOT, "build/emails");
  const emails = loadEmails();
  for (const email of emails) {
    const file = path.join(out, `${email.name}.html`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, renderEmail(email));
    if (email.family === "marketing")
      fs.writeFileSync(
        path.join(out, `${email.name}.section.html`),
        renderSection(email)
      );
  }
  fs.writeFileSync(
    path.join(ROOT, "lib/forms/privacy-mail.ts"),
    privacyModule(emails.find(({ name }) => name.startsWith("forms/")))
  );
  fs.writeFileSync(
    path.join(out, "manifest.json"),
    JSON.stringify(
      emails.map(({ name, title, when, subject, preview }) => ({
        name,
        title,
        when,
        subject,
        preview,
      })),
      null,
      2
    )
  );
  console.log(`${emails.length} e-mails em build/emails/`);
}
