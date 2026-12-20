export const academyPath = "/academy";
export const salesPath = `${academyPath}/sales`;
export const fundamentalsPath = `${salesPath}/dasar-sistem-av`;
export const briefPath = `${academyPath}/latihan/brief-av`;
export const candidatePath = `${academyPath}/latihan/kandidat`;
export const mentorPath = `${academyPath}/mentor`;

const returnPaths = new Set([academyPath, salesPath, fundamentalsPath, briefPath, candidatePath, mentorPath]);

export function academyReturnPath(value: unknown) {
  return typeof value === "string" && returnPaths.has(value) ? value : academyPath;
}

export function academyLoginPath(next: string, status?: "sent" | "denied" | "expired") {
  const query = new URLSearchParams({ next: academyReturnPath(next) });
  if (status) query.set("status", status);
  return `${academyPath}/login?${query}`;
}
