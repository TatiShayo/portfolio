import OGImage, { alt as ogAlt, size as ogSize, contentType as ogContentType } from './opengraph-image';

// Twitter card reuses the OG image. Runtime declared here directly so Next picks it up.
export const runtime = 'edge';
export const alt = ogAlt;
export const size = ogSize;
export const contentType = ogContentType;

export default OGImage;
