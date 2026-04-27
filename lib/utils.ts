import { clsx, type ClassValue } from "clsx";
import { formatDistanceToNow } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRelativeTime(date: Date | string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function slugifyTag(tag: string) {
  return tag.trim().toLowerCase().replace(/\s+/g, "-");
}

export function extractExcerpt(text: string, length = 180) {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trim()}...`;
}

export function sanitizeHtml(input: string) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function simpleMarkdownToHtml(input: string) {
  const escaped = sanitizeHtml(input);

  return escaped
    .replace(/^### (.*$)/gim, "<h3>$1</h3>")
    .replace(/^## (.*$)/gim, "<h2>$1</h2>")
    .replace(/^# (.*$)/gim, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/gim, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/gim, "<em>$1</em>")
    .replace(/`([^`]+)`/gim, "<code>$1</code>")
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/gim,
      '<a href="$2" target="_blank" rel="noreferrer">$1</a>',
    )
    .replace(/\n/g, "<br />");
}

export function parseTags(raw: string | string[]) {
  const source = Array.isArray(raw) ? raw.join(",") : raw;

  return Array.from(
    new Set(
      source
        .split(",")
        .map((tag) => slugifyTag(tag))
        .filter(Boolean),
    ),
  );
}

export function getPagination(page: number, pageSize = 10) {
  const currentPage = Number.isFinite(page) && page > 0 ? page : 1;
  return {
    page: currentPage,
    pageSize,
    skip: (currentPage - 1) * pageSize,
  };
}

export function getClientIp(headers: Headers) {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}

