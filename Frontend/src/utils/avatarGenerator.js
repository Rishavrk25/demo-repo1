/**
 * Generate an initials-based profile picture URL
 * Uses a color-based approach with the first two letters of the name
 */
export const generateInitialsAvatar = (name) => {
  if (!name) return null;

  const initials = name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Color palette for consistent colors based on initials
  const colors = [
    "#FF6B6B", // Red
    "#4ECDC4", // Teal
    "#45B7D1", // Blue
    "#FFA07A", // Light Salmon
    "#98D8C8", // Mint
    "#F7DC6F", // Yellow
    "#BB8FCE", // Purple
    "#85C1E2", // Sky Blue
    "#F8B4D6", // Pink
    "#A9DFBF", // Light Green
    "#F5B041", // Orange
    "#D7BCCB", // Mauve
  ];

  // Generate consistent color based on initials
  const colorIndex = initials.charCodeAt(0) + (initials.charCodeAt(1) || 0);
  const backgroundColor = colors[colorIndex % colors.length];

  // Create SVG avatar
  const svg = `
    <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="200" fill="${backgroundColor}" />
      <text
        x="50%"
        y="50%"
        font-size="80"
        font-weight="bold"
        fill="white"
        font-family="Arial, sans-serif"
        dominant-baseline="middle"
        text-anchor="middle"
      >
        ${initials}
      </text>
    </svg>
  `;

  // Convert SVG to data URL
  const dataUrl = `data:image/svg+xml;base64,${btoa(svg)}`;
  return dataUrl;
};
