// Terminal Linux simulé (bash simplifié) pour le labo d'ExpAcadémie.
// Système de fichiers en mémoire, droits rwx, jokers, guillemets, variables, redirections, tuyaux, ; && ||.
// Les messages imitent GNU/Linux (en anglais, comme sur les machines du labo).

const SH_USER = 'lea',
  SH_GROUPS = ['lea', 'etudiants'],
  SH_HOST = 'labo';
const SH_MONTHS = [
  'janv.',
  'févr.',
  'mars',
  'avril',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];
let SH_INO = 1000;

class Shell {
  constructor(files = {}) {
    this.root = this.mk('d', '/', 0o755, 'root', 'root');
    this.home = '/home/lea';
    this.cwd = this.home;
    this.old = this.home;
    this.code = 0;
    this.history = [];
    this.env = {
      HOME: this.home,
      USER: SH_USER,
      LOGNAME: SH_USER,
      PATH: '/usr/local/bin:/usr/bin:/bin',
      SHELL: '/bin/bash',
      PWD: this.home,
    };
    const sys = {
      '/bin/': [0o755, 'root'],
      '/usr/': [0o755, 'root'],
      '/usr/bin/': [0o755, 'root'],
      '/dev/': [0o755, 'root'],
      '/proc/': [0o555, 'root'],
      '/media/': [0o755, 'root'],
      '/var/': [0o755, 'root'],
      '/var/log/': [0o755, 'root'],
      '/tmp/': [0o777, 'root'],
      '/root/': [0o700, 'root'],
      '/etc/': [0o755, 'root'],
      '/home/': [0o755, 'root'],
      '/home/lea/': [0o755, 'lea'],
      '/home/sam/': [0o750, 'sam'],
      '/etc/passwd': [
        0o644,
        'root',
        'root:x:0:0:root:/root:/bin/bash\nlea:x:1000:1000:Lea:/home/lea:/bin/bash\nsam:x:1001:1001:Sam:/home/sam:/bin/zsh\n',
      ],
      '/etc/group': [
        0o644,
        'root',
        'root:x:0:\nlea:x:1000:\nsam:x:1001:\netudiants:x:1002:lea,sam\n',
      ],
      '/etc/shadow': [0o640, 'root', 'root:*:20000:0:99999:7:::\n'],
      '/etc/hostname': [0o644, 'root', 'labo\n'],
      '/home/sam/notes.txt': [0o640, 'sam', 'Notes privées de Sam.\n'],
    };
    for (const c of SH_CMDS) {
      sys['/usr/bin/' + c] = [0o755, 'root', '\x7fELF…'];
    }
    for (const [p, [mode, owner, content]] of Object.entries(sys))
      this.put(p, content, mode, owner);
    for (const [p, v] of Object.entries(files)) {
      const abs = p.startsWith('/') ? p : this.home + '/' + p;
      if (v && typeof v === 'object')
        this.put(abs, v.c ?? '', v.mode ?? (abs.endsWith('/') ? 0o755 : 0o644), v.owner || SH_USER);
      else this.put(abs, v ?? '', abs.endsWith('/') ? 0o755 : 0o644, SH_USER);
    }
  }
  mk(type, name, mode, owner = SH_USER, group) {
    return {
      type,
      name,
      mode,
      owner,
      group: group || owner,
      mtime: Date.now(),
      ino: SH_INO++,
      content: '',
      children: type === 'd' ? {} : null,
    };
  }
  // crée un fichier (ou un dossier si le chemin finit par /), avec ses parents
  put(abs, content, mode, owner) {
    const parts = abs.split('/').filter(Boolean),
      isDir = abs.endsWith('/');
    let n = this.root;
    parts.forEach((p, i) => {
      const last = i === parts.length - 1;
      if (!n.children[p])
        n.children[p] =
          last && !isDir
            ? Object.assign(this.mk('f', p, mode, owner), { content })
            : this.mk('d', p, last ? mode : 0o755, last ? owner : n === this.root ? 'root' : owner);
      else if (last)
        Object.assign(n.children[p], { mode, owner, group: owner }, isDir ? {} : { content });
      n = n.children[p];
    });
  }
  norm(p) {
    if (p === '~' || p.startsWith('~/')) p = this.home + p.slice(1);
    const parts = (p.startsWith('/') ? p : this.cwd + '/' + p).split('/'),
      out = [];
    for (const s of parts) {
      if (!s || s === '.') continue;
      if (s === '..') out.pop();
      else out.push(s);
    }
    return '/' + out.join('/');
  }
  get(abs) {
    let n = this.root;
    for (const s of abs.split('/').filter(Boolean)) {
      if (!n || n.type !== 'd') return null;
      n = n.children[s];
    }
    return n || null;
  }
  parentOf(abs) {
    const i = abs.lastIndexOf('/');
    return [this.get(abs.slice(0, i) || '/'), abs.slice(i + 1)];
  }
  can(n, bit) {
    const m =
      n.owner === SH_USER ? n.mode >> 6 : SH_GROUPS.includes(n.group) ? n.mode >> 3 : n.mode;
    return !!(m & bit);
  }
  // accès à un chemin : renvoie [nœud, erreur] (erreur : 'ENOENT', 'ENOTDIR', 'EACCES')
  look(p) {
    const abs = this.norm(p);
    let n = this.root;
    for (const s of abs.split('/').filter(Boolean)) {
      if (n.type !== 'd') return [null, 'ENOTDIR', abs];
      if (!this.can(n, 1)) return [null, 'EACCES', abs];
      n = n.children[s];
      if (!n) return [null, 'ENOENT', abs];
    }
    return [n, null, abs];
  }
  size(n) {
    return n.type === 'd' ? 4096 : new TextEncoder().encode(n.content).length;
  }
  short(abs) {
    return abs === this.home
      ? '~'
      : abs.startsWith(this.home + '/')
        ? '~' + abs.slice(this.home.length)
        : abs;
  }
  prompt() {
    return `${SH_USER}@${SH_HOST}:${this.short(this.cwd)}$ `;
  }

