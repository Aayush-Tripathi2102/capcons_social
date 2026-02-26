// lib/parser.ts

export type TParsedToken =
  | { type: "hashtag" | "mention" | "url" | "text"; value: string };

const TOKEN_REGEX = /(#\w+)|(@[\w.]+)|(https?:\/\/[^\s]+)/g;

/**
 * Parses text into tokens identifying hashtags, mentions, and URLs.
 * @param text The input string to parse
 * @returns Array of ParsedToken objects
 */
export function parseContent(text: string): TParsedToken[] {
  const tokens: TParsedToken[] = [];
  let lastIndex = 0;

  text.replace(TOKEN_REGEX, (match, hashtag, mention, url, index) => {
    // Add preceding text as a text token
    if (index > lastIndex) {
      tokens.push({
        type: "text",
        value: text.slice(lastIndex, index),
      });
    }

    if (hashtag) {
      tokens.push({
        type: "hashtag",
        value: hashtag.replace("#", ""),
      });
    } else if (mention) {
      tokens.push({
        type: "mention",
        value: mention.substring(1),
      });
    } else if (url) {
      tokens.push({
        type: "url",
        value: url,
      });
    }

    lastIndex = index + match.length;
    return match;
  });

  // Add remaining text as a text token
  if (lastIndex < text.length) {
    tokens.push({
      type: "text",
      value: text.slice(lastIndex),
    });
  }

  return tokens;
}
