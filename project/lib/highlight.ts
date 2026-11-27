export type TokenKind = 'keyword' | 'string' | 'comment' | 'function' | 'number' | 'plain'

export interface Token {
  kind: TokenKind
  value: string
}

const KEYWORDS = new Set([
  'import', 'from', 'export', 'default', 'const', 'let', 'var', 'function', 'return',
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'new',
  'class', 'extends', 'async', 'await', 'try', 'catch', 'finally', 'throw', 'typeof',
  'interface', 'type', 'enum', 'implements', 'public', 'private', 'protected', 'readonly',
  'static', 'as', 'in', 'of', 'instanceof', 'void', 'null', 'undefined', 'true', 'false',
  'this', 'super', 'yield', 'def', 'elif', 'lambda', 'pass', 'None', 'True', 'False',
  'with', 'not', 'and', 'or', 'is', 'select', 'where', 'insert', 'update', 'delete',
  'create', 'table', 'SELECT', 'FROM', 'WHERE', 'INSERT', 'UPDATE', 'DELETE', 'CREATE',
  'TABLE', 'fn', 'pub', 'mut', 'impl', 'struct', 'use', 'package', 'func', 'go',
])

const TOKEN_RE =
  /(\/\/[^\n]*|#(?![a-fA-F0-9]{3,8}\b)[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g

export function tokenize(code: string, language: string): Token[] {
  const allowHashComments = /^(py|python|sh|bash|shell|zsh|yaml|yml|toml|rb|ruby)$/i.test(language)
  const tokens: Token[] = []
  let lastIndex = 0

  for (const match of code.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0
    if (index > lastIndex) tokens.push({ kind: 'plain', value: code.slice(lastIndex, index) })
    const [full, comment, str, num, fn, word] = match

    if (comment) {
      if (comment.startsWith('#') && !allowHashComments) {
        tokens.push({ kind: 'plain', value: '#' })
        lastIndex = index + 1
        continue
      }
      tokens.push({ kind: 'comment', value: comment })
    } else if (str) tokens.push({ kind: 'string', value: str })
    else if (num) tokens.push({ kind: 'number', value: num })
    else if (fn) tokens.push({ kind: KEYWORDS.has(fn) ? 'keyword' : 'function', value: fn })
    else if (word) tokens.push({ kind: KEYWORDS.has(word) ? 'keyword' : 'plain', value: word })
    else tokens.push({ kind: 'plain', value: full })

    lastIndex = index + full.length
  }

  if (lastIndex < code.length) tokens.push({ kind: 'plain', value: code.slice(lastIndex) })
  return tokens
}