  // ---------- analyse de la ligne de commande ----------
  tokenize(line) {
    const toks = [];
    let i = 0,
      cur = null;
    const push = () => {
      if (cur) {
        toks.push(cur);
        cur = null;
      }
    };
    const w = () => (cur ||= { t: 'w', v: '', g: '', glob: false });
    const add = (s, raw) => {
      const x = w();
      x.v += s;
      x.g += raw ? s : s.replace(/[*?\\[\]]/g, '\\$&');
    };
    const vars = s => {
      const m = s.match(/^\$(\?|\{(\w+)\}|(\w+))/);
      return m ? [m[0], m[1] === '?' ? String(this.code) : (this.env[m[2] || m[3]] ?? '')] : null;
    };
    const OPS = ['&&', '||', '2>>', '2>', '&>', '>>', '>', '<', '|', ';'];
    while (i < line.length) {
      const c = line[i];
      if (c === ' ' || c === '\t') {
        push();
        i++;
        continue;
      }
      if (c === '#' && !cur) break;
      const op = OPS.find(o => line.startsWith(o, i));
      if (op && !(op[0] === '2' && cur)) {
        push();
        toks.push({ t: 'op', v: op });
        i += op.length;
        continue;
      }
      if (c === "'") {
        const j = line.indexOf("'", i + 1);
        if (j < 0) throw new Error("unexpected EOF while looking for matching `'");
        add(line.slice(i + 1, j));
        i = j + 1;
        continue;
      }
      if (c === '"') {
        let j = i + 1,
          s = '';
        while (j < line.length && line[j] !== '"') {
          if (line[j] === '\\' && '"\\$`'.includes(line[j + 1])) {
            s += line[j + 1];
            j += 2;
            continue;
          }
          const v = line[j] === '$' && vars(line.slice(j));
          if (v) {
            s += v[1];
            j += v[0].length;
            continue;
          }
          s += line[j++];
        }
        if (j >= line.length) throw new Error('unexpected EOF while looking for matching `"\'');
        add(s);
        x_quoted(cur);
        i = j + 1;
        continue;
      }
      if (c === '\\') {
        add(line[i + 1] || '');
        i += 2;
        continue;
      }
      if (c === '$') {
        const v = vars(line.slice(i));
        if (v) {
          add(v[1]);
          i += v[0].length;
          continue;
        }
      }
      if (c === '~' && !cur) {
        const m = line.slice(i).match(/^~(\w*)(?=\/|\s|$)/);
        if (m) {
          add(m[1] ? (m[1] === 'root' ? '/root' : '/home/' + m[1]) : this.home);
          i += m[0].length;
          continue;
        }
      }
      add(c, true);
      if (c === '*' || c === '?') cur.glob = true;
      i++;
    }
    push();
    return toks;
    function x_quoted(t) {
      t.q = true;
    }
  }
  parse(toks) {
    const segs = [];
    let cmd = { args: [], redirs: [] },
      pipe = [cmd],
      cond = null;
    const empty = () => !cmd.args.length && !cmd.redirs.length;
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t.t === 'w') cmd.args.push(t);
      else if (t.v === '|') {
        if (empty()) throw new Error("syntax error near unexpected token `|'");
        cmd = { args: [], redirs: [] };
        pipe.push(cmd);
      } else if ([';', '&&', '||'].includes(t.v)) {
        if (empty()) throw new Error(`syntax error near unexpected token \`${t.v}'`);
        segs.push({ pipe, cond });
        cond = t.v;
        cmd = { args: [], redirs: [] };
        pipe = [cmd];
      } else {
        const f = toks[++i];
        if (!f || f.t !== 'w') throw new Error("syntax error near unexpected token `newline'");
        cmd.redirs.push({ op: t.v, f });
      }
    }
    if (!empty()) segs.push({ pipe, cond });
    else if (pipe.length > 1 || cond === '&&' || cond === '||')
      throw new Error('syntax error: unexpected end of file');
    return segs;
  }
  // développement des jokers (* et ?), comme le shell, avant l'exécution
  glob(t) {
    if (!t.glob) return [t.v];
    const segs = t.g.split('/'),
      abs = t.g.startsWith('/'),
      res = [];
    const re = s =>
      new RegExp(
        '^' +
          s.replace(/\\(.)|([.+^${}()|[\]])|(\*)|(\?)/g, (m, e, sp, st, q) =>
            e ? e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : sp ? '\\' + sp : st ? '.*' : '.',
          ) +
          '$',
      );
    const hasGlob = s => /(^|[^\\])[*?]/.test(s),
      unesc = s => s.replace(/\\(.)/g, '$1');
    const walk = (dirAbs, shown, k) => {
      if (k === segs.length) {
        res.push(shown);
        return;
      }
      const s = segs[k],
        next = name => (shown && !shown.endsWith('/') ? shown + '/' : shown) + name;
      if (s === '' && k === 0) return walk('/', '/', k + 1);
      if (!hasGlob(s)) {
        const a = this.norm(dirAbs + '/' + unesc(s));
        if (this.get(a)) walk(a, next(unesc(s)), k + 1);
        return;
      }
      const n = this.get(dirAbs);
      if (!n || n.type !== 'd' || !this.can(n, 4)) return;
      const r = re(s);
      Object.keys(n.children)
        .filter(c => (s.startsWith('.') || !c.startsWith('.')) && r.test(c))
        .sort(shCmp)
        .forEach(c => walk(dirAbs + '/' + c, next(c), k + 1));
    };
    walk(abs ? '/' : this.cwd, '', 0);
    return res.length ? res : [t.v];
  }

  // ---------- exécution ----------
  // découpe la ligne en morceaux séparés par ; && || (hors guillemets) : chacun est analysé juste avant d'être exécuté,
  // pour que $? ou $PWD aient la bonne valeur
  split(line) {
    const parts = [];
    let cur = '',
      q = null,
      cond = null;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) {
        cur += c;
        if (c === q) q = null;
        else if (c === '\\' && q === '"') cur += line[++i] ?? '';
        continue;
      }
      if (c === "'" || c === '"') {
        q = c;
        cur += c;
        continue;
      }
      if (c === '\\') {
        cur += c + (line[++i] ?? '');
        continue;
      }
      const op = line.startsWith('&&', i)
        ? '&&'
        : line.startsWith('||', i)
          ? '||'
          : c === ';'
            ? ';'
            : null;
      if (op) {
        if (!cur.trim()) throw new Error(`syntax error near unexpected token \`${op}'`);
        parts.push({ text: cur, cond });
        cond = op;
        cur = '';
        i += op.length - 1;
        continue;
      }
      cur += c;
    }
    if (q) throw new Error(`unexpected EOF while looking for matching \`${q}'`);
    if (cur.trim()) parts.push({ text: cur, cond });
    else if (cond === '&&' || cond === '||')
      throw new Error('syntax error: unexpected end of file');
    return parts;
  }
  run(line) {
    if (line.trim()) this.history.push(line);
    let out = '',
      parts;
    try {
      parts = this.split(line);
    } catch (e) {
      this.code = 2;
      return { out: `bash: ${e.message}\n` };
    }
    for (const p of parts) {
      if (p.cond === '&&' && this.code !== 0) continue;
      if (p.cond === '||' && this.code === 0) continue;
      let segs;
      try {
        segs = this.parse(this.tokenize(p.text));
      } catch (e) {
        this.code = 2;
        out += `bash: ${e.message}\n`;
        continue;
      }
      for (const s of segs) {
        const r = this.pipeline(s.pipe);
        out += r.out;
        if (r.clear) return { out: '', clear: true };
      }
    }
    return { out };
  }
  pipeline(cmds) {
    let stdin = null,
      out = '',
      clear = false;
    for (let k = 0; k < cmds.length; k++) {
      const c = cmds[k],
        args = c.args.flatMap(t => this.glob(t));
      let input = k ? stdin : null,
        err = '',
        res;
      // les redirections sont mises en place par le shell AVANT de lancer la commande
      const outs = [];
      for (const r of c.redirs) {
        const f = r.f.v;
        if (r.op === '<') {
          const [n, e] = this.look(f);
          if (!n || n.type !== 'f') {
            out += `bash: ${f}: ${e === 'EACCES' ? 'Permission denied' : n ? 'Is a directory' : 'No such file or directory'}\n`;
            this.code = 1;
            return { out };
          }
          input = n.content;
          continue;
        }
        const e = this.writeFile(f, '', r.op.endsWith('>>'));
        if (e) {
          out += `bash: ${f}: ${e}\n`;
          this.code = 1;
          return { out };
        }
        outs.push(r);
      }
      if (!args.length) {
        res = { out: '', err: '', code: 0 };
      } else
        res = this.exec(
          args,
          input ?? '',
          input != null,
          k === cmds.length - 1 && !outs.some(r => r.op !== '2>' && r.op !== '2>>'),
        );
      if (res.clear) clear = true;
      let o = res.out || '',
        e = res.err || '';
      for (const r of outs) {
        const f = r.f.v;
        if (r.op === '>' || r.op === '>>') {
          this.writeFile(f, o, true);
          o = '';
        } else if (r.op === '2>' || r.op === '2>>') {
          this.writeFile(f, e, true);
          e = '';
        } else if (r.op === '&>') {
          this.writeFile(f, o + e, true);
          o = '';
          e = '';
        }
      }
      out += e;
      if (k === cmds.length - 1) out += o;
      else stdin = o;
      this.code = res.code || 0;
    }
    return { out, clear };
  }
  writeFile(p, text, append) {
    const [n, e, abs] = this.look(p);
    if (e && e !== 'ENOENT') return e === 'EACCES' ? 'Permission denied' : 'Not a directory';
    if (n) {
      if (n.type === 'd') return 'Is a directory';
      if (!this.can(n, 2)) return 'Permission denied';
      n.content = append ? n.content + text : text;
      n.mtime = Date.now();
      return null;
    }
    const [dir, name] = this.parentOf(abs);
    if (!dir || dir.type !== 'd') return 'No such file or directory';
    if (!this.can(dir, 2)) return 'Permission denied';
    dir.children[name] = Object.assign(this.mk('f', name, 0o644), {
      content: text,
      group: SH_USER,
    });
    return null;
  }
  exec(args, stdin, piped, tty = false) {
    const [name, ...rest] = args,
      f = SH_IMPL[name];
    if (f) {
      try {
        return f.call(this, rest, stdin, piped, tty) || { out: '' };
      } catch (e) {
        return { err: `${name}: ${e.message}\n`, code: 1 };
      }
    }
    if (SH_UNAVAILABLE.includes(name))
      return {
        err: `${name} : commande non disponible dans ce terminal simulé. Utilise un vrai terminal (Git-Bash ou Linux) pour la tester.\n`,
        code: 127,
      };
    if (name.includes('/')) {
      const [n] = this.look(name);
      return {
        err: `bash: ${name}: ${n ? 'Permission denied (exécution de scripts non simulée)' : 'No such file or directory'}\n`,
        code: 126,
      };
    }
    return { err: `bash: ${name}: command not found\n`, code: 127 };
  }
}
const shCmp = (a, b) =>
  a.replace(/^\./, '').localeCompare(b.replace(/^\./, ''), 'fr', { sensitivity: 'base' }) ||
  a.localeCompare(b);

