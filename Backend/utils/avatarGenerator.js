/**
 * Generate initials from a name
 */
export const getInitials = (name) => {
  if (!name) return "U";
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Generate an avatar URL with initials (using UI Avatars API)
 * This is a reliable external service that generates initials avatars
 */
export const generateInitialsAvatarUrl = (name, email = "") => {
  if (!name) return null;

  const initials = getInitials(name);
  const nameParam = name.replace(/\s+/g, "+");

  // Using UI Avatars API - free and reliable
  // Creates SVG avatars with initials and auto-generated colors
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(
    nameParam
  )}&background=auto&color=fff&bold=true&size=200`;
};
