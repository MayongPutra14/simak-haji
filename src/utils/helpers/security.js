const RICH_TEXT_ALLOWED_TAGS = new Set([
  'A',
  'B',
  'BLOCKQUOTE',
  'BR',
  'CODE',
  'DIV',
  'EM',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'HR',
  'I',
  'LI',
  'OL',
  'P',
  'PRE',
  'S',
  'SMALL',
  'SPAN',
  'STRONG',
  'SUB',
  'SUP',
  'TABLE',
  'TBODY',
  'TD',
  'TFOOT',
  'TH',
  'THEAD',
  'TR',
  'U',
  'UL',
]);

const RICH_TEXT_DROP_TAGS = new Set([
  'BASE',
  'BUTTON',
  'EMBED',
  'FORM',
  'IFRAME',
  'IMG',
  'INPUT',
  'LINK',
  'MATH',
  'META',
  'NOSCRIPT',
  'OBJECT',
  'OPTION',
  'SCRIPT',
  'SELECT',
  'STYLE',
  'SVG',
  'TEMPLATE',
  'TEXTAREA',
  'TITLE',
  'VIDEO',
  'AUDIO',
  'SOURCE',
]);

const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);
const DATA_IMAGE_PATTERN = /^data:image\/(png|jpe?g|webp|gif);/i;

const cleanRichTextNode = (node, parent) => {
  // text nodes are escaped by the final HTML serialization
  if (node.nodeType === 3) return;

  if (node.nodeType !== 1) {
    node.remove();
    return;
  }

  const tagName = node.tagName.toUpperCase();

  if (RICH_TEXT_DROP_TAGS.has(tagName)) {
    node.remove();
    return;
  }

  if (!RICH_TEXT_ALLOWED_TAGS.has(tagName)) {
    const children = Array.from(node.childNodes);
    children.forEach((child) => cleanRichTextNode(child, node));
    while (node.firstChild) {
      parent.insertBefore(node.firstChild, node);
    }
    node.remove();
    return;
  }

  // strip every attribute to remove event handlers and unsafe URLs
  Array.from(node.attributes).forEach((attribute) => {
    node.removeAttribute(attribute.name);
  });

  Array.from(node.childNodes).forEach((child) =>
    cleanRichTextNode(child, node),
  );
};

// allowlist sanitizer for rich text returned by remote APIs
export const sanitizeRichTextHtml = (html) => {
  if (typeof html !== 'string' || html.trim() === '') return '';
  if (typeof document === 'undefined') return '';

  const template = document.createElement('template');
  template.innerHTML = html;

  Array.from(template.content.childNodes).forEach((node) =>
    cleanRichTextNode(node, template.content),
  );

  return template.innerHTML;
};

export const sanitizeUrl = (
  value,
  { allowDataImage = false, allowBlob = false } = {},
) => {
  if (typeof value !== 'string') return '';

  const trimmed = value.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('#')) return trimmed;
  if (trimmed.startsWith('//')) return '';
  if (trimmed.startsWith('/')) return trimmed;

  try {
    const parsed = new URL(trimmed, 'https://local.invalid');
    const protocol = parsed.protocol.toLowerCase();

    if (SAFE_URL_PROTOCOLS.has(protocol)) return trimmed;
    if (allowBlob && protocol === 'blob:') return trimmed;
    if (
      allowDataImage &&
      protocol === 'data:' &&
      DATA_IMAGE_PATTERN.test(trimmed)
    ) {
      return trimmed;
    }
  } catch (_error) {
    return '';
  }

  return '';
};

export const sanitizeImageUrl = (value) =>
  sanitizeUrl(value, { allowBlob: true, allowDataImage: true });

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const validateImageFile = (file, maxSize = MAX_IMAGE_SIZE) => {
  if (!(file instanceof File)) {
    return { valid: false, message: 'File gambar tidak valid.' };
  }

  const type = String(file.type || '').toLowerCase();
  const extension = String(file.name || '')
    .split('.')
    .pop()
    ?.toLowerCase();

  const isAllowedType = ALLOWED_IMAGE_TYPES.has(type);
  const isAllowedExtension = ALLOWED_IMAGE_EXTENSIONS.has(extension || '');

  if (!isAllowedType && !isAllowedExtension) {
    return {
      valid: false,
      message: 'Format gambar harus JPG, JPEG, PNG, atau WEBP.',
    };
  }

  if (file.size > maxSize) {
    return { valid: false, message: 'Ukuran gambar maksimal 5 MB.' };
  }

  return { valid: true, message: '' };
};
