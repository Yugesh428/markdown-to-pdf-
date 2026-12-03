// Rule-based code explainer — no AI, no API key needed.

export interface ExplainResult {
  language: string;
  summary: string;
  steps: string[];
  tips: string[];
}

// ─── Language detection ───────────────────────────────────────────────────────

function detectLanguage(code: string): string {
  const c = code;
  if (/^\s*<[\w!]/.test(c) && /<\/\w+>/.test(c)) return "HTML";
  if (/^\s*SELECT\s+/i.test(c) || /\bFROM\b.*\bWHERE\b/i.test(c) || /\bINSERT INTO\b/i.test(c)) return "SQL";
  if (/\bdef\s+\w+\s*\(/.test(c) || /\bprint\s*\(/.test(c) || /^\s*from\s+\w+\s+import\b/m.test(c)) return "Python";
  if (/public\s+(class|static|void)\s+\w+/.test(c) || /System\.out\.print/.test(c)) return "Java";
  if (/#include\s*<|std::|cout\s*<<|int\s+main\s*\(/.test(c)) return "C++";
  if (/using\s+System|Console\.Write|namespace\s+\w+/.test(c)) return "C#";
  if (/func\s+\w+\s*\(.*\)\s*(->|\{)/.test(c) && /\blet\s+\w+\s*=/.test(c) && !/\bconst\b/.test(c)) return "Swift";
  if (/\bfun\s+\w+\s*\(/.test(c) && /\bval\s+\w+\s*=/.test(c)) return "Kotlin";
  if (/^\s*<\?php/.test(c) || (/\becho\b/.test(c) && /\$\w+/.test(c))) return "PHP";
  if (/\bfn\s+\w+\s*\(/.test(c) && /\blet\s+mut\s+\w+/.test(c)) return "Rust";
  if (/\bpackage\s+main\b/.test(c) || /\bfmt\.Print/.test(c)) return "Go";
  if (/\binterface\b\s+\w+\s*\{/.test(c) && /:\s*(string|number|boolean|void)\b/.test(c)) return "TypeScript";
  if (/\b(const|let|var)\s+\w+\s*=/.test(c) || /=>\s*[\{\(]/.test(c) || /\bconsole\.log\b/.test(c)) return "JavaScript";
  if (/^\s*#/.test(c) && /\becho\b/.test(c)) return "Bash/Shell";
  return "Unknown";
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function count(pattern: RegExp, code: string): number {
  return (code.match(pattern) ?? []).length;
}

function extractNames(pattern: RegExp, code: string): string[] {
  const names: string[] = [];
  let m: RegExpExecArray | null;
  const re = new RegExp(pattern.source, "g");
  while ((m = re.exec(code)) !== null) {
    if (m[1]) names.push(m[1]);
  }
  return [...new Set(names)];
}

function humanList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return `\`${items[0]}\``;
  const last = items[items.length - 1];
  return items.slice(0, -1).map(i => `\`${i}\``).join(", ") + ` and \`${last}\``;
}

// Reserved words to filter out of variable/function names
const RESERVED = new Set([
  "if", "else", "return", "true", "false", "null", "undefined", "this", "self",
  "new", "class", "import", "export", "from", "const", "let", "var", "function",
  "async", "await", "for", "while", "do", "switch", "case", "break", "continue",
  "try", "catch", "finally", "throw", "typeof", "instanceof", "in", "of",
  "default", "static", "public", "private", "protected", "void", "int", "str",
  "print", "console", "document", "window", "module", "require", "useState",
  "useEffect", "useRef", "useCallback", "useMemo", "React", "Component",
]);

// ─── Main explainer ───────────────────────────────────────────────────────────

export function explainCode(code: string): ExplainResult {
  const language = detectLanguage(code);
  const totalLines = code.split("\n").filter(l => l.trim()).length;
  const steps: string[] = [];
  const tips: string[] = [];

  // ── Functions ───────────────────────────────────────────────────────────
  // Use language-specific patterns only to avoid false positives
  let funcNames: string[] = [];

  if (language === "Python") {
    funcNames = extractNames(/^\s*def\s+(\w+)\s*\(/gm, code);
  } else if (language === "Java" || language === "C#") {
    // Only match clear method signatures: "void methodName(" or "String methodName("
    funcNames = extractNames(/(?:public|private|protected|static)\s+(?:static\s+)?\w+\s+(\w+)\s*\(/g, code)
      .filter(n => !RESERVED.has(n));
  } else if (language === "Go") {
    funcNames = extractNames(/^func\s+(\w+)\s*\(/gm, code);
  } else if (language === "Rust") {
    funcNames = extractNames(/^fn\s+(\w+)\s*\(/gm, code);
  } else if (language === "Kotlin") {
    funcNames = extractNames(/^fun\s+(\w+)\s*\(/gm, code);
  } else if (language === "Swift") {
    funcNames = extractNames(/^func\s+(\w+)\s*\(/gm, code);
  } else {
    // JS / TS / unknown — only named function declarations and simple arrow assignments
    funcNames = [
      ...extractNames(/^(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\(/gm, code),
      ...extractNames(/^(?:export\s+)?const\s+(\w+)\s*=\s*(?:async\s*)?\(.*?\)\s*=>/gm, code),
    ].filter(n => !RESERVED.has(n));
  }

  const uniqueFuncs = [...new Set(funcNames)].slice(0, 6);

  if (uniqueFuncs.length > 0) {
    steps.push(
      `**Functions defined:** This code defines ${uniqueFuncs.length} function${uniqueFuncs.length > 1 ? "s" : ""}: ${humanList(uniqueFuncs)}. ` +
      `A function is a reusable block of code — you give it a name and call it whenever you need it.`
    );
  }

  // ── Classes ─────────────────────────────────────────────────────────────
  const classNames = extractNames(/^(?:export\s+)?(?:abstract\s+)?class\s+(\w+)/gm, code)
    .filter(n => !RESERVED.has(n));
  if (classNames.length > 0) {
    steps.push(
      `**Classes:** The code defines ${classNames.length === 1 ? "a class" : "classes"} called ${humanList(classNames)}. ` +
      `A class is like a blueprint — it describes what an object looks like and what it can do.`
    );
  }

  // ── Variables ───────────────────────────────────────────────────────────
  // Only capture clean declaractions: const/let/var x = or Python x =
  let varNames: string[] = [];
  if (language === "Python") {
    varNames = extractNames(/^(\w+)\s*=[^=]/gm, code)
      .filter(n => !RESERVED.has(n) && !/^[A-Z_]+$/.test(n) && n.length > 1);
  } else {
    varNames = extractNames(/(?:const|let|var)\s+(\w+)\s*=/g, code)
      .filter(n => !RESERVED.has(n));
  }
  const uniqueVars = [...new Set(varNames)].slice(0, 5);

  if (uniqueVars.length > 0) {
    steps.push(
      `**Variables:** It stores data in variables like ${humanList(uniqueVars)}. ` +
      `Variables are like labelled boxes — you put a value in and refer to it by name later.`
    );
  }

  // ── Loops ───────────────────────────────────────────────────────────────
  const forCount  = count(/\bfor\b/g, code);
  const whileCount = count(/\bwhile\b/g, code);
  const iterCount  = count(/\.forEach\s*\(|\.map\s*\(|\.filter\s*\(|\.reduce\s*\(/g, code);
  const listCompCount = language === "Python" ? count(/\[.+\bfor\b.+\bin\b/g, code) : 0;

  if (forCount + whileCount + iterCount + listCompCount > 0) {
    const parts: string[] = [];
    if (forCount > 0) parts.push(`${forCount} \`for\` loop${forCount > 1 ? "s" : ""}`);
    if (whileCount > 0) parts.push(`${whileCount} \`while\` loop${whileCount > 1 ? "s" : ""}`);
    if (iterCount > 0) parts.push(`${iterCount} array method${iterCount > 1 ? "s" : ""} (like \`map\`/\`filter\`)`);
    if (listCompCount > 0) parts.push(`${listCompCount} list comprehension${listCompCount > 1 ? "s" : ""}`);
    steps.push(
      `**Loops:** The code repeats actions using ${parts.join(", ")}. ` +
      `Loops let you do the same thing many times without writing the same line over and over.`
    );
  }

  // ── Conditions ──────────────────────────────────────────────────────────
  const ifCount     = count(/\bif\s*[\(:]|\bif\s+\w/g, code);
  const elseCount   = count(/\belse\b/g, code);
  const switchCount = count(/\bswitch\s*\(/g, code);
  const ternaryCount = count(/\?[^:?\n]+:/g, code);

  if (ifCount + switchCount > 0) {
    let msg = `**Conditions:** There ${ifCount === 1 ? "is" : "are"} ${ifCount} \`if\` check${ifCount > 1 ? "s" : ""}`;
    if (elseCount > 0) msg += ` and ${elseCount} \`else\` branch${elseCount > 1 ? "es" : ""}`;
    if (switchCount > 0) msg += ` plus ${switchCount} \`switch\` statement${switchCount > 1 ? "s" : ""}`;
    if (ternaryCount > 0) msg += ` (and ${ternaryCount} shorthand ternary check${ternaryCount > 1 ? "s" : ""})`;
    msg += `. Conditions let the code make decisions — "if this is true, do this, otherwise do that."`;
    steps.push(msg);
  }

  // ── Return statements ───────────────────────────────────────────────────
  const returnCount = count(/\breturn\b/g, code);
  if (returnCount > 0) {
    steps.push(
      `**Return values:** The code uses \`return\` ${returnCount} time${returnCount > 1 ? "s" : ""}. ` +
      `\`return\` sends a result back from a function to wherever it was called.`
    );
  }

  // ── Imports ─────────────────────────────────────────────────────────────
  // Only capture the module path string, not identifier names
  const importModules = [
    ...extractNames(/from\s+['"]([^'"]+)['"]/g, code),
    ...extractNames(/require\s*\(\s*['"]([^'"]+)['"]\s*\)/g, code),
    ...extractNames(/import\s+['"]([^'"]+)['"]/g, code),          // side-effect imports
    ...extractNames(/#include\s*<([^>]+)>/g, code),
    ...extractNames(/^import\s+([\w.]+)/gm, code),                // Python: import os
    ...extractNames(/^from\s+([\w.]+)\s+import/gm, code),         // Python: from os import
  ].filter(m => !RESERVED.has(m)).slice(0, 5);

  if (importModules.length > 0) {
    steps.push(
      `**Imports:** The code pulls in outside tools or libraries: ${humanList(importModules)}. ` +
      `Imports let you use code that someone else already wrote, so you don't start from scratch.`
    );
  }

  // ── Async / promises ────────────────────────────────────────────────────
  const asyncCount   = count(/\basync\b/g, code);
  const awaitCount   = count(/\bawait\b/g, code);
  const promiseCount = count(/\bnew Promise\b|\.then\s*\(|\.catch\s*\(/g, code);
  if (asyncCount + awaitCount + promiseCount > 0) {
    steps.push(
      `**Async code:** This code handles tasks that take time (like fetching data from the internet) ` +
      `using ${asyncCount > 0 ? "`async`/`await`" : "Promises"}. ` +
      `Instead of freezing until the task is done, it waits in the background and continues when ready.`
    );
  }

  // ── Error handling ──────────────────────────────────────────────────────
  const tryCount   = count(/\btry\s*[\{:]/g, code);
  const catchCount = count(/\bcatch\b/g, code);
  if (tryCount + catchCount > 0) {
    steps.push(
      `**Error handling:** The code uses \`try\`/\`catch\` to deal with things going wrong. ` +
      `It tries to run some code, and if something breaks, it catches the error instead of crashing.`
    );
  }

  // ── Constructor ─────────────────────────────────────────────────────────
  if (count(/\bconstructor\s*\(/g, code) > 0) {
    steps.push(
      `**Constructor:** There's a \`constructor\` method — this runs automatically when you create a new object from the class, ` +
      `setting it up with initial values.`
    );
  }

  // ── Recursion ───────────────────────────────────────────────────────────
  // A function is recursive only if it appears inside its own definition body
  for (const name of uniqueFuncs) {
    // Find the function body after its definition line
    const defIndex = code.search(new RegExp(`(?:def|function|func|fn|fun)\\s+${name}\\s*\\(`));
    if (defIndex === -1) continue;
    const body = code.slice(defIndex + name.length + 10); // skip past the def line roughly
    const selfCallPattern = new RegExp(`\\b${name}\\s*\\(`);
    if (selfCallPattern.test(body)) {
      steps.push(
        `**Recursion:** The function \`${name}\` calls itself — this is called recursion. ` +
        `It's a way of solving a problem by breaking it into a smaller version of the same problem, ` +
        `until it hits a simple base case that stops the loop.`
      );
      break;
    }
  }

  // ── SQL-specific ────────────────────────────────────────────────────────
  if (language === "SQL") {
    const tables = extractNames(/\bFROM\s+(\w+)/gi, code);
    const joins  = count(/\bJOIN\b/gi, code);
    if (tables.length > 0) {
      steps.push(`**Tables:** This query reads from the table${tables.length > 1 ? "s" : ""} ${humanList(tables)}.`);
    }
    if (/SELECT\s+\*/i.test(code)) {
      steps.push(`**Columns:** It selects all columns (\`*\` means "give me everything").`);
    }
    if (joins > 0) {
      steps.push(`**Joins:** It combines data from multiple tables using ${joins} JOIN${joins > 1 ? "s" : ""} — think of it like merging two spreadsheets by a matching column.`);
    }
    if (/\bWHERE\b/i.test(code)) {
      steps.push(`**Filter:** The \`WHERE\` clause filters rows — only rows that match the condition are included in the result.`);
    }
    if (/\bORDER BY\b/i.test(code)) {
      steps.push(`**Sorting:** \`ORDER BY\` sorts the results, like sorting a list alphabetically or by date.`);
    }
  }

  // ── HTML-specific ───────────────────────────────────────────────────────
  if (language === "HTML") {
    const tags = [...new Set(extractNames(/<(\w+)[\s\/>]/g, code))]
      .filter(t => !["html", "head", "body", "meta", "link", "script", "style"].includes(t))
      .slice(0, 6);
    if (tags.length > 0) {
      steps.push(`**HTML elements used:** ${humanList(tags)}. Each tag creates a visible or structural piece of the webpage.`);
    }
    if (/\bclass=/.test(code)) steps.push(`**Styling:** Elements use \`class\` attributes — these connect to CSS rules that control how things look.`);
    if (/<form\b/.test(code))  steps.push(`**Form:** There's a \`<form>\` — this collects input from the user (like a login or search box).`);
    if (/<a\s/.test(code))     steps.push(`**Links:** \`<a>\` tags create clickable links to other pages or sections.`);
  }

  // ── Fallback ────────────────────────────────────────────────────────────
  if (steps.length === 0) {
    steps.push("This code runs a series of instructions from top to bottom without any functions, loops, or conditions.");
  }

  // ── Summary ─────────────────────────────────────────────────────────────
  let summary = `This is **${language}** code (${totalLines} lines). `;
  if (uniqueFuncs.length > 0 && classNames.length > 0) {
    summary += `It defines ${classNames.length === 1 ? "a class" : "classes"} (${humanList(classNames)}) containing ${uniqueFuncs.length} function${uniqueFuncs.length > 1 ? "s" : ""}.`;
  } else if (uniqueFuncs.length > 0) {
    summary += `It defines ${uniqueFuncs.length} function${uniqueFuncs.length > 1 ? "s" : ""}: ${humanList(uniqueFuncs)}.`;
  } else if (language === "SQL") {
    summary += "It's a database query that reads or modifies data.";
  } else if (language === "HTML") {
    summary += "It's a webpage structure built with HTML tags.";
  } else {
    summary += "It runs a sequence of instructions to process data or perform a task.";
  }

  // ── Tips ────────────────────────────────────────────────────────────────
  const printCount = count(/\bconsole\.log\b|\bprint\s*\(|System\.out\.print/g, code);
  if (printCount > 3) {
    tips.push(`There are ${printCount} print/log statements — useful while debugging, but usually removed before shipping to production.`);
  }
  const commentCount = count(/\/\/|\/\*|#\s|\"\"\"|\'\'\'/g, code);
  if (commentCount === 0 && totalLines > 10) {
    tips.push("There are no comments in this code. Adding short comments explaining *why* you did something (not just what) makes it much easier to revisit later.");
  }
  if (count(/\bvar\s+\w+/g, code) > 0 && (language === "JavaScript" || language === "TypeScript")) {
    tips.push("`var` is the old way to declare variables. Modern JS/TS uses `const` (for values that don't change) or `let` (for values that do) — they're safer and more predictable.");
  }
  if (awaitCount > 0 && asyncCount === 0) {
    tips.push("`await` is used but the surrounding function isn't marked `async` — this will throw an error. Add `async` before the function keyword.");
  }
  if (count(/[^=!<>]=[^=]/g, code) > 0 && count(/==/g, code) > 0 && (language === "JavaScript" || language === "TypeScript")) {
    tips.push("The code uses `==` for comparison. Prefer `===` (triple equals) in JavaScript — it checks both value and type, avoiding subtle bugs.");
  }

  return { language, summary, steps, tips };
}
