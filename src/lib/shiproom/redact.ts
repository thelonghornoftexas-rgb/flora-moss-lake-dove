const RULES: { name: string; re: RegExp }[] = [
  { name: "GitHub token", re: /\b(?:ghp_|github_pat_|gho_|ghu_|ghs_)[A-Za-z0-9_]{12,}\b/g },
  { name: "Stripe secret", re: /\b(?:sk|rk)[_-](?:live|test)[_-][A-Za-z0-9]+\b/g },
  { name: "Stripe webhook secret", re: /\bwhsec_[A-Za-z0-9]+\b/g },
  { name: "model API key", re: /\bsk-[A-Za-z0-9]{16,}\b/g },
  { name: "NVIDIA API key", re: /\bnvapi-[A-Za-z0-9_-]{16,}\b/g },
  { name: "AWS access key", re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: "JWT", re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{8,}\b/g },
  {
    name: "assigned secret",
    re: /((?:password|passwd|secret|api[_-]?key|service[_-]?role(?:[_-]?key)?|token)\s*[:=]\s*)(['"])[^'"]{6,}\2/gi,
  },
  {
    name: "database connection string",
    re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s'"<>]*:[^\s'"<>]*@[^\s'"<>]*/g,
  },
  { name: "private key block", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g },
];

export function redactSecrets(input: string): { text: string; hits: string[] } {
  const hits = new Set<string>();
  let text = input;
  for (const rule of RULES) {
    text = text.replace(rule.re, () => {
      hits.add(rule.name);
      return `[redacted ${rule.name}]`;
    });
  }
  return { text, hits: [...hits] };
}
