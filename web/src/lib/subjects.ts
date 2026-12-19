import { courses } from "@/data/courses";

export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const subjects = Object.keys(courses).map((name) => ({
  name,
  slug: slugify(name),
  chapters: courses[name],
  total: Object.values(courses[name]).reduce((n, ids) => n + ids.length, 0),
}));

export function findSubject(slug: string) {
  return subjects.find((s) => s.slug === slug);
}

export function videoKey(chapter: string, videoId: string): string {
  return `${chapter}::${videoId}`;
}
