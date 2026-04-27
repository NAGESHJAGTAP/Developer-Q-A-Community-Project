export const LOGIN_LIMIT = {
  maxAttempts: 10,
  windowMs: 5 * 60 * 1000,
  blockMs: 5 * 60 * 1000,
};

export const ACTIVITY_LIMIT = {
  maxActions: 5,
  windowMs: 60 * 1000,
};

export const MAX_UPLOAD_IMAGES = 3;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const USER_ROLES = {
  USER: "user",
  ADMIN: "admin",
} as const;

export const USER_STATUS = {
  ACTIVE: "active",
  BLOCKED: "blocked",
} as const;

export const NOTIFICATION_TYPES = {
  REPLY: "reply",
  WARNING: "warning",
  BLOCKED: "blocked",
  UNBLOCKED: "unblocked",
  SYSTEM: "system",
} as const;

