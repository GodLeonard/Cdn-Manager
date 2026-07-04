import Anthropic from '@anthropic-ai/sdk';
import sharp from 'sharp';

/**
 * AI-assisted tagging and alt text for image assets via the Claude API.
 *
 * Optional by design: when ANTHROPIC_API_KEY is not set the feature
 * reports itself as disabled and the rest of the platform works
 * normally. Images are downscaled before upload to keep token cost low.
 */

const DEFAULT_MODEL = 'claude-opus-4-8';

const SUPPORTED_MEDIA_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export function isAiEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export interface ImageMetadataSuggestion {
  tags: string[];
  altText: string;
}

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    tags: {
      type: 'array',
      items: { type: 'string' },
      description: '3-8 short lowercase tags describing subject, style, and use case',
    },
    alt_text: {
      type: 'string',
      description: 'One concise sentence describing the image for screen readers',
    },
  },
  required: ['tags', 'alt_text'],
  additionalProperties: false,
} as const;

export class AiError extends Error {}

export async function suggestImageMetadata(
  source: Buffer,
  contentType: string,
  filename: string,
): Promise<ImageMetadataSuggestion> {
  if (!isAiEnabled()) throw new AiError('AI tagging is disabled: set ANTHROPIC_API_KEY to enable it');

  // Normalize to a modest JPEG: tag quality doesn't need full resolution,
  // and smaller images cost fewer input tokens.
  let imageData: Buffer;
  let mediaType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';
  if (SUPPORTED_MEDIA_TYPES.has(contentType) && source.byteLength < 1024 * 1024) {
    imageData = source;
    mediaType = contentType as typeof mediaType;
  } else {
    try {
      imageData = await sharp(source).resize({ width: 1024, withoutEnlargement: true }).jpeg({ quality: 80 }).toBuffer();
      mediaType = 'image/jpeg';
    } catch {
      throw new AiError('Asset could not be converted to a supported image format');
    }
  }

  const client = new Anthropic();
  let response: Anthropic.Message;
  try {
    response = await client.messages.create({
      model: process.env.CDN_AI_MODEL ?? DEFAULT_MODEL,
      max_tokens: 1024,
      output_config: { format: { type: 'json_schema', schema: RESPONSE_SCHEMA } },
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data: imageData.toString('base64') },
            },
            {
              type: 'text',
              text: `Generate tags and alt text for this image (filename: ${filename}) as used in a content delivery platform's asset library.`,
            },
          ],
        },
      ],
    });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      throw new AiError('Claude API key is invalid');
    }
    if (err instanceof Anthropic.RateLimitError) {
      throw new AiError('Claude API rate limit reached; try again shortly');
    }
    if (err instanceof Anthropic.APIError) {
      throw new AiError(`Claude API error: ${err.message}`);
    }
    throw err;
  }

  if (response.stop_reason === 'refusal') {
    throw new AiError('The model declined to describe this image');
  }

  const text = response.content.find((b) => b.type === 'text')?.text;
  if (!text) throw new AiError('Claude returned no text content');

  let parsed: { tags: unknown; alt_text: unknown };
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AiError('Claude returned malformed JSON');
  }

  const tags = Array.isArray(parsed.tags)
    ? parsed.tags.filter((t): t is string => typeof t === 'string').map((t) => t.toLowerCase().trim()).filter(Boolean).slice(0, 8)
    : [];
  const altText = typeof parsed.alt_text === 'string' ? parsed.alt_text.trim() : '';
  if (tags.length === 0 && !altText) throw new AiError('Claude returned an empty suggestion');

  return { tags, altText };
}
