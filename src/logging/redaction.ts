const DEFAULT_PATTERNS = [
  /ANTHROPIC_API_KEY\s*=\s*[^\s]+/gi,
  /CLAUDE_CODE_OAUTH_TOKEN\s*=\s*[^\s]+/gi,
  /sk-[a-zA-Z0-9_-]{10,}/g,
];

export function redactSensitiveData(value: string, patterns = DEFAULT_PATTERNS): string {
  return patterns.reduce((output, pattern) => output.replace(pattern, '[REDACTED]'), value);
}
