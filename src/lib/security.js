/** Defensive helpers used by the security demo. */
export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function isSafeUrl(url) {
  try {
    const u = new URL(url, 'https://example.invalid/');
    return ['http:', 'https:', 'mailto:'].includes(u.protocol);
  } catch {
    return false;
  }
}

const COMMON = ['123456', 'password', 'senha', 'qwerty', '111111', 'abc123', 'admin', 'elonext', 'iloveyou', '000000'];

/** Rough strength estimate: character pool entropy with penalties for common words and repeats. */
export function passwordStrength(pw) {
  if (!pw) return { bits: 0, label: 'vazia', issues: ['Digite uma senha.'] };
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
  let bits = pw.length * Math.log2(pool || 1);
  const issues = [];
  const lower = pw.toLowerCase();
  if (COMMON.some((w) => lower.includes(w))) {
    bits = Math.min(bits, 20);
    issues.push('Contém uma senha comum.');
  }
  if (/(.)\1{2,}/.test(pw)) {
    bits *= 0.7;
    issues.push('Caracteres repetidos.');
  }
  if (pw.length < 12) issues.push('Use 12 caracteres ou mais.');
  const label = bits < 40 ? 'fraca' : bits < 60 ? 'razoável' : bits < 80 ? 'forte' : 'muito forte';
  return { bits: Math.round(bits), label, issues };
}

export async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hash = await globalThis.crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Token bucket rate limiter with an injectable clock (ms). */
export class TokenBucket {
  constructor(capacity, refillPerSecond, now = 0) {
    this.capacity = capacity;
    this.rate = refillPerSecond;
    this.tokens = capacity;
    this.last = now;
  }
  take(now) {
    this.tokens = Math.min(this.capacity, this.tokens + ((now - this.last) / 1000) * this.rate);
    this.last = now;
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return { allowed: true, remaining: Math.floor(this.tokens) };
    }
    return { allowed: false, remaining: 0, retryAfterMs: Math.ceil(((1 - this.tokens) / this.rate) * 1000) };
  }
}