// ---------- options ----------
// valued : lettres qui prennent une valeur (-n 3, -n3, -t ',')
function shOpts(args, valued = '', cmd = '') {
  const f = new Set(),
    v = {},
    rest = [],
    long = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') {
      rest.push(...args.slice(i + 1));
      break;
    }
    if (a.startsWith('--') && a.length > 2) {
      const [k, val] = a.slice(2).split('=');
      long[k] = val ?? true;
      continue;
    }
    if (a.startsWith('-') && a.length > 1 && !/^-\d/.test(a)) {
      for (let j = 1; j < a.length; j++) {
        const L = a[j];
        if (valued.includes(L)) {
          const val = a.slice(j + 1) || args[++i];
          if (val == null) throw new Error(`option requires an argument -- '${L}'`);
          v[L] = val;
          break;
        }
        f.add(L);
      }
      continue;
    }
    rest.push(a);
  }
  return { f, v, rest, long };
}
const shLines = s => {
  if (!s) return [];
  const l = s.split('\n');
  if (l[l.length - 1] === '') l.pop();
  return l;
};
const shJoin = l => (l.length ? l.join('\n') + '\n' : '');
const shModeStr = n =>
  (n.type === 'd' ? 'd' : '-') +
  [6, 3, 0]
    .map(
      s =>
        ((n.mode >> s) & 4 ? 'r' : '-') +
        ((n.mode >> s) & 2 ? 'w' : '-') +
        ((n.mode >> s) & 1 ? 'x' : '-'),
    )
    .join('');
