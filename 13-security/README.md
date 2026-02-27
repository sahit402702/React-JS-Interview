# 🔒 Security Best Practices

> Protecting React applications from common web vulnerabilities.

## Security Threat Landscape

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND SECURITY                     │
├──────────────┬──────────────┬───────────────┬───────────┤
│     XSS      │    CSRF      │   Auth/AuthZ  │  Data     │
│              │              │               │ Exposure  │
├──────────────┼──────────────┼───────────────┼───────────┤
│ - Reflected  │ - Token      │ - JWT mgmt    │ - Secrets │
│ - Stored     │ - SameSite   │ - Session     │ - PII     │
│ - DOM-based  │ - CORS       │ - OAuth       │ - Logs    │
│ - Template   │              │ - RBAC        │ - URLs    │
└──────────────┴──────────────┴───────────────┴───────────┘
```

## XSS Prevention in React

### React's Built-in Protection
```tsx
// ✅ React escapes by default — safe from XSS
const name = '<script>alert("xss")</script>';
return <div>{name}</div>;  
// Renders: &lt;script&gt;alert("xss")&lt;/script&gt;
```

### Dangerous Patterns to Avoid
```tsx
// ❌ NEVER use dangerouslySetInnerHTML with user input
<div dangerouslySetInnerHTML={{ __html: userContent }} />

// ❌ NEVER create elements from user input
const Tag = userInput;  // Could be "script"
<Tag>content</Tag>

// ❌ NEVER use eval() or new Function() with user data
eval(userExpression);

// ❌ NEVER set href to user-provided URLs without validation
<a href={userUrl}>Link</a>  // Could be javascript:alert(1)
```

### Safe Alternatives
```tsx
// ✅ Sanitize HTML if you must render it
import DOMPurify from 'dompurify';

function SafeHTML({ html }: { html: string }) {
  return (
    <div dangerouslySetInnerHTML={{ 
      __html: DOMPurify.sanitize(html, {
        ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
        ALLOWED_ATTR: ['href', 'target'],
      })
    }} />
  );
}

// ✅ Validate URLs
function SafeLink({ url, children }: { url: string; children: React.ReactNode }) {
  const isValid = /^https?:\/\//i.test(url);
  return isValid ? <a href={url}>{children}</a> : <span>{children}</span>;
}
```

## Authentication Patterns

### JWT Token Storage
```
Option 1: httpOnly Cookie (RECOMMENDED)
  ✅ Not accessible via JavaScript (XSS-immune)
  ✅ Sent automatically with requests
  ❌ Vulnerable to CSRF (mitigate with SameSite + CSRF token)

Option 2: localStorage
  ❌ Accessible via JavaScript (XSS vulnerable)
  ✅ Not sent automatically (CSRF-immune)
  
Option 3: In-memory (variable/state)
  ✅ Not accessible from other scripts
  ✅ Not persisted (clears on refresh — usually paired with refresh token in cookie)
  ❌ Lost on page refresh
```

### Secure Auth Flow
```
Login:
  1. User submits credentials
  2. Server validates → returns JWT (short-lived, 15min) + Refresh Token (httpOnly cookie, 7d)
  3. Store JWT in memory (not localStorage)
  4. Use JWT for API requests via Authorization header

Token Refresh:
  1. JWT expires → 401 from API
  2. Silently call /refresh-token (sends httpOnly cookie)
  3. Server validates refresh token → returns new JWT
  4. Retry original request with new JWT

Logout:
  1. Clear JWT from memory
  2. Call /logout API (server clears refresh token cookie)
  3. Redirect to login
```

## Content Security Policy (CSP)

```html
<!-- Add to index.html or configure on server -->
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'nonce-{random}';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' https://api.example.com;
  font-src 'self' https://fonts.googleapis.com;
  object-src 'none';
  frame-src 'none';
">
```

## Environment Variables

```bash
# ✅ Vite: Only VITE_ prefixed vars are exposed to client
VITE_API_URL=https://api.example.com     # ✅ Visible in bundle
DATABASE_URL=postgres://...               # ❌ Not included in bundle

# ⚠️ NEVER put secrets in client-side env vars!
# VITE_SECRET_KEY=abc123  ← WRONG! This is in the JS bundle!
```

## Interview Questions

**Q: How does React protect against XSS?**
A: React escapes all values before rendering to DOM. JSX expressions like `{userInput}` are converted to strings. The only XSS vector is `dangerouslySetInnerHTML`, which should be sanitized with DOMPurify.

**Q: Where should you store JWT tokens?**
A: Best practice is httpOnly cookies (for refresh tokens) + in-memory storage (for access tokens). Never localStorage for sensitive tokens.

**Q: What is CSRF and how do you prevent it?**
A: Cross-Site Request Forgery tricks users into making requests they didn't intend. Prevent with: SameSite cookie attribute, CSRF tokens, checking Origin/Referer headers.
