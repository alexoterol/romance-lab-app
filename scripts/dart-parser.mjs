/**
 * Minimal recursive-descent parser for the subset of Dart used by the
 * original Flutter content files: const constructor calls, named args,
 * list literals, adjacent string concatenation, and member access.
 *
 * It exists only to run when content changes (Dart -> JSON). It is not a
 * general Dart parser and deliberately throws on anything it doesn't know.
 */

const PUNCT = new Set(['(', ')', '[', ']', '{', '}', ',', ':', '.', ';', '<', '>', '=']);

const BACKSLASH = String.fromCharCode(92);

export function tokenize(src) {
  const tokens = [];
  let i = 0;

  const isIdentStart = (c) => /[A-Za-z_]/.test(c);
  const isIdentPart = (c) => /[A-Za-z0-9_]/.test(c);

  while (i < src.length) {
    const c = src[i];

    if (/\s/.test(c)) { i++; continue; }

    // line comment (covers both // and ///)
    if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }

    // block comment
    if (c === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++;
      i += 2;
      continue;
    }

    // string literal (single or double quoted, with escapes)
    if (c === "'" || c === '"') {
      const quote = c;
      i++;
      let value = '';
      while (i < src.length && src[i] !== quote) {
        if (src[i] === BACKSLASH) {
          const esc = src[i + 1];
          const map = {
            n: '\n',
            t: '\t',
            r: '\r',
            [BACKSLASH]: BACKSLASH,
            "'": "'",
            '"': '"',
            $: '$',
          };
          if (esc in map) { value += map[esc]; i += 2; continue; }
          if (esc === 'u') {
            if (src[i + 2] === '{') {
              const end = src.indexOf('}', i + 3);
              value += String.fromCodePoint(parseInt(src.slice(i + 3, end), 16));
              i = end + 1;
              continue;
            }
            value += String.fromCharCode(parseInt(src.slice(i + 2, i + 6), 16));
            i += 6;
            continue;
          }
          value += esc;
          i += 2;
          continue;
        }
        if (src[i] === '$') {
          throw new Error(`Unsupported string interpolation near: ${src.slice(i - 40, i + 40)}`);
        }
        value += src[i];
        i++;
      }
      i++; // closing quote
      tokens.push({ type: 'string', value });
      continue;
    }

    if (/[0-9]/.test(c)) {
      const start = i;
      while (i < src.length && /[0-9.]/.test(src[i])) i++;
      tokens.push({ type: 'number', value: Number(src.slice(start, i)) });
      continue;
    }

    if (isIdentStart(c)) {
      const start = i;
      while (i < src.length && isIdentPart(src[i])) i++;
      tokens.push({ type: 'ident', value: src.slice(start, i) });
      continue;
    }

    if (PUNCT.has(c)) { tokens.push({ type: 'punct', value: c }); i++; continue; }

    throw new Error(`Unexpected character '${c}' at ${i}: ${src.slice(i - 30, i + 30)}`);
  }

  return tokens;
}

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  peek(offset = 0) { return this.tokens[this.pos + offset]; }

  next() { return this.tokens[this.pos++]; }

  expect(value) {
    const tok = this.next();
    if (!tok || tok.value !== value) {
      throw new Error(`Expected '${value}' but got '${tok?.value}' at token ${this.pos}`);
    }
    return tok;
  }

  atPunct(value, offset = 0) {
    const tok = this.peek(offset);
    return Boolean(tok) && tok.type === 'punct' && tok.value === value;
  }

  /** Parse a value: string(s), number, list, constructor call, member access, ref, null. */
  parseValue() {
    let tok = this.peek();

    if (tok.type === 'ident' && tok.value === 'const') {
      this.next();
      tok = this.peek();
    }

    // adjacent string literals concatenate in Dart
    if (tok.type === 'string') {
      let value = '';
      while (this.peek() && this.peek().type === 'string') value += this.next().value;
      return value;
    }

    if (tok.type === 'number') return this.next().value;

    if (this.atPunct('[')) {
      this.next();
      const items = [];
      while (!this.atPunct(']')) {
        items.push(this.parseValue());
        if (this.atPunct(',')) this.next();
      }
      this.expect(']');
      return items;
    }

    if (tok.type === 'ident') {
      const name = this.next().value;
      if (name === 'null') return null;
      if (name === 'true') return true;
      if (name === 'false') return false;

      // member access: Icons.menu_book_outlined
      if (this.atPunct('.')) {
        let path = name;
        while (this.atPunct('.')) {
          this.next();
          path += '.' + this.next().value;
        }
        return { __member: path };
      }

      // constructor call: GrammarTopic( ... )
      if (this.atPunct('(')) {
        this.next();
        const obj = { __ctor: name };
        const positional = [];
        while (!this.atPunct(')')) {
          if (this.peek().type === 'ident' && this.atPunct(':', 1)) {
            const key = this.next().value;
            this.next(); // ':'
            obj[key] = this.parseValue();
          } else {
            positional.push(this.parseValue());
          }
          if (this.atPunct(',')) this.next();
        }
        this.expect(')');
        if (positional.length) obj.__positional = positional;
        return obj;
      }

      // bare identifier -> reference to another top-level const
      return { __ref: name };
    }

    throw new Error(`Unexpected token ${JSON.stringify(tok)} at ${this.pos}`);
  }
}

/** Find `const List<Type> name = <value>;` declarations, keyed by name. */
export function parseTopLevelConsts(src) {
  const tokens = tokenize(src);
  const out = {};

  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== 'ident' || tokens[i].value !== 'const') continue;

    // Walk forward to the '=' that starts the initializer, tracking generic
    // depth so `List<Chapter>` doesn't confuse us. Bail on '(' or ';', which
    // mean this `const` was a constructor or a field, not a declaration.
    let j = i + 1;
    let name = null;
    let depth = 0;
    while (j < tokens.length) {
      const t = tokens[j];
      if (t.type === 'punct' && t.value === '<') depth++;
      else if (t.type === 'punct' && t.value === '>') depth--;
      else if (t.type === 'punct' && t.value === '=' && depth === 0) break;
      else if (t.type === 'punct' && (t.value === '(' || t.value === ';')) { name = null; break; }
      else if (t.type === 'ident' && depth === 0) name = t.value;
      j++;
    }

    if (!name || j >= tokens.length) continue;

    const parser = new Parser(tokens);
    parser.pos = j + 1; // just past '='
    out[name] = parser.parseValue();
    i = parser.pos;
  }

  return out;
}
