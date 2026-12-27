import { z } from "zod";
import { portfolio } from "../src/data/portfolio.js";
const required = z.string().trim().min(1).max(500);
const text = z.string().max(2400);
const opt = text.optional();
const strings = z.array(required).max(80);
const obj = z.strictObject;
const list = (s) => z.array(s).max(100);
const https = z
  .string()
  .max(2048)
  .url()
  .regex(/^https:\/\//i);
const file = z.union([
  https,
  z.string().regex(/^\/[\w .-]+\.(pdf|jpe?g|webp|png)$/i),
]);
const image = z.union([file, z.literal("")]);
const fields = (sample) =>
  Object.fromEntries(Object.keys(sample).map((k) => [k, required]));
const link = obj({
  label: required,
  href: https,
  primary: z.boolean().optional(),
});
const contact = obj({
  label: required,
  value: required,
  href: z.union([
    https,
    z.string().regex(/^(mailto:[^\s?]+@[^\s?]+|tel:\+?[\d -]+)$/),
  ]),
});
export const profile = obj({
  ...fields(portfolio.identity),
  intro: required,
  focus: strings,
  summary: list(text),
  photo: file,
  resume: file,
});
export const project = obj({
  id: z.string().regex(/^[a-z0-9-]{1,64}$/),
  name: required,
  shortName: opt,
  subtitle: required,
  year: opt,
  stack: strings,
  tags: strings.default([]),
  description: opt,
  bullets: strings.optional(),
  result: opt,
  badge: opt,
  highlights: list(obj({ value: required, label: required })).optional(),
  related: link.optional(),
  links: list(link).default([]),
  thumbnail: image.default(""),
  screenshots: list(file).default([]),
  featured: z.boolean().default(false),
  status: z.enum(["published", "draft"]).default("draft"),
});
export const skills = list(
  obj({ category: required, items: strings, description: opt }),
);
export const experience = list(
  obj({
    role: required,
    company: required,
    period: required,
    bullets: strings,
  }),
);
export const education = list(
  obj({
    degree: required,
    college: required,
    period: required,
    location: required,
    classYear: required,
    description: text,
  }),
).min(1);
export const schema = obj({
  identity: profile,
  education,
  experience,
  skills,
  contact: list(contact),
  documents: list(obj({ label: required, value: required, href: file })),
  projects: list(project).refine(
    (a) => new Set(a.map((p) => p.id)).size === a.length,
    "Duplicate project ID",
  ),
  stats: list(
    obj({
      value: z.number().min(0),
      suffix: text,
      label: required,
      source: required,
    }),
  ),
  legacyStats: list(obj({ value: required, label: required })),
  legacySkillGroups: list(
    obj({ category: required, description: required, items: strings }),
  ),
  petalSkillWords: strings,
  hackathons: list(
    obj({
      name: required,
      result: required,
      details: text,
      tags: strings,
      href: https,
    }),
  ),
  awards: list(
    obj({
      title: required,
      issuer: required,
      date: required,
      href: file,
      label: opt,
    }),
  ),
  learningLog: list(
    obj({
      title: required,
      detail: text,
      progress: z.number().min(0).max(100),
      comingSoon: z.boolean().optional(),
    }),
  ),
  quotes: obj(fields(portfolio.quotes)),
  copy: obj(fields(portfolio.copy)),
  seo: obj(fields(portfolio.seo)),
});
export function published(data) {
  return {
    ...data,
    projects: data.projects.filter((p) => p.status === "published"),
  };
}
export function validate(data) {
  const next = schema.parse(data);
  if (new TextEncoder().encode(JSON.stringify(next)).length > 400000)
    throw new RangeError("Portfolio exceeds 400 KB");
  return next;
}