const shDate = t => {
  const d = new Date(t);
  return `${SH_MONTHS[d.getMonth()].padEnd(5)} ${String(d.getDate()).padStart(2)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const shErrMsg = e =>
  e === 'EACCES'
    ? 'Permission denied'
    : e === 'ENOTDIR'
      ? 'Not a directory'
      : 'No such file or directory';
function shRead(sh, p, cmd) {
  const [n, e] = sh.look(p);
  if (!n) throw new Error(`${p}: ${shErrMsg(e)}`);
  if (n.type === 'd') throw new Error(`${p}: Is a directory`);
  if (!sh.can(n, 4)) throw new Error(`${p}: Permission denied`);
  return n.content;
}
// lit les fichiers (ou l'entrée standard) ; les erreurs vont sur stderr sans arrêter la commande
function shInputs(sh, files, stdin, cmd) {
  if (!files.length) return { list: [{ name: '', text: stdin }], err: '' };
  const list = [],
    errs = [];
  for (const f of files) {
    try {
      list.push({ name: f, text: f === '-' ? stdin : shRead(sh, f, cmd) });
    } catch (e) {
      errs.push(`${cmd}: ${e.message}`);
    }
  }
  return { list, err: shJoin(errs) };
}
function shRange(spec) {
  // "1,3" "2-4" "2-" "-3"
  return spec.split(',').map(p => {
    const [a, b] = p.includes('-') ? p.split('-') : [p, p];
    return [a ? +a : 1, b === '' ? Infinity : +b];
  });
}
function shSet(s) {
  s = s
    .replace(/\[:lower:\]/g, 'a-z')
    .replace(/\[:upper:\]/g, 'A-Z')
    .replace(/\[:digit:\]/g, '0-9')
    .replace(/\[:space:\]/g, ' \t\n')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i + 1] === '-' && s[i + 2]) {
      for (let c = s.charCodeAt(i); c <= s.charCodeAt(i + 2); c++) out += String.fromCharCode(c);
      i += 2;
    } else out += s[i];
  }
  return out;
}
function shSizeTest(spec, bytes) {
  // -size [+-]N[ckMG] (sans unité : blocs de 512 octets, arrondis vers le haut)
  const m = spec.match(/^([+-]?)(\d+)([ckMGb]?)$/);
  if (!m) throw new Error(`invalid -size argument: '${spec}'`);
  const unit = { c: 1, k: 1024, M: 1048576, G: 1073741824, b: 512, '': 512 }[m[3]],
    n = +m[2],
    v = Math.ceil(bytes / unit);
  return m[1] === '+' ? v > n : m[1] === '-' ? v < n : v === n;
}
function shGlobRe(p, i) {
  return new RegExp(
    '^' +
      p
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*')
        .replace(/\?/g, '.') +
      '$',
    i ? 'i' : '',
  );
}

const SH_UNAVAILABLE = [
  'man',
  'info',
  'sudo',
  'su',
  'ssh',
  'git',
  'nano',
  'vi',
  'vim',
  'apt',
  'top',
  'ps',
  'kill',
  'mount',
  'lsblk',
  'fdisk',
  'curl',
  'python',
  'python3',
  'bash',
  'sh',
  'ln',
  'chown',
  'chgrp',
  'adduser',
  'passwd',
  'tar',
];
const SH_IMPL = {
  pwd() {
    return { out: this.cwd + '\n' };
  },
  cd(a) {
    let t = a.filter(x => x !== '--')[0];
    if (a.length > 1) return { err: 'bash: cd: too many arguments\n', code: 1 };
    if (t === undefined || t === '~') t = this.home;
    else if (t === '-') t = this.old;
    const [n, e, abs] = this.look(t);
    if (!n) return { err: `bash: cd: ${a[0]}: ${shErrMsg(e)}\n`, code: 1 };
    if (n.type !== 'd') return { err: `bash: cd: ${a[0]}: Not a directory\n`, code: 1 };
    if (!this.can(n, 1)) return { err: `bash: cd: ${a[0]}: Permission denied\n`, code: 1 };
    this.old = this.cwd;
    this.cwd = abs;
    this.env.PWD = abs;
    this.env.OLDPWD = this.old;
    return { out: a[0] === '-' ? abs + '\n' : '' };
  },
  ls(a, stdin, piped, tty) {
    const o = shOpts(a, '', 'ls'),
      F = o.f;
    if (!tty) F.add('1');
    const sortBy = o.long.sort,
      files = [],
      dirs = [],
      errs = [];
    const order = list => {
      let l = [...list];
      if (F.has('S') || sortBy === 'size')
        l.sort((x, y) => this.size(y.n) - this.size(x.n) || shCmp(x.name, y.name));
      else if (F.has('t') || sortBy === 'time')
        l.sort((x, y) => y.n.mtime - x.n.mtime || shCmp(x.name, y.name));
      else l.sort((x, y) => shCmp(x.name, y.name));
      if (F.has('r')) l.reverse();
      return l;
    };
    const fmt = list => {
      if (!F.has('l'))
        return (
          list.map(x => (F.has('i') ? x.n.ino + ' ' : '') + x.name).join(F.has('1') ? '\n' : '  ') +
          (list.length ? '\n' : '')
        );
      const w = Math.max(1, ...list.map(x => String(this.size(x.n)).length));
      return (
        list
          .map(
            x =>
              `${F.has('i') ? x.n.ino + ' ' : ''}${shModeStr(x.n)} ${x.n.type === 'd' ? 2 + Object.values(x.n.children).filter(c => c.type === 'd').length : 1} ${x.n.owner} ${x.n.group} ${String(this.size(x.n)).padStart(w)} ${shDate(x.n.mtime)} ${x.name}`,
          )
          .join('\n') + (list.length ? '\n' : '')
      );
    };
    const entries = (n, dirAbs) => {
      const l = Object.values(n.children)
        .filter(c => F.has('a') || F.has('A') || !c.name.startsWith('.'))
        .map(c => ({ name: c.name, n: c, abs: dirAbs + '/' + c.name }));
      if (F.has('a'))
        l.push(
          { name: '.', n },
          { name: '..', n: this.get(dirAbs.slice(0, dirAbs.lastIndexOf('/')) || '/') },
        );
      return order(l);
    };
    const total = l =>
      F.has('l')
        ? `total ${l.filter(x => x.name !== '.' && x.name !== '..').reduce((s, x) => s + (x.n.type === 'd' ? 4 : Math.ceil(this.size(x.n) / 4096) * 4), 0)}\n`
        : '';
    const listDir = (n, abs, label) => {
      if (!this.can(n, 4)) {
        errs.push(`ls: cannot open directory '${label}': Permission denied`);
        return '';
      }
      const l = entries(n, abs === '/' ? '' : abs);
      let s = total(l) + fmt(l);
      if (F.has('R'))
        l.filter(x => x.n.type === 'd' && x.name !== '.' && x.name !== '..').forEach(x => {
          const lab = (label.endsWith('/') ? label : label + '/') + x.name;
          s += `\n${lab}:\n` + listDir(x.n, x.abs, lab);
        });
      return s;
    };
    const ops = o.rest.length ? o.rest : ['.'];
    for (const p of ops) {
      const [n, e, abs] = this.look(p);
      if (!n) {
        errs.push(`ls: cannot access '${p}': ${shErrMsg(e)}`);
        continue;
      }
      (n.type === 'd' && !F.has('d') ? dirs : files).push({ name: p, n, abs });
    }
    let out = fmt(order(files));
    const multi = ops.length > 1 || F.has('R');
    order(dirs).forEach((d, i) => {
      out +=
        (i || files.length ? '\n' : '') +
        (multi ? `${d.name}:\n` : '') +
        listDir(d.n, d.abs, d.name);
    });
    return { out, err: shJoin(errs), code: errs.length ? 2 : 0 };
  },
  mkdir(a) {
    const o = shOpts(a, 'm'),
      errs = [];
    for (const p of o.rest) {
      const [n, , abs] = this.look(p);
      if (n) {
        if (!o.f.has('p')) errs.push(`mkdir: cannot create directory '${p}': File exists`);
        continue;
      }
      const parts = abs.split('/').filter(Boolean);
      let cur = '';
      for (let i = 0; i < parts.length; i++) {
        cur += '/' + parts[i];
        if (this.get(cur)) continue;
        if (i < parts.length - 1 && !o.f.has('p')) {
          errs.push(`mkdir: cannot create directory '${p}': No such file or directory`);
          break;
        }
        const [dir, name] = this.parentOf(cur);
        if (!this.can(dir, 2)) {
          errs.push(`mkdir: cannot create directory '${p}': Permission denied`);
          break;
        }
        dir.children[name] = this.mk('d', name, 0o755);
      }
    }
    return { err: shJoin(errs), code: errs.length ? 1 : 0 };
  },
  touch(a) {
    const errs = [];
    for (const p of shOpts(a).rest) {
      const [n, e] = this.look(p);
      if (n) {
        n.mtime = Date.now();
        continue;
      }
      const w = e === 'ENOENT' ? this.writeFile(p, '', true) : shErrMsg(e);
      if (w) errs.push(`touch: cannot touch '${p}': ${w}`);
    }
    return { err: shJoin(errs), code: errs.length ? 1 : 0 };
  },
  rmdir(a) {
    const o = shOpts(a),
      errs = [];
    if (o.f.has('i'))
      return {
        err: "rmdir: invalid option -- 'i'\nTry 'rmdir --help' for more information.\n",
        code: 1,
      };
    for (const p of o.rest) {
      const [n, e, abs] = this.look(p);
      if (!n) {
        errs.push(`rmdir: failed to remove '${p}': ${shErrMsg(e)}`);
        continue;
      }
      if (n.type !== 'd') {
        errs.push(`rmdir: failed to remove '${p}': Not a directory`);
        continue;
      }
      if (Object.keys(n.children).length) {
        errs.push(`rmdir: failed to remove '${p}': Directory not empty`);
        continue;
      }
      const [dir, name] = this.parentOf(abs);
      if (!this.can(dir, 2)) {
        errs.push(`rmdir: failed to remove '${p}': Permission denied`);
        continue;
      }
      delete dir.children[name];
    }
    return { err: shJoin(errs), code: errs.length ? 1 : 0 };
  },
  rm(a) {
    const o = shOpts(a),
      R = o.f.has('r') || o.f.has('R'),
      errs = [],
      outs = [];
    if (!o.rest.length && !o.f.has('f'))
      return { err: "rm: missing operand\nTry 'rm --help' for more information.\n", code: 1 };
    for (const p of o.rest) {
      const [n, e, abs] = this.look(p);
      if (!n) {
        if (!o.f.has('f')) errs.push(`rm: cannot remove '${p}': ${shErrMsg(e)}`);
        continue;
      }
      if (n.type === 'd' && !R) {
        errs.push(`rm: cannot remove '${p}': Is a directory`);
        continue;
      }
      if (abs === '/' || abs === this.home) {
        errs.push(`rm: refusing to remove '${p}' dans ce labo`);
        continue;
      }
      const [dir, name] = this.parentOf(abs);
      if (!this.can(dir, 2)) {
        errs.push(`rm: cannot remove '${p}': Permission denied`);
        continue;
      }
      delete dir.children[name];
      if (o.f.has('v')) outs.push(`removed '${p}'`);
      if (this.cwd === abs || this.cwd.startsWith(abs + '/')) this.cwd = abs; // comme bash : on reste dans un dossier supprimé
    }
    return { out: shJoin(outs), err: shJoin(errs), code: errs.length ? 1 : 0 };
  },
  cp(a) {
    return shCopy.call(this, a, false);
  },
  mv(a) {
    return shCopy.call(this, a, true);
  },
  cat(a, stdin) {
    const o = shOpts(a),
      { list, err } = shInputs(this, o.rest, stdin, 'cat');
    let text = list.map(x => x.text).join(''),
      n = 0;
    if (o.f.has('s')) text = text.replace(/\n{3,}/g, '\n\n');
    if (o.f.has('n') || o.f.has('b'))
      text = shJoin(
        shLines(text).map(l => (o.f.has('b') && !l ? '' : `${String(++n).padStart(6)}\t${l}`)),
      );
    return { out: text, err, code: err ? 1 : 0 };
  },
  less(a, stdin) {
    return SH_IMPL.cat.call(
      this,
      a.filter(x => !x.startsWith('-')),
      stdin,
    );
  },
  more(a, stdin) {
    return SH_IMPL.cat.call(this, a, stdin);
  },
  nl(a, stdin) {
    const { list, err } = shInputs(this, shOpts(a).rest, stdin, 'nl');
    let n = 0;
    return {
      out: shJoin(
        shLines(list.map(x => x.text).join('')).map(l =>
          l ? `${String(++n).padStart(6)}\t${l}` : '',
        ),
      ),
      err,
    };
  },
  head(a, stdin) {
    return shHeadTail.call(this, a, stdin, true);
  },
  tail(a, stdin) {
    return shHeadTail.call(this, a, stdin, false);
  },
  wc(a, stdin) {
    const o = shOpts(a),
      { list, err } = shInputs(this, o.rest, stdin, 'wc');
    let sel = ['l', 'w', 'm', 'c', 'L'].filter(k => o.f.has(k));
    if (!sel.length) sel = ['l', 'w', 'c'];
    const count = t => ({
      l: (t.match(/\n/g) || []).length,
      w: (t.match(/\S+/g) || []).length,
      c: new TextEncoder().encode(t).length,
      m: [...t].length,
      L: Math.max(0, ...t.split('\n').map(x => x.length)),
    });
    const rows = list.map(x => ({ name: x.name, c: count(x.text) }));
    if (rows.length > 1)
      rows.push({
        name: 'total',
        c: Object.fromEntries(sel.map(k => [k, rows.reduce((s, r) => s + r.c[k], 0)])),
      });
    const width = o.rest.length
      ? Math.max(...rows.flatMap(r => sel.map(k => String(r.c[k]).length)))
      : sel.length > 1
        ? 7
        : 1;
    return {
      out: shJoin(
        rows.map(
          r =>
            (sel.length === 1 && !o.rest.length
              ? String(r.c[sel[0]])
              : sel.map(k => String(r.c[k]).padStart(width)).join(' ')) +
            (r.name ? ' ' + r.name : ''),
        ),
      ),
      err,
      code: err ? 1 : 0,
    };
  },
  sort(a, stdin) {
    const o = shOpts(a, 'tko'),
      { list, err } = shInputs(this, o.rest, stdin, 'sort'),
      F = o.f;
    let lines = shLines(list.map(x => x.text).join('')),
      sep = o.v.t;
    const key = l => {
      if (!o.v.k) return l;
      const [from, to] = o.v.k.split(',').map(x => parseInt(x));
      const parts = sep != null ? l.split(sep) : l.trim().split(/\s+/);
      return parts.slice(from - 1, to ? to : undefined).join(sep ?? ' ');
    };
    const num = s => {
      const m = String(s)
        .trim()
        .match(/^-?\d+(\.\d+)?/);
      return m ? +m[0] : 0;
    };
    const hsize = s => {
      const m = String(s)
        .trim()
        .match(/^([\d.,]+)([KMGT]?)/);
      return m ? parseFloat(m[1].replace(',', '.')) * 1024 ** ' KMGT'.indexOf(m[2] || ' ') : 0;
    };
    lines.sort((x, y) => {
      const kx = key(x),
        ky = key(y);
      const c =
        F.has('n') || F.has('g')
          ? num(kx) - num(ky)
          : F.has('h')
            ? hsize(kx) - hsize(ky)
            : kx.localeCompare(ky, 'fr', { sensitivity: 'base' });
      return c || x.localeCompare(y, 'fr');
    });
    if (F.has('r')) lines.reverse();
    if (F.has('u')) lines = lines.filter((l, i) => !i || key(l) !== key(lines[i - 1]));
    if (o.v.o) {
      const e = this.writeFile(o.v.o, shJoin(lines), false);
      return e ? { err: `sort: cannot create '${o.v.o}': ${e}\n`, code: 2 } : { out: '' };
    }
    return { out: shJoin(lines), err, code: err ? 2 : 0 };
  },
  uniq(a, stdin) {
    const o = shOpts(a),
      { list, err } = shInputs(this, o.rest.slice(0, 1), stdin, 'uniq'),
      groups = [];
    shLines(list.map(x => x.text).join('')).forEach(l => {
      const g = groups[groups.length - 1];
      if (g && (o.f.has('i') ? g.l.toLowerCase() === l.toLowerCase() : g.l === l)) g.n++;
      else groups.push({ l, n: 1 });
    });
    const keep = groups.filter(g => (o.f.has('d') ? g.n > 1 : o.f.has('u') ? g.n === 1 : true));
    return {
      out: shJoin(keep.map(g => (o.f.has('c') ? `${String(g.n).padStart(7)} ${g.l}` : g.l))),
      err,
    };
  },
  cut(a, stdin) {
    const o = shOpts(a, 'dfc'),
      { list, err } = shInputs(this, o.rest, stdin, 'cut');
    if (!o.v.f && !o.v.c)
      return { err: 'cut: you must specify a list of bytes, characters, or fields\n', code: 1 };
    const d = o.v.d ?? '\t';
    if (d.length !== 1) return { err: 'cut: the delimiter must be a single character\n', code: 1 };
    const rg = shRange(o.v.f || o.v.c),
      inR = i => rg.some(([x, y]) => i >= x && i <= y);
    return {
      out: shJoin(
        shLines(list.map(x => x.text).join('')).map(l =>
          o.v.c
            ? [...l].filter((_, i) => inR(i + 1)).join('')
            : !l.includes(d)
              ? l
              : l
                  .split(d)
                  .filter((_, i) => inR(i + 1))
                  .join(d),
        ),
      ),
      err,
    };
  },
  grep(a, stdin) {
    const o = shOpts(a, 'e'),
      F = o.f,
      pat = o.v.e ?? o.rest.shift();
    if (pat == null) return { err: 'Usage: grep [OPTION]... PATTERNS [FILE]...\n', code: 2 };
    let src = pat;
    if (!F.has('E'))
      src = src
        .replace(/\\([|(){}+?])/g, '§$1§')
        .replace(/([|(){}+?])/g, '\\$1')
        .replace(/§\\?(.)§/g, '$1');
    if (F.has('w')) src = `(?<![\\p{L}\\d_])(?:${src})(?![\\p{L}\\d_])`;
    let re;
    try {
      re = new RegExp(src, (F.has('i') ? 'i' : '') + 'u');
    } catch {
      return { err: `grep: expression invalide : ${pat}\n`, code: 2 };
    }
    let files = o.rest;
    if (F.has('r') || F.has('R')) {
      const all = [];
      const walk = (p, n) => {
        if (n.type === 'f') all.push(p);
        else Object.values(n.children).forEach(c => walk(p + '/' + c.name, c));
      };
      (files.length ? files : ['.']).forEach(p => {
        const [n] = this.look(p);
        if (n) walk(p.replace(/\/$/, ''), n);
      });
      files = all;
    }
    const { list, err } = shInputs(this, files, stdin, 'grep'),
      many = list.length > 1,
      out = [];
    let found = 0;
    list.forEach(x => {
      let c = 0;
      shLines(x.text).forEach((l, i) => {
        if (re.test(l) !== F.has('v')) {
          c++;
          found++;
          if (!F.has('c') && !F.has('l'))
            out.push((many ? x.name + ':' : '') + (F.has('n') ? i + 1 + ':' : '') + l);
        }
      });
      if (F.has('c')) out.push((many ? x.name + ':' : '') + c);
      if (F.has('l') && c) out.push(x.name);
    });
    return { out: shJoin(out), err, code: err ? 2 : found ? 0 : 1 };
  },
  tr(a, stdin, piped) {
    const o = shOpts(a);
    if (!o.rest.length) return { err: 'tr: missing operand\n', code: 1 };
    const s1 = shSet(o.rest[0]),
      s2 = o.rest[1] != null ? shSet(o.rest[1]) : '';
    let t = stdin;
    if (o.f.has('d')) t = [...t].filter(c => !s1.includes(c)).join('');
    else if (s2)
      t = [...t]
        .map(c => {
          const i = s1.indexOf(c);
          return i < 0 ? c : s2[Math.min(i, s2.length - 1)];
        })
        .join('');
    if (o.f.has('s')) {
      const sq = s2 || s1;
      t = t.replace(/(.)\1+/gs, (m, c) => (sq.includes(c) ? c : m));
    }
    return { out: t };
  },
  find(a) {
    const starts = [];
    let i = 0;
    while (i < a.length && !a[i].startsWith('-') && a[i] !== '!') starts.push(a[i++]);
    if (!starts.length) starts.push('.');
    const tests = [],
      errs = [],
      out = [];
    let maxd = Infinity,
      mind = 0,
      exec = null,
      del = false,
      neg = false;
    for (; i < a.length; i++) {
      const t = a[i],
        v = a[i + 1],
        n0 = neg;
      neg = false;
      const add = fn => tests.push(n0 ? (...x) => !fn(...x) : fn);
      if (t === '!' || t === '-not') {
        neg = true;
        continue;
      }
      if (t === '-name' || t === '-iname') {
        if (v == null) throw new Error(`missing argument to \`${t}'`);
        const r = shGlobRe(v, t === '-iname');
        add((n, name) => r.test(name));
        i++;
      } else if (t === '-type') {
        const ty = v;
        add(n => (ty === 'd') === (n.type === 'd') && 'fd'.includes(ty));
        i++;
      } else if (t === '-size') {
        const s = v;
        add(n => n.type === 'f' && shSizeTest(s, this.size(n)));
        i++;
      } else if (t === '-empty')
        add(n => (n.type === 'd' ? !Object.keys(n.children).length : !this.size(n)));
      else if (t === '-maxdepth') {
        maxd = +v;
        i++;
      } else if (t === '-mindepth') {
        mind = +v;
        i++;
      } else if (t === '-user') {
        const u = v;
        add(n => n.owner === u);
        i++;
      } else if (t === '-perm') {
        const p = parseInt(v, 8);
        add(n => (n.mode & 0o777) === p);
        i++;
      } else if (t === '-delete') del = true;
      else if (t === '-exec') {
        const j = a.indexOf(';', i);
        if (j < 0) throw new Error("missing argument to `-exec'");
        exec = a.slice(i + 1, j);
        i = j;
      } else if (t === '-print') {
      } else throw new Error(`unknown predicate \`${t}'`);
    }
    const hits = [];
    const walk = (p, n, depth) => {
      const name = depth ? p.slice(p.lastIndexOf('/') + 1) : n.name;
      if (depth >= mind && tests.every(fn => fn(n, name))) hits.push([p, n]);
      if (n.type === 'd' && depth < maxd) {
        if (!this.can(n, 4) || !this.can(n, 1)) {
          errs.push(`find: '${p}': Permission denied`);
          return;
        }
        Object.values(n.children).forEach(c =>
          walk((p.endsWith('/') ? p : p + '/') + c.name, c, depth + 1),
        );
      }
    };
    for (const s of starts) {
      const [n, e] = this.look(s);
      if (!n) errs.push(`find: '${s}': ${shErrMsg(e)}`);
      else walk(s, n, 0);
    }
    let extra = '';
    if (exec)
      hits.forEach(([p]) => {
        const r = this.exec(
          exec.map(x => (x === '{}' ? p : x)),
          '',
          false,
        );
        extra += (r.out || '') + (r.err || '');
      });
    else if (del)
      hits.reverse().forEach(([p]) => {
        const [n, , abs] = this.look(p);
        if (n) {
          const [d, nm] = this.parentOf(abs);
          delete d.children[nm];
        }
      });
    else out.push(...hits.map(([p]) => p));
    return { out: shJoin(out) + extra, err: shJoin(errs), code: errs.length ? 1 : 0 };
  },
  chmod(a) {
    const errs = [];
    const args = a.filter(x => x !== '-R' && x !== '-v'),
      R = a.includes('-R');
    const [mode, ...files] = args;
    if (!mode || !files.length)
      return { err: "chmod: missing operand\nTry 'chmod --help' for more information.\n", code: 1 };
    const apply = n => {
      if (/^[0-7]{3,4}$/.test(mode)) {
        n.mode = parseInt(mode, 8) & 0o777;
        return true;
      }
      for (const part of mode.split(',')) {
        const m = part.match(/^([ugoa]*)([+\-=])([rwx]*)$/);
        if (!m) return false;
        const who = (m[1] || 'a').replace('a', 'ugo'),
          bits =
            (m[3].includes('r') ? 4 : 0) |
            (m[3].includes('w') ? 2 : 0) |
            (m[3].includes('x') ? 1 : 0);
        for (const w of new Set(who)) {
          const sh = { u: 6, g: 3, o: 0 }[w],
            mask = 7 << sh,
            b = bits << sh;
          n.mode = m[2] === '+' ? n.mode | b : m[2] === '-' ? n.mode & ~b : (n.mode & ~mask) | b;
        }
      }
      return true;
    };
    for (const p of files) {
      const [n, e] = this.look(p);
      if (!n) {
        errs.push(`chmod: cannot access '${p}': ${shErrMsg(e)}`);
        continue;
      }
      if (n.owner !== SH_USER) {
        errs.push(`chmod: changing permissions of '${p}': Operation not permitted`);
        continue;
      }
      const rec = x => {
        if (!apply(x)) throw new Error(`invalid mode: '${mode}'`);
        if (R && x.type === 'd') Object.values(x.children).forEach(rec);
      };
      rec(n);
    }
    return { err: shJoin(errs), code: errs.length ? 1 : 0 };
  },
  echo(a) {
    let n = false,
      e = false;
    while (a.length && /^-[neE]+$/.test(a[0])) {
      const f = a.shift();
      n ||= f.includes('n');
      e ||= f.includes('e');
    }
    let s = a.join(' ');
    if (e) s = s.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
    return { out: s + (n ? '' : '\n') };
  },
  tree(a) {
    const o = shOpts(a),
      p = o.rest[0] || '.',
      [root, e] = this.look(p);
    if (!root) return { err: `${p} [error opening dir]\n`, code: 2 };
    let d = 0,
      f = 0;
    const lines = [p];
    const walk = (n, pre) => {
      const kids = Object.values(n.children)
        .filter(c => o.f.has('a') || !c.name.startsWith('.'))
        .sort((x, y) => shCmp(x.name, y.name));
      kids.forEach((c, i) => {
        const last = i === kids.length - 1;
        lines.push(pre + (last ? '└── ' : '├── ') + c.name);
        if (c.type === 'd') {
          d++;
          walk(c, pre + (last ? '    ' : '│   '));
        } else f++;
      });
    };
    walk(root, '');
    return {
      out: shJoin(lines) + `\n${d} director${d > 1 ? 'ies' : 'y'}, ${f} file${f > 1 ? 's' : ''}\n`,
    };
  },
  du(a) {
    const o = shOpts(a),
      F = o.f,
      out = [];
    const kb = n =>
      n.type === 'd'
        ? 4 + Object.values(n.children).reduce((s, c) => s + kb(c), 0)
        : Math.ceil(this.size(n) / 4096) * 4;
    const h = k =>
      F.has('h')
        ? k < 1024
          ? (k < 10 ? k.toFixed(1).replace('.', ',') : k) + 'K'
          : (k / 1024).toFixed(1).replace('.', ',') + 'M'
        : String(k);
    for (const p of o.rest.length ? o.rest : ['.']) {
      const [n, e] = this.look(p);
      if (!n) {
        out.push(`du: cannot access '${p}': ${shErrMsg(e)}`);
        continue;
      }
      const walk = (x, q) => {
        if (x.type === 'd') {
          Object.values(x.children).forEach(
            c => (c.type === 'd' || F.has('a')) && !F.has('s') && walk(c, q + '/' + c.name),
          );
        }
        out.push(`${h(kb(x))}\t${q}`);
      };
      if (n.type === 'd' && !F.has('s')) walk(n, p.replace(/\/$/, ''));
      else out.push(`${h(kb(n))}\t${p}`);
    }
    return { out: shJoin(out) };
  },
  file(a) {
    return {
      out: shJoin(
        a.map(p => {
          const [n] = this.look(p);
          return `${p}: ${!n ? 'cannot open' : n.type === 'd' ? 'directory' : !n.content ? 'empty' : /\x7fELF/.test(n.content) ? 'ELF 64-bit LSB executable' : /^#!/.test(n.content) ? 'Bourne-Again shell script, UTF-8 Unicode text executable' : 'UTF-8 Unicode text'}`;
        }),
      ),
    };
  },
  whoami() {
    return { out: SH_USER + '\n' };
  },
  id(a) {
    if (a.includes('-u')) return { out: a.includes('-n') ? 'lea\n' : '1000\n' };
    if (a.includes('-nu') || a.includes('-un')) return { out: 'lea\n' };
    return { out: 'uid=1000(lea) gid=1000(lea) groups=1000(lea),1002(etudiants)\n' };
  },
  groups() {
    return { out: SH_GROUPS.join(' ') + '\n' };
  },
  hostname() {
    return { out: SH_HOST + '\n' };
  },
  uname(a) {
    return { out: a.some(x => /[sr]/.test(x)) ? 'Linux 6.8.0-labo\n' : 'Linux\n' };
  },
  date() {
    return {
      out:
        new Date().toLocaleString('fr-BE', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) + '\n',
    };
  },
  which(a) {
    const r = a.filter(c => SH_CMDS.includes(c) && !SH_BUILTINS.includes(c));
    return { out: shJoin(r.map(c => '/usr/bin/' + c)), code: r.length === a.length ? 0 : 1 };
  },
  type(a) {
    return {
      out: shJoin(
        a.map(c =>
          SH_BUILTINS.includes(c)
            ? `${c} is a shell builtin`
            : SH_CMDS.includes(c)
              ? `${c} is /usr/bin/${c}`
              : `bash: type: ${c}: not found`,
        ),
      ),
    };
  },
  history() {
    return { out: shJoin(this.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`)) };
  },
  clear() {
    return { clear: true };
  },
  true() {
    return { code: 0 };
  },
  false() {
    return { code: 1 };
  },
  help() {
    return {
      out: `Terminal simulé d’ExpAcadémie. Commandes disponibles :
  se repérer   : pwd cd ls tree file which type history clear
  fichiers     : mkdir touch cp mv rm rmdir find chmod du
  lire, filtrer: cat less nl head tail wc sort uniq cut grep tr echo
  infos        : whoami id groups hostname uname date
Le shell gère : chemins absolus et relatifs, ~, jokers * et ?, guillemets, $VAR,
redirections > >> < 2> &>, tuyaux |, et les enchaînements ; && ||.
Raccourcis : ↑ ↓ historique, Tab complétion, Ctrl+L effacer l’écran, Ctrl+C annuler la ligne.
Non simulé : man, sudo, git, ssh, nano, ps, scripts… → utilise un vrai terminal.
`,
    };
  },
};
const SH_BUILTINS = ['cd', 'pwd', 'echo', 'type', 'history', 'help', 'true', 'false'];
const SH_CMDS = Object.keys(SH_IMPL).filter(c => !['help', 'true', 'false', 'history'].includes(c));

function shHeadTail(a, stdin, head) {
  const args = a
    .map((x, i) =>
      a[i - 1] === '-n'
        ? [x]
        : /^-\d+$/.test(x)
          ? ['-n', x.slice(1)]
          : /^\+\d+$/.test(x) && !head
            ? ['-n', x]
            : [x],
    )
    .flat();
  const o = shOpts(args, 'nc'),
    { list, err } = shInputs(this, o.rest, stdin, head ? 'head' : 'tail');
  const spec = o.v.n ?? '10',
    n = parseInt(spec, 10),
    out = [];
  list.forEach((x, i) => {
    const l = shLines(x.text);
    if (list.length > 1) out.push((i ? '\n' : '') + `==> ${x.name} <==`);
    if (head)
      out.push(...(spec.startsWith('-') ? l.slice(0, Math.max(0, l.length + n)) : l.slice(0, n)));
    else
      out.push(
        ...(spec.startsWith('+')
          ? l.slice(Math.max(0, n - 1))
          : l.slice(Math.max(0, l.length - Math.abs(n)))),
      );
  });
  return { out: shJoin(out), err, code: err ? 1 : 0 };
}
function shCopy(a, move) {
  const o = shOpts(a),
    cmd = move ? 'mv' : 'cp',
    R = o.f.has('r') || o.f.has('R') || o.f.has('a');
  if (o.rest.length < 2)
    return {
      err: `${cmd}: missing ${o.rest.length ? "destination file operand after '" + o.rest[0] + "'" : 'file operand'}\n`,
      code: 1,
    };
  const dest = o.rest.pop(),
    [dn, , dabs] = this.look(dest),
    errs = [];
  if (o.rest.length > 1 && (!dn || dn.type !== 'd'))
    return { err: `${cmd}: target '${dest}' is not a directory\n`, code: 1 };
  const clone = n => {
    const c = this.mk(n.type, n.name, n.mode);
    c.content = n.content;
    if (n.type === 'd') for (const [k, v] of Object.entries(n.children)) c.children[k] = clone(v);
    return c;
  };
  for (const src of o.rest) {
    const [sn, e, sabs] = this.look(src);
    if (!sn) {
      errs.push(`${cmd}: cannot stat '${src}': ${shErrMsg(e)}`);
      continue;
    }
    if (sn.type === 'd' && !R && !move) {
      errs.push(`cp: -r not specified; omitting directory '${src}'`);
      continue;
    }
    let tabs = dn && dn.type === 'd' ? dabs + '/' + sabs.slice(sabs.lastIndexOf('/') + 1) : dabs;
    if (tabs === sabs) {
      errs.push(`${cmd}: '${src}' and '${dest}' are the same file`);
      continue;
    }
    if (sn.type === 'd' && (tabs + '/').startsWith(sabs + '/')) {
      errs.push(`${cmd}: cannot ${move ? 'move' : 'copy'} a directory, '${src}', into itself`);
      continue;
    }
    const [tdir, tname] = this.parentOf(tabs),
      existing = tdir?.children[tname];
    if (!tdir || tdir.type !== 'd') {
      errs.push(
        move
          ? `mv: cannot move '${src}' to '${dest}': No such file or directory`
          : `cp: cannot create regular file '${dest}': No such file or directory`,
      );
      continue;
    }
    if (!this.can(tdir, 2)) {
      errs.push(
        `${cmd}: cannot ${move ? 'move' : 'create regular file'} '${dest}': Permission denied`,
      );
      continue;
    }
    if (existing && o.f.has('n')) continue;
    if (existing && existing.type === 'd' && sn.type !== 'd') {
      errs.push(`${cmd}: cannot overwrite directory '${dest}' with non-directory`);
      continue;
    }
    if (move) {
      const [sdir, sname] = this.parentOf(sabs);
      if (!this.can(sdir, 2)) {
        errs.push(`mv: cannot move '${src}': Permission denied`);
        continue;
      }
      delete sdir.children[sname];
      sn.name = tname;
      tdir.children[tname] = sn;
    } else {
      const c = clone(sn);
      c.name = tname;
      tdir.children[tname] = c;
    }
  }
  return { err: shJoin(errs), code: errs.length ? 1 : 0 };
}
