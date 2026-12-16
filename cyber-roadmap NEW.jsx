import { useState, useEffect, useRef, Fragment } from "react";
import {
  Terminal, Circle, CheckCircle2, ChevronDown, ChevronRight,
  ExternalLink, BookOpen, Flame, StickyNote, Download, Target, X, Gauge, Youtube,
} from "lucide-react";

// d: difficulty 1=Easy 2=Medium 3=Hard
// dep: depth — the concrete "you're done when..." line. This is the actual answer to "how deep do I go."
// free: "free" = fully free, no catch. "freemium" = free tier covers this specific resource but the platform has paid tiers elsewhere.
const PHASES = [
  {
    id: 1, code: "P01", title: "Foundations", tagline: "Learn how machines actually talk before you touch anything else.",
    video: { title: "Linux Crash Course — Understanding File & Directory Permissions", url: "https://www.youtube.com/watch?v=4e669hSjaX8" },
    books: [{ title: "The Linux Command Line", author: "William Shotts", note: "free PDF from the author — the one book on this whole roadmap that costs nothing" }],
    topics: [
      { t: "Linux basics — filesystem, permissions, package managers", r: "TryHackMe: Pre Security path", u: "https://tryhackme.com/path/outline/presecurity", d: 1, free: "freemium", more: [{ r: "Linux Journey (free, in-browser lessons)", u: "https://linuxjourney.com/" }, { r: "The Linux Command Line (free PDF)", u: "https://linuxcommand.org/tlcl.php" }], ar: true, dep: "Done when: you can navigate any directory, read/write/execute permissions from memory, install a package without googling the command." },
      { t: "Command line survival", r: "OverTheWire: Bandit (levels 0–10)", u: "https://overthewire.org/wargames/bandit/", d: 1, free: "free", more: [{ r: "Linux Survival (free, runs in your browser)", u: "https://linuxsurvival.com/" }], ar: true, dep: "Done when: you finish levels 0–10 without a walkthrough. Needing hints on 1-2 levels is normal, needing them on all of them means slow down and repeat." },
      { t: "How computers boot & processes work", r: "TryHackMe: Linux Fundamentals rooms", u: "https://tryhackme.com/room/linuxfundamentalspart1", d: 2, free: "freemium", more: [{ r: "Linux Journey (processes and boot lessons)", u: "https://linuxjourney.com/" }, { r: "Arch Wiki: boot process", u: "https://wiki.archlinux.org/title/Arch_boot_process" }], ar: true, dep: "Done when: you can explain power-on to login-prompt out loud, and kill a runaway process without panicking." },
      { t: "Mini project: bash script to log system info", r: "Bash scripting guide (ref only, build it yourself)", u: "https://tryhackme.com/room/bashscripting", d: 2, free: "freemium", more: [{ r: "GNU Bash manual", u: "https://www.gnu.org/software/bash/manual/" }, { r: "TLDP Bash Guide for Beginners (PDF)", u: "http://www.tldp.org/LDP/Bash-Beginners-Guide/Bash-Beginners-Guide.pdf" }], ar: true, dep: "Done when: your script runs with zero errors and actually logs something real — CPU load, disk space, or open ports." },
      { t: "IT fundamentals gut-check — hardware components, connection types, OS-independent troubleshooting", r: "CompTIA A+ objectives (skim only, no need to cert)", u: "https://www.comptia.org/certifications/a", d: 1, free: "free", more: [{ r: "Professor Messer free A+ videos", u: "https://www.professormesser.com/" }], ar: true, dep: "Done when: 2 days max spent here. This is a skim, not a study block — you already know most of it as an IT student." },
      { t: "Try a second CTF platform for variety", r: "VulnHub", u: "https://www.vulnhub.com/", d: 1, free: "free", dep: "Done when: you finish one easy VulnHub box start to finish, even with a writeup open." },
      { t: "Virtualization basics — hypervisor, VM/guest OS concepts (you'll use this to build your Kali VM)", r: "VirtualBox official manual", u: "https://www.virtualbox.org/manual/", d: 1, free: "free", more: [{ r: "Kali Linux docs: virtualization", u: "https://www.kali.org/docs/virtualization/" }], ar: true, dep: "Done when: you can create a VM, take a snapshot, and restore it without instructions open." },
      { t: "Terminal editors — vim and nano, enough to edit configs and scripts over SSH", r: "OpenVim (interactive vim tutorial)", u: "https://www.openvim.com/", d: 1, free: "free", more: [{ r: "GNU nano documentation", u: "https://www.nano-editor.org/docs.php" }], ar: true, dep: "Done when: you can open a file, edit it, save and quit in both vim and nano without looking anything up, and get out of vim when you are stuck in it." },
      { t: "Everyday suites and short-range wireless — MS Office, Google Workspace, iCloud; Wi-Fi, Bluetooth, NFC and infrared basics", r: "Professor Messer free A+ videos", u: "https://www.professormesser.com/", d: 1, free: "free", dep: "Done when: you can say what each suite and each wireless technology is for, and name one security risk of each (Office macros, over-shared links, Bluetooth pairing, NFC relay)." },
    ],
  },
  {
    id: 2, code: "P02", title: "Linux + Scripting", tagline: "Get fluent enough that the terminal stops feeling foreign.",
    subs: ["A · Shell fluency and text processing", "B · Linux administration", "C · Windows, macOS, hardening and OS internals"],
    video: { title: "Learn Bash Scripting by Building Five Programs — freeCodeCamp", url: "https://www.youtube.com/watch?v=TSQ1ed9jFtY" },
    books: [
      { title: "How Linux Works", author: "Brian Ward", note: "3rd edition — optional, paid" },
      { title: "Linux Hardening in Hostile Networks", author: "Kyle Rankin", note: "optional, paid — matches this phase's hardening topic" },
      { title: "📚 UNIX and Linux System Administration Handbook", author: "Nemeth, Snyder, Hein, Whaley, Mackin", note: "FREE — already in your college library. Start reading this when you actually reach this phase, not before." },
    ],
    topics: [
      { t: "Bash scripting — loops, variables, conditionals", r: "TryHackMe: Bash Scripting room", u: "https://tryhackme.com/room/bashscripting", d: 2, free: "freemium", more: [{ r: "GNU Bash manual", u: "https://www.gnu.org/software/bash/manual/" }, { r: "TLDP Bash Guide for Beginners (PDF)", u: "http://www.tldp.org/LDP/Bash-Beginners-Guide/Bash-Beginners-Guide.pdf" }, { r: "TLDP Advanced Bash-Scripting Guide (PDF)", u: "http://www.tldp.org/LDP/abs/abs-guide.pdf" }], ar: true, sub: "A · Shell fluency and text processing", dep: "Done when: you write a script with a loop AND a conditional from scratch, no copy-pasting a template." },
      { t: "OverTheWire Bandit (levels 11–25)", r: "OverTheWire.org", u: "https://overthewire.org/wargames/bandit/", d: 2, free: "free", sub: "A · Shell fluency and text processing", dep: "Done when: you've solo-solved through at least level 20. Past that, diminishing returns for this stage — move on." },
      { t: "Windows fundamentals — registry, services, PowerShell basics", r: "TryHackMe: Windows Fundamentals 1", u: "https://tryhackme.com/room/windowsfundamentals1xbx", d: 1, free: "freemium", more: [{ r: "Microsoft Learn: PowerShell learning path", u: "https://learn.microsoft.com/en-us/learn/paths/powershell/" }, { r: "Professor Messer free A+ Core 2 videos (Windows)", u: "https://www.professormesser.com/" }], ar: true, sub: "C · Windows, macOS, hardening and OS internals", dep: "Done when: you can navigate Windows via PowerShell as comfortably as you would via GUI." },
      { t: "Cron jobs, users/groups, systemd", r: "TryHackMe: Linux Fundamentals part 3", u: "https://tryhackme.com/room/linuxfundamentalspart3", d: 2, free: "freemium", more: [{ r: "Arch Wiki: systemd", u: "https://wiki.archlinux.org/title/Systemd" }, { r: "Arch Wiki: cron", u: "https://wiki.archlinux.org/title/Cron" }, { r: "Linux Journey", u: "https://linuxjourney.com/" }], ar: true, sub: "B · Linux administration", dep: "Done when: you've scheduled a real cron job yourself and can explain what systemd is managing on boot." },
      { t: "macOS + deeper Windows install/config — CRUD on files, permissions across all three OSes", r: "Microsoft Learn: Windows fundamentals", u: "https://learn.microsoft.com/en-us/training/browse/?products=windows", d: 2, free: "free", more: [{ r: "Apple Platform Security guide", u: "https://support.apple.com/guide/security/welcome/web" }], sub: "C · Windows, macOS, hardening and OS internals", dep: "Done when: you know where user permissions and installed software live on all 3 OSes. Orientation, not mastery." },
      { t: "OS hardening — patching, permissions review, disabling unnecessary services", r: "CIS Benchmarks", u: "https://www.cisecurity.org/cis-benchmarks", d: 2, free: "free", more: [{ r: "Lynis (free security audit tool)", u: "https://cisofy.com/lynis/" }], sub: "C · Windows, macOS, hardening and OS internals", dep: "Done when: you've hardened one of your own VMs using a real CIS benchmark checklist and can list what you changed." },
      { t: "OS internals for security — processes and threads, scheduling, virtual memory and paging, file systems, system calls (fork, exec)", r: "Operating Systems: Three Easy Pieces (free online textbook)", u: "https://pages.cs.wisc.edu/~remzi/OSTEP/", d: 3, free: "free", more: [{ r: "Linux man pages (system calls, section 2)", u: "https://man7.org/linux/man-pages/" }], sub: "C · Windows, macOS, hardening and OS internals", dep: "Done when: you can explain how a process gets memory, what a system call is, and what fork and exec do. Privilege escalation, process injection and memory forensics all build on this, and an operating systems course covers the same ground." },
      { t: "Text processing for log analysis — pipes, redirects, grep, awk, sed, cut, sort, uniq, wc, tr, tee, join, paste, head, tail", r: "GNU Coreutils manual", u: "https://www.gnu.org/software/coreutils/manual/", d: 2, free: "free", more: [{ r: "GNU grep manual", u: "https://www.gnu.org/software/grep/manual/" }, { r: "GNU awk user's guide", u: "https://www.gnu.org/software/gawk/manual/" }, { r: "GNU sed manual", u: "https://www.gnu.org/software/sed/manual/" }, { r: "Linux Journey", u: "https://linuxjourney.com/" }], sub: "A · Shell fluency and text processing", ar: true, dep: "Done when: given a large authentication log you can count failed logins per IP address and list the top 10 offenders in a single pipeline, with no tutorial open. This is the everyday skill behind log analysis." },
      { t: "Regular expressions — grep -E, sed and awk patterns, and how they power detection rules", r: "RegexOne (interactive lessons)", u: "https://regexone.com/", d: 2, free: "free", more: [{ r: "regex101 (test and explain patterns)", u: "https://regex101.com/" }], sub: "A · Shell fluency and text processing", ar: true, dep: "Done when: you can write a pattern that pulls IPv4 addresses, timestamps and email addresses out of a log file, and explain where it could over-match." },
      { t: "Bash scripting depth — arrays and associative arrays, functions and scope, script arguments, exit codes, here documents, string manipulation, arithmetic", r: "GNU Bash manual", u: "https://www.gnu.org/software/bash/manual/", d: 2, free: "free", more: [{ r: "Greg's Wiki: BashGuide", u: "https://mywiki.wooledge.org/BashGuide" }, { r: "TLDP Advanced Bash-Scripting Guide (PDF)", u: "http://www.tldp.org/LDP/abs/abs-guide.pdf" }], sub: "A · Shell fluency and text processing", dep: "Done when: you can write a script of about 40 lines that takes arguments, validates them, uses a function and an array, and returns meaningful exit codes." },
      { t: "Bash error handling and debugging — set -euo pipefail, trap, error logging, set -x, bash -n, ShellCheck", r: "ShellCheck", u: "https://www.shellcheck.net/", d: 2, free: "free", more: [{ r: "Bash Pitfalls", u: "https://mywiki.wooledge.org/BashPitfalls" }], sub: "A · Shell fluency and text processing", dep: "Done when: ShellCheck reports no warnings on your scripts and at least one script cleans up after itself with trap." },
      { t: "Server health review from the shell — uptime and load, memory and disk, running services, authentication logs; ps, top, free, df, du, iostat, vmstat", r: "Linux man pages (man7.org)", u: "https://man7.org/linux/man-pages/", d: 2, free: "free", more: [{ r: "Arch Wiki: systemd journal", u: "https://wiki.archlinux.org/title/Systemd/Journal" }, { r: "Linux Journey", u: "https://linuxjourney.com/" }], sub: "B · Linux administration", ar: true, dep: "Done when: you can check a server's health from the shell: who logged in, what is running, what is using memory and disk, and what failed recently." },
      { t: "Process management in depth — foreground and background jobs, nohup, signals, priorities, forking", r: "Linux Journey", u: "https://linuxjourney.com/", d: 2, free: "free", more: [{ r: "man7: signal(7)", u: "https://man7.org/linux/man-pages/man7/signal.7.html" }], sub: "B · Linux administration", dep: "Done when: you can run a job in the background, find it, change its priority and stop it with the right signal, and explain the difference between SIGTERM and SIGKILL." },
      { t: "Disks, filesystems and storage — inodes, mounts, swap, adding disks, LVM", r: "Arch Wiki: file systems", u: "https://wiki.archlinux.org/title/File_systems", d: 2, free: "free", more: [{ r: "Arch Wiki: LVM", u: "https://wiki.archlinux.org/title/LVM" }, { r: "Linux Journey", u: "https://linuxjourney.com/" }], sub: "B · Linux administration", dep: "Done when: you can explain inodes, mount a disk, create a swap file and describe what LVM adds. Forensics depends on understanding how data sits on disk." },
      { t: "Package management and software sources — apt, dnf and yum, snap, repositories, Homebrew", r: "Debian Reference manual", u: "https://www.debian.org/doc/manuals/debian-reference/", d: 1, free: "free", sub: "B · Linux administration", dep: "Done when: you can install, remove, upgrade and list packages with apt or dnf, add a repository, and explain why unsigned repositories are a risk." },
      { t: "Archiving, compression and scheduling — tar, gzip, bzip2, xz, zip, cron, at, systemd timers", r: "GNU tar manual", u: "https://www.gnu.org/software/tar/manual/", d: 1, free: "free", more: [{ r: "Arch Wiki: systemd timers", u: "https://wiki.archlinux.org/title/Systemd/Timers" }, { r: "Arch Wiki: cron", u: "https://wiki.archlinux.org/title/Cron" }], sub: "B · Linux administration", dep: "Done when: you can create and extract tar.gz and zip archives, and schedule the same job with cron and with a systemd timer." },
      { t: "Networking from the shell — ip, ss, ping, traceroute, curl, wget, ssh, scp, rsync, netfilter basics", r: "Linux man pages (man7.org)", u: "https://man7.org/linux/man-pages/", d: 2, free: "free", more: [{ r: "OpenSSH manual pages", u: "https://www.openssh.com/manual.html" }, { r: "Arch Wiki: nftables", u: "https://wiki.archlinux.org/title/Nftables" }, { r: "curl documentation", u: "https://curl.se/docs/" }], sub: "B · Linux administration", ar: true, dep: "Done when: you can inspect interfaces, routes and open sockets, fetch a URL with curl, copy files with scp and rsync, and open an SSH session using key authentication." },
      { t: "Containers and Docker basics — namespaces, cgroups, ulimits, images and containers, Docker security", r: "Docker docs: Get started", u: "https://docs.docker.com/get-started/", d: 2, free: "free", more: [{ r: "Docker security", u: "https://docs.docker.com/engine/security/" }], sub: "B · Linux administration", dep: "Done when: you can run a container, explain what namespaces and cgroups isolate, and name three Docker security settings (non-root user, read-only filesystem, dropped capabilities)." },
      { t: "Shell families and portability — bash, zsh, dash, fish, ksh, PowerShell and cmd", r: "PowerShell documentation", u: "https://learn.microsoft.com/en-us/powershell/", d: 1, free: "free", more: [{ r: "zsh documentation", u: "https://zsh.sourceforge.io/Doc/" }, { r: "fish documentation", u: "https://fishshell.com/docs/current/" }], sub: "A · Shell fluency and text processing", dep: "Done when: you know which shell your scripts target and what breaks when you move a bash script to dash or PowerShell." },
      { t: "Windows internals and administration — processes and services, registry, users and groups, NTFS and share permissions, Group Policy, Sysinternals tools, built-in logging", r: "Microsoft Learn: Sysinternals", u: "https://learn.microsoft.com/en-us/sysinternals/", d: 3, free: "free", more: [{ r: "Microsoft Learn: Windows security", u: "https://learn.microsoft.com/en-us/windows/security/" }, { r: "PowerShell documentation", u: "https://learn.microsoft.com/en-us/powershell/" }], sub: "C · Windows, macOS, hardening and OS internals", ar: true, dep: "Done when: on a lab Windows machine you can list running processes and their parents with Sysinternals, find an autorun entry in the registry, read a file's NTFS permissions, and find the event log entry for a failed logon." },
    ],
  },
  {
    id: 3, code: "P03", title: "Networking Deep", tagline: "You can't secure what you don't understand.",
    subs: ["A · Models, addressing and core protocols", "B · Devices, design and traffic flow", "C · Analysis tools and secure protocols", "D · Routing, switching and wireless depth"],
    video: { title: "Complete TCP/IP Networking Full Course — OSI Model, Subnetting, Routing", url: "https://www.youtube.com/playlist?list=PLEoK7C0HvDQnkx_yBfuFCvF7ecfCKiWA_" },
    books: [{ title: "CompTIA Network+ All-in-One Exam Guide (N10-008)", author: "Mike Meyers & Scott Jernigan", note: "optional, paid — 8th edition, covers this whole phase's terminology in depth" }],
    topics: [
      { t: "OSI & TCP/IP models and how a packet travels end to end", r: "TryHackMe: Network Fundamentals", u: "https://tryhackme.com/module/network-fundamentals", d: 1, free: "freemium", more: [{ r: "Professor Messer free Network+ videos", u: "https://www.professormesser.com/" }, { r: "Cisco Networking Academy (free courses)", u: "https://www.netacad.com/" }], sub: "A · Models, addressing and core protocols", ar: true, dep: "Done when: you can recite all 7 OSI layers and explain what happens at each one when a webpage loads." },
      { t: "Subnetting and IP addressing — by hand until it's boring; CIDR, loopback, default gateway, public vs private IP", r: "Subnetting Practice", u: "https://subnettingpractice.com/", d: 2, free: "free", sub: "A · Models, addressing and core protocols", ar: true, more: [{ r: "Cloudflare Learning: CIDR blocks", u: "https://www.cloudflare.com/learning/network-layer/what-is-a-cidr-block/" }], dep: "Done when: you solve subnetting problems in under 60 seconds each, consistently, no calculator." },
      { t: "Packet capture & analysis", r: "Wireshark download + docs", u: "https://www.wireshark.org/docs/", d: 2, free: "free", more: [{ r: "Wireshark User's Guide", u: "https://www.wireshark.org/docs/wsug_html_chunked/" }, { r: "Malware-Traffic-Analysis.net (free PCAP exercises)", u: "https://www.malware-traffic-analysis.net/" }], sub: "C · Analysis tools and secure protocols", ar: true, dep: "Done when: you capture your own home traffic and identify at least 3 different protocols in it, unaided." },
      { t: "DNS, DHCP, ARP deep dive", r: "Professor Messer Network+ (YouTube)", u: "https://www.youtube.com/c/professormesser", d: 2, free: "free", more: [{ r: "Cloudflare Learning: What is DNS", u: "https://www.cloudflare.com/learning/dns/what-is-dns/" }], sub: "A · Models, addressing and core protocols", ar: true, dep: "Done when: you can explain the DNS lookup process and DHCP handshake step by step from memory." },
      { t: "Core terminology — VLAN, DMZ, NAT, VPN, LAN/WAN/MAN/WLAN, router vs switch", r: "Cisco Networking Basics", u: "https://www.cisco.com/c/en/us/solutions/small-business/resource-center/networking/networking-basics.html", d: 1, free: "free", sub: "A · Models, addressing and core protocols", ar: true, dep: "Done when: you can define each term in one plain sentence without looking it up." },
      { t: "Authentication methods — Kerberos, RADIUS, LDAP, SSO, certificates", r: "Cloudflare Learning: What is SSO", u: "https://www.cloudflare.com/learning/access-management/what-is-sso/", d: 2, free: "free", more: [{ r: "Professor Messer Security+ course (covers Kerberos, RADIUS, LDAP)", u: "https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/sy0-701-comptia-security-plus-course/" }], sub: "C · Analysis tools and secure protocols", ar: true, dep: "Done when: you know when you'd use LDAP vs SSO vs local auth in a real design — conceptual is enough here, not implementation." },
      { t: "Troubleshooting tools — nslookup, netstat, ping, dig, arp, route, tracert, tcpdump, ipconfig", r: "tcpdump official docs", u: "https://www.tcpdump.org/", d: 2, free: "free", more: [{ r: "Linux man pages (man7.org)", u: "https://man7.org/linux/man-pages/" }], sub: "C · Analysis tools and secure protocols", ar: true, dep: "Done when: you can diagnose 'why can't I reach this host' using at least 3 of these tools with no tutorial open." },
      { t: "Common ports/protocols, SSL vs TLS basics", r: "Cloudflare Learning: What is SSL", u: "https://www.cloudflare.com/learning/ssl/what-is-ssl/", d: 1, free: "free", more: [{ r: "IANA port number registry", u: "https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml" }, { r: "The Illustrated TLS 1.3 Connection", u: "https://tls13.xargs.org/" }], sub: "A · Models, addressing and core protocols", ar: true, dep: "Done when: you know the top 15 common ports from memory and can explain the TLS handshake at a high level." },
      { t: "Next-gen firewall concepts — how NGFWs differ from traditional firewalls (App-ID, User-ID, Content-ID)", r: "Palo Alto Networks Cybersecurity Academy (free)", u: "https://www.coursera.org/partners/palo-alto-networks", d: 2, free: "free", more: [{ r: "Palo Alto Networks Cyberpedia", u: "https://www.paloaltonetworks.com/cyberpedia" }], sub: "B · Devices, design and traffic flow", ar: true, dep: "Done when: you can explain what makes a firewall 'next-gen' instead of just repeating the marketing term. This targets PANW's own product line specifically." },
      { t: "Routing, switching, load balancing & IP address management (IPAM) — how traffic actually moves through an enterprise network", r: "Cisco Networking Academy (free self-paced courses)", u: "https://www.netacad.com/", d: 2, free: "free", more: [{ r: "Jeremy's IT Lab (free CCNA course)", u: "https://www.jeremysitlab.com/" }, { r: "Cloudflare Learning: What is load balancing", u: "https://www.cloudflare.com/learning/performance/what-is-load-balancing/" }], sub: "B · Devices, design and traffic flow", ar: true, dep: "Done when: you can explain how a packet gets from a laptop to a server across a router and a switch, what a load balancer does, and what IPAM is for. Cisco's 2025 new-grad security posting lists all of these." },
      { t: "IPv6 basics — addressing, neighbor discovery, and how its security picture differs from IPv4", r: "Cloudflare Learning: What is IPv6", u: "https://www.cloudflare.com/learning/network-layer/what-is-ipv6/", d: 2, free: "free", sub: "A · Models, addressing and core protocols", dep: "Done when: you can write an IPv6 address in short form, explain why NAT is not the default and that neighbor discovery replaces ARP, and name one IPv6 attack surface such as rogue router advertisements. The Mumbai University Computer Network syllabus lists IPv6." },
      { t: "Enterprise network design — hierarchical layers, segmentation, DMZ, redundancy, where firewalls and IDS sensors sit", r: "Cisco Networking Academy (free courses)", u: "https://www.netacad.com/", d: 2, free: "free", more: [{ r: "Jeremy's IT Lab (free CCNA course)", u: "https://www.jeremysitlab.com/" }], sub: "B · Devices, design and traffic flow", dep: "Done when: you can sketch a small enterprise network with segments, a DMZ and a redundant uplink, and say where you'd place a firewall and an IDS sensor. Mumbai University lists Enterprise Network Design as a Semester VI course." },
      { t: "IP terminology & addressing — CIDR, loopback, default gateway, public vs private IP", r: "Cloudflare Learning: CIDR blocks", u: "https://www.cloudflare.com/learning/network-layer/what-is-a-cidr-block/", d: 1, free: "free", sub: "A · Models, addressing and core protocols", hide: true, dep: "Done when: you can convert a CIDR block to a usable IP range in your head." },
      { t: "Secure vs insecure protocols — FTP vs SFTP, IPSEC, DNSSEC, LDAPS, S/MIME", r: "Cloudflare Learning Center", u: "https://www.cloudflare.com/learning/", d: 2, free: "free", more: [{ r: "Cloudflare Learning: What is IPsec", u: "https://www.cloudflare.com/learning/network-layer/what-is-ipsec/" }], sub: "C · Analysis tools and secure protocols", ar: true, dep: "Done when: you can name the secure replacement for FTP, Telnet, and HTTP without hesitating." },
      { t: "Routing protocols and WANs — static vs dynamic routing, OSPF, RIP, EIGRP, BGP, MPLS", r: "Cloudflare Learning: What is BGP", u: "https://www.cloudflare.com/learning/security/glossary/what-is-bgp/", d: 3, free: "free", more: [{ r: "Jeremy's IT Lab (free CCNA course)", u: "https://www.jeremysitlab.com/" }, { r: "Cisco Networking Academy", u: "https://www.netacad.com/" }], sub: "D · Routing, switching and wireless depth", dep: "Done when: you can explain how a router picks a path, how OSPF differs from BGP, and why a BGP mistake can take parts of the internet offline." },
      { t: "Switching in depth — VLANs, trunking, STP, link aggregation, MAC address tables", r: "Jeremy's IT Lab (free CCNA course)", u: "https://www.jeremysitlab.com/", d: 2, free: "free", more: [{ r: "Cisco Networking Academy", u: "https://www.netacad.com/" }], sub: "D · Routing, switching and wireless depth", dep: "Done when: you can configure two VLANs and a trunk in Packet Tracer, explain what STP prevents, and read a MAC address table. VLAN hopping in P10 builds on this." },
      { t: "Wireless networking — Wi-Fi standards, access points and controllers, Bluetooth, hotspots and tethering, mobile networks", r: "Wi-Fi Alliance: Discover Wi-Fi", u: "https://www.wi-fi.org/discover-wi-fi", d: 2, free: "free", more: [{ r: "Cisco Networking Academy", u: "https://www.netacad.com/" }], sub: "D · Routing, switching and wireless depth", dep: "Done when: you can compare Wi-Fi standards, explain what a wireless controller does, and describe how Bluetooth pairing and mobile networks differ from Wi-Fi." },
      { t: "VPN types — IPsec vs SSL VPN, site-to-site vs remote access", r: "Cloudflare Learning: What is a VPN", u: "https://www.cloudflare.com/learning/access-management/what-is-a-vpn/", d: 2, free: "free", more: [{ r: "Cloudflare Learning: What is IPsec", u: "https://www.cloudflare.com/learning/network-layer/what-is-ipsec/" }], sub: "C · Analysis tools and secure protocols", dep: "Done when: you can explain IPsec vs SSL VPN and site-to-site vs remote access, and choose one for a given scenario." },
      { t: "Traffic shaping, QoS and load-balancing algorithms — round robin, least connections, failover", r: "Jeremy's IT Lab (free CCNA course)", u: "https://www.jeremysitlab.com/", d: 2, free: "free", more: [{ r: "Cloudflare Learning: What is load balancing", u: "https://www.cloudflare.com/learning/performance/what-is-load-balancing/" }], sub: "D · Routing, switching and wireless depth", dep: "Done when: you can explain why voice traffic gets priority, what traffic shaping does, and how round robin and least connections spread load." },
      { t: "Firewall types — packet filtering, stateful inspection, next-generation, proxy, circuit-level gateway, web application firewall", r: "Cloudflare Learning: What is a WAF", u: "https://www.cloudflare.com/learning/ddos/glossary/web-application-firewall-waf/", d: 2, free: "free", more: [{ r: "Palo Alto Networks Cyberpedia", u: "https://www.paloaltonetworks.com/cyberpedia" }], sub: "B · Devices, design and traffic flow", ar: true, dep: "Done when: you can place the six firewall types on a layer diagram and say what each can and cannot see." },
      { t: "Network types, topologies and performance terms — LAN, MAN, PAN, WAN, SAN, NAS; star, ring, mesh, bus; client-server vs peer-to-peer; latency, bandwidth, throughput; NTP and IPAM", r: "Cisco Networking Basics", u: "https://www.cisco.com/c/en/us/solutions/small-business/resource-center/networking/networking-basics.html", d: 1, free: "free", more: [{ r: "Professor Messer free Network+ videos", u: "https://www.professormesser.com/" }], sub: "A · Models, addressing and core protocols", dep: "Done when: you can sort LAN, MAN, PAN, WAN, SAN and NAS, draw the four topologies, and explain latency, bandwidth and throughput with one example each." },
    ],
  },
  {
    id: 4, code: "P04", title: "Security Core", tagline: "The theory that every other phase depends on.",
    subs: ["A · Foundations and attacks", "B · Cryptography", "C · Frameworks, standards and risk", "D · AI security and certification"],
    video: { title: "Professor Messer — full SY0-701 Security+ video course", url: "https://www.youtube.com/c/professormesser" },
    books: [
      { title: "CompTIA Security+ Get Certified Get Ahead (SY0-701)", author: "Darril Gibson", note: "optional, paid — direct, exam-aligned" },
      { title: "📚 Computer Security: Principles and Practice", author: "Stallings & Brown", note: "FREE — already in your college library. Start reading this when you actually reach this phase, not before." },
      { title: "📚 Information Security: Principles and Practice", author: "Stamp", note: "FREE — already in your college library, same section." },
      { title: "📚 Cryptography and Network Security", author: "Kahate", note: "FREE — pull this out specifically for this phase's cryptography topic." },
    ],
    topics: [
      { t: "CIA triad, threat modeling, risk basics", r: "Professor Messer Security+ full course", u: "https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/sy0-701-comptia-security-plus-course/", d: 1, free: "free", sub: "A · Foundations and attacks", ar: true, dep: "Done when: you can explain CIA triad with a real-world example for each letter, not just the definition." },
      { t: "Cryptography fundamentals — hashing, symmetric/asymmetric, salting, PKI, public/private keys", r: "Crypto101 (free ebook)", u: "https://www.crypto101.io/", d: 2, free: "free", more: [{ r: "Khan Academy: Cryptography", u: "https://www.khanacademy.org/computing/computer-science/cryptography" }, { r: "Cryptopals (hands-on crypto challenges)", u: "https://cryptopals.com/" }], sub: "B · Cryptography", ar: true, dep: "Done when: you can explain why passwords are hashed AND salted, and the difference between symmetric and asymmetric encryption, to a non-technical friend." },
      { t: "Post-quantum cryptography basics — why RSA and elliptic-curve crypto are being retired, and what ML-KEM and ML-DSA replace", r: "NIST Post-Quantum Cryptography project (official, free)", u: "https://csrc.nist.gov/projects/post-quantum-cryptography/publications", d: 2, free: "free", sub: "B · Cryptography", dep: "Done when: you can explain which of RSA, ECDH and ECDSA are quantum-vulnerable and what FIPS 203 (ML-KEM) and FIPS 204 (ML-DSA) are for. NIST finalized those in August 2024. Its IR 8547 proposes deprecating RSA and ECC after 2030 and disallowing them after 2035, but NIST still lists it as a draft, so treat the dates as proposals." },
      { t: "Common attack types — phishing, malware, social engineering", r: "OWASP.org docs", u: "https://owasp.org/", d: 1, free: "free", sub: "A · Foundations and attacks", hide: true, dep: "Done when: you can name 5 attack types and give one real defense for each." },
      { t: "Security+ practice questions (don't take exam yet)", r: "Professor Messer SY0-701 free course hub", u: "https://www.professormesser.com/sy0-701-certification-course/", d: 2, free: "free", more: [{ r: "Professor Messer Security+ pop quizzes (free, on his site)", u: "https://www.professormesser.com/" }], sub: "D · AI security and certification", ar: true, dep: "Done when: you're scoring consistently well on free practice questions (80% is my suggested bar, not an official one). The exam itself costs money. SY0-701 launched in November 2023 and CompTIA typically retires versions after about three years, so check the current exam code on CompTIA's site before you rely on this course." },
      { t: "Frameworks — MITRE ATT&CK, Diamond Model, Cyber Kill Chain", r: "MITRE ATT&CK", u: "https://attack.mitre.org/", d: 2, free: "free", more: [{ r: "Lockheed Martin Cyber Kill Chain", u: "https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html" }], sub: "C · Frameworks, standards and risk", ar: true, dep: "Intro level. Done when: you can map one real attack (even from a news article) onto the Kill Chain stages yourself. The deeper ATT&CK, kill chain and defensive-framework topics come in P10." },
      { t: "Standards overview — NIST CSF, ISO 27001, CIS Controls, RMF", r: "NIST Cybersecurity Framework", u: "https://www.nist.gov/cyberframework", d: 1, free: "free", more: [{ r: "CIS Controls", u: "https://www.cisecurity.org/controls" }, { r: "ISO/IEC 27001 overview", u: "https://www.iso.org/standard/27001" }], sub: "C · Frameworks, standards and risk", ar: true, dep: "Done when: you can say in one sentence what problem each standard solves. You don't need to memorize control numbers." },
      { t: "Zero Trust, Defense in Depth, risk & backup/resiliency concepts", r: "CISA Zero Trust Maturity Model", u: "https://www.cisa.gov/zero-trust-maturity-model", d: 1, free: "free", more: [{ r: "NIST SP 800-207 Zero Trust Architecture", u: "https://csrc.nist.gov/pubs/sp/800/207/final" }], sub: "C · Frameworks, standards and risk", ar: true, dep: "Done when: you can explain Zero Trust without saying the word 'trust' in the explanation (forces you to actually understand it)." },
      { t: "Social engineering & attack types — phishing/vishing/smishing/whaling, spoofing, MITM, DoS/DDoS", r: "CISA: Cyber Threats & Advisories", u: "https://www.cisa.gov/topics/cyber-threats-and-advisories", d: 1, free: "free", sub: "A · Foundations and attacks", ar: true, dep: "Done when: you can tell the difference between vishing, smishing, and phishing without hesitating. This topic also covers the former 'Common attack types' topic." },
      { t: "Core security vocabulary — MFA/2FA, authentication vs authorization, blue/red/purple teams, false vs true positive/negative", r: "CompTIA Security+ overview", u: "https://www.comptia.org/certifications/security", d: 1, free: "free", sub: "A · Foundations and attacks", ar: true, dep: "Done when: you can correctly use each term in a sentence without pausing to think." },
      { t: "Vulnerability management basics — scanning, prioritization, patch cycle", r: "NIST National Vulnerability Database", u: "https://nvd.nist.gov/", d: 2, free: "free", more: [{ r: "FIRST CVSS (how severity scores work)", u: "https://www.first.org/cvss/" }, { r: "CISA Known Exploited Vulnerabilities catalog", u: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog" }], sub: "C · Frameworks, standards and risk", ar: true, dep: "Done when: you can look up a real CVE on NVD and explain its severity score in plain English." },
      { t: "AI security basics — prompt injection, adversarial ML, model security fundamentals", r: "OWASP Top 10 for LLM Applications", u: "https://owasp.org/www-project-top-10-for-large-language-model-applications/", d: 2, free: "free", more: [{ r: "Gandalf by Lakera (free prompt-injection game)", u: "https://gandalf.lakera.ai/" }], sub: "D · AI security and certification", ar: true, dep: "Done when: you can explain what prompt injection is and give one real example. This is currently the #1 cited skill demand in industry surveys — not hype, verified data." },
      { t: "AI agent security — OWASP Top 10 for Agentic Applications 2026: goal hijacking, tool misuse, identity and privilege abuse, memory poisoning, non-human identities", r: "OWASP GenAI Security Project (official, free)", u: "https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026", d: 3, free: "free", sub: "D · AI security and certification", dep: "Done when: you can name 5 of the 10 risks and explain why an AI agent holding broad credentials is a bigger risk than a chatbot. Treat agents as identities with least privilege. Several summaries of this list come from identity-security vendors, so read the OWASP original." },
      { t: "PCCET — Palo Alto Networks' own entry-level cert (optional, free prep course exists)", r: "Palo Alto Networks Cybersecurity Academy (free)", u: "https://www.coursera.org/partners/palo-alto-networks", d: 1, free: "free", sub: "D · AI security and certification", dep: "Prep is free, the exam itself costs money like any real cert. Done when: you've completed the free academy course. Holding this specific cert directly signals interest to PANW recruiters — a real, targeted move, not a guarantee of anything." },
      { t: "Security roles and governance — compliance managers, auditors, risk owners, and how to brief HR, legal and management after an incident", r: "NICE Workforce Framework", u: "https://www.nist.gov/itl/applied-cybersecurity/nice", d: 1, free: "free", more: [{ r: "NIST Cybersecurity Framework", u: "https://www.nist.gov/cyberframework" }], sub: "C · Frameworks, standards and risk", dep: "Done when: you can explain who owns risk, what an auditor checks, and how you would brief a non-technical manager, HR and legal after an incident, in your own words." },
      { t: "Isolation, segmentation and sandboxing — perimeter vs DMZ vs segmentation, sandboxes, honeypots, containers vs VMs", r: "NIST SP 800-207 Zero Trust Architecture", u: "https://csrc.nist.gov/pubs/sp/800/207/final", d: 2, free: "free", more: [{ r: "The Honeynet Project", u: "https://www.honeynet.org/" }], sub: "C · Frameworks, standards and risk", dep: "Done when: you can explain perimeter, DMZ and segmentation, what a sandbox and a honeypot are for, and why a container is not the same security boundary as a virtual machine." },
      { t: "Privacy and data-protection law — GDPR principles, data subject rights, breach notification, and how they compare with India's DPDP Act", r: "GDPR full text (gdpr-info.eu)", u: "https://gdpr-info.eu/", d: 2, free: "free", more: [{ r: "India Code (official statutes)", u: "https://www.indiacode.nic.in/" }, { r: "ICO guide to UK GDPR", u: "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/" }], sub: "C · Frameworks, standards and risk", dep: "Done when: you can explain GDPR's main principles, what counts as a personal data breach and the notification deadline, and name one difference from the DPDP Act." },
    ],
  },
  {
    id: 5, code: "P05", title: "Web Fundamentals", tagline: "Most real-world attack surface lives here.",
    video: { title: "Full Ethical Hacking Course — freeCodeCamp (web app hacking section)", url: "https://www.youtube.com/playlist?list=PLSPQu-Cm6qEl_bCvGB0cYK6Ejrb0bT-R6" },
    books: [{ title: "The Tangled Web", author: "Michal Zalewski", note: "optional, paid — how the browser/web security model actually works" }],
    topics: [
      { t: "HTTP/HTTPS deep dive — requests, headers, cookies, sessions", r: "PortSwigger: HTTP essentials", u: "https://portswigger.net/web-security/essential-skills", d: 2, free: "free", more: [{ r: "MDN: HTTP", u: "https://developer.mozilla.org/en-US/docs/Web/HTTP" }], dep: "Done when: you can read a raw HTTP request/response and explain every header line." },
      { t: "Install & configure Burp Suite Community", r: "PortSwigger Web Security Academy", u: "https://portswigger.net/web-security", d: 1, free: "free", more: [{ r: "Burp Suite documentation", u: "https://portswigger.net/burp/documentation" }], dep: "Done when: you can intercept and modify a live request through Burp without following a tutorial." },
      { t: "OWASP Top 10 — read it, understand each category", r: "owasp.org/Top10", u: "https://owasp.org/www-project-top-ten/", d: 1, free: "free", more: [{ r: "OWASP Juice Shop (free vulnerable app to practice on)", u: "https://owasp.org/www-project-juice-shop/" }, { r: "OWASP Cheat Sheet Series", u: "https://cheatsheetseries.owasp.org/" }], dep: "Done when: you can name all 10 and give a one-line example of each, unaided." },
      { t: "HTML/JS just enough to read exploit code", r: "MDN Web Docs", u: "https://developer.mozilla.org/en-US/docs/Web", d: 2, free: "free", more: [{ r: "freeCodeCamp (free HTML, CSS, JavaScript)", u: "https://www.freecodecamp.org/learn/" }], dep: "Done when: you can read a page's source and JS console without feeling lost. You do NOT need to become a web developer." },
    ],
  },
  {
    id: 6, code: "P06", title: "Web Exploitation", tagline: "This is the industry-standard training ground — don't rush it.",
    subs: ["A · Core web vulnerabilities", "B · API security", "C · Mobile and database security"],
    video: { title: "Full Ethical Hacking Course — freeCodeCamp (web app hacking section)", url: "https://www.youtube.com/playlist?list=PLSPQu-Cm6qEl_bCvGB0cYK6Ejrb0bT-R6" },
    books: [{ title: "The Web Application Hacker's Handbook", author: "Dafydd Stuttard & Marcus Pinto", note: "optional, paid — the bible of web pentesting" }],
    topics: [
      { t: "SQL Injection — all labs", r: "PortSwigger Academy: SQLi track", u: "https://portswigger.net/web-security/sql-injection", d: 2, free: "free", sub: "A · Core web vulnerabilities", dep: "Done when: every lab in the track is solved green, not just read through." },
      { t: "Cross-Site Scripting (XSS) — all labs", r: "PortSwigger Academy: XSS track", u: "https://portswigger.net/web-security/cross-site-scripting", d: 2, free: "free", sub: "A · Core web vulnerabilities", dep: "Done when: every lab in the track is solved green, not just read through." },
      { t: "Authentication & access control flaws", r: "PortSwigger Academy: Auth track", u: "https://portswigger.net/web-security/authentication", d: 2, free: "free", sub: "A · Core web vulnerabilities", dep: "Done when: every lab in the track is solved green, not just read through." },
      { t: "Mini project: document 3 vulns you exploited with write-ups", r: "Publish on your own GitHub", u: "https://github.com/", d: 3, free: "free", sub: "A · Core web vulnerabilities", dep: "Done when: a stranger could follow your write-up and reproduce the vuln without asking you a question." },
      { t: "Additional web attack techniques — CSRF, directory traversal, buffer overflow basics", r: "OWASP.org docs", u: "https://owasp.org/", d: 2, free: "free", more: [{ r: "PortSwigger: CSRF", u: "https://portswigger.net/web-security/csrf" }, { r: "PortSwigger: path traversal", u: "https://portswigger.net/web-security/file-path-traversal" }, { r: "pwn.college (buffer overflows, see P07)", u: "https://pwn.college/" }], sub: "A · Core web vulnerabilities", dep: "Done when: you can explain how CSRF differs from XSS in one sentence." },
      { t: "Mobile app security — OWASP MASVS control areas and testing with the MASTG", r: "OWASP Mobile Application Security project (free)", u: "https://mas.owasp.org/", d: 3, free: "free", sub: "C · Mobile and database security", dep: "Done when: you can name 4 MASVS control groups and test one practice app for insecure data storage. Mobile Application Security is an elective in the JNTUH syllabus." },
      { t: "Database security — least privilege, no default accounts, encryption, parameterized queries, audit logging", r: "OWASP Database Security Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html", d: 2, free: "free", sub: "C · Mobile and database security", dep: "Done when: you can list 5 hardening steps and apply them to a local PostgreSQL or MySQL instance. Web and Database Security is an elective in the JNTUH syllabus." },
      { t: "API authentication and JWT security — avoid basic auth, use standard mechanisms, max-retry and lockout, encrypt sensitive data; strong JWT secrets, never trust the header algorithm, short expiry, small payloads", r: "PortSwigger: JWT attacks", u: "https://portswigger.net/web-security/jwt", d: 2, free: "free", more: [{ r: "OWASP JWT Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html" }, { r: "OWASP REST Security Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" }], sub: "B · API security", dep: "Done when: you can explain why trusting the algorithm in a token header is dangerous, why the secret must be strong and expiry short, and you have solved the JWT labs." },
      { t: "OAuth security — validate redirect_uri on the server, avoid the implicit flow, use the state parameter, default and validated scopes", r: "PortSwigger: OAuth authentication", u: "https://portswigger.net/web-security/oauth", d: 3, free: "free", more: [{ r: "OWASP OAuth2 Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html" }], sub: "B · API security", dep: "Done when: you can explain why redirect_uri must be validated on the server, why the implicit flow is discouraged and what the state parameter prevents, and you have solved the OAuth labs." },
      { t: "API access control and input handling — throttling, HTTPS and HSTS, secure ciphers, directory listing off, allow-listed IPs for private APIs, input validation", r: "OWASP API Security Project", u: "https://owasp.org/www-project-api-security/", d: 2, free: "free", more: [{ r: "OWASP Input Validation Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html" }], sub: "B · API security", dep: "Done when: you can set rate limits, HTTPS and HSTS on a test API, turn off directory listing, restrict a private API to allow-listed IPs, and validate input against a schema." },
      { t: "API output hardening — nosniff, X-Frame-Options, Content-Security-Policy, removing fingerprinting headers, forced content type, correct status codes, no sensitive data in responses", r: "OWASP HTTP Headers Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html", d: 2, free: "free", more: [{ r: "Security Headers (scan a site)", u: "https://securityheaders.com/" }], sub: "B · API security", dep: "Done when: you can add nosniff, X-Frame-Options and a restrictive Content-Security-Policy to a test API, remove fingerprinting headers, and return correct status codes." },
      { t: "API processing risks — broken authentication on endpoints, IDOR (avoid personal IDs in URLs, prefer UUIDs), XXE and entity expansion, debug mode off, safe file uploads", r: "PortSwigger: XXE injection", u: "https://portswigger.net/web-security/xxe", d: 3, free: "free", more: [{ r: "PortSwigger: access control", u: "https://portswigger.net/web-security/access-control" }, { r: "PortSwigger: file upload vulnerabilities", u: "https://portswigger.net/web-security/file-upload" }, { r: "OWASP XXE Prevention Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html" }], sub: "B · API security", dep: "Done when: you can find an IDOR in a lab API, explain why UUIDs help but do not replace authorization checks, disable entity expansion in an XML parser, and confirm debug mode is off." },
      { t: "API monitoring and CI/CD security — centralized logs, alerts, IDS/IPS, no sensitive data in logs, code review without self-approval, static analysis, dependency checks, rollback plans", r: "OWASP Logging Cheat Sheet", u: "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html", d: 2, free: "free", more: [{ r: "OWASP Dependency-Check", u: "https://owasp.org/www-project-dependency-check/" }, { r: "GitHub Actions documentation", u: "https://docs.github.com/en/actions" }], sub: "B · API security", dep: "Done when: your test API logs requests centrally without logging secrets, a rule alerts on repeated failures, and your pipeline runs a dependency check and requires a second reviewer." },
    ],
  },
  {
    id: 7, code: "P07", title: "System Pentest", tagline: "From web apps to whole machines.",
    subs: ["A · Rules, law and reconnaissance", "B · Exploitation and privilege escalation"],
    video: { title: "Full Ethical Hacking Course — freeCodeCamp (nmap, enum, privesc sections)", url: "https://www.youtube.com/playlist?list=PLSPQu-Cm6qEl_bCvGB0cYK6Ejrb0bT-R6" },
    books: [
      { title: "Penetration Testing: A Hands-On Introduction to Hacking", author: "Georgia Weidman", note: "optional, paid — matches this exact stage of learning" },
      { title: "The Pentester BluePrint", author: "Phillip L. Wylie & Kim Crawley", note: "optional, paid — covers the legal/RoE side of this phase" },
    ],
    topics: [
      { t: "Pentest Rules of Engagement — scope, written authorization, legal boundaries. Read this before you touch anything real.", r: "CompTIA PenTest+ overview", u: "https://www.comptia.org/certifications/pentest", d: 1, free: "free", more: [{ r: "Penetration Testing Execution Standard (PTES)", u: "http://www.pentest-standard.org/" }], sub: "A · Rules, law and reconnaissance", dep: "Done when: you can explain, in your own words, why scanning a system without written permission is a crime, not a gray area." },
      { t: "Indian cyber law basics — IT Act 2000 (Sections 43 and 66 on unauthorized access and computer offences) and data privacy under the DPDP Act 2023", r: "India Code (official statutes)", u: "https://www.indiacode.nic.in/", d: 1, free: "free", more: [{ r: "MeitY (Ministry of Electronics and IT)", u: "https://www.meity.gov.in/" }], sub: "A · Rules, law and reconnaissance", dep: "Done when: you can explain in your own words why scanning a system you don't own can fall under the IT Act, and what the DPDP Act asks organizations to do with personal data. Read the statute text yourself, because I'm not a lawyer. Cyber Laws and Data Privacy are electives in the JNTUH syllabus." },
      { t: "Nmap — scanning, enumeration techniques", r: "TryHackMe: Nmap room", u: "https://tryhackme.com/room/furthernmap", d: 1, free: "freemium", more: [{ r: "Nmap Network Scanning (free online book)", u: "https://nmap.org/book/" }], sub: "A · Rules, law and reconnaissance", dep: "Done when: you can scan a box and explain every flag you used, not just paste a command you memorized." },
      { t: "Service enumeration (FTP, SMB, SSH, HTTP)", r: "HackTheBox: Starting Point tier", u: "https://app.hackthebox.com/starting-point", d: 2, free: "free", more: [{ r: "Nmap Scripting Engine docs", u: "https://nmap.org/nsedoc/" }], sub: "A · Rules, law and reconnaissance", dep: "Done when: you complete the Starting Point tier — genuinely free, no VIP needed for this specific tier." },
      { t: "Privilege escalation — Linux", r: "TryHackMe: Linux PrivEsc", u: "https://tryhackme.com/room/linuxprivesc", d: 3, free: "freemium", more: [{ r: "GTFOBins", u: "https://gtfobins.github.io/" }, { r: "PEASS-ng (LinPEAS)", u: "https://github.com/peass-ng/PEASS-ng" }, { r: "PayloadsAllTheThings", u: "https://github.com/swisskyrepo/PayloadsAllTheThings" }], sub: "B · Exploitation and privilege escalation", dep: "Done when: you've escalated privileges on 2 different boxes using 2 different techniques, not the same trick twice." },
      { t: "Privilege escalation — Windows", r: "TryHackMe: Windows PrivEsc", u: "https://tryhackme.com/room/windows10privesc", d: 3, free: "freemium", more: [{ r: "LOLBAS Project", u: "https://lolbas-project.github.io/" }, { r: "PEASS-ng (WinPEAS)", u: "https://github.com/peass-ng/PEASS-ng" }, { r: "PayloadsAllTheThings", u: "https://github.com/swisskyrepo/PayloadsAllTheThings" }], sub: "B · Exploitation and privilege escalation", dep: "Done when: you've escalated privileges on 2 different boxes using 2 different techniques, not the same trick twice." },
      { t: "IR/discovery tool basics — curl, hping, WHOIS lookups", r: "Nmap official docs", u: "https://nmap.org/book/man.html", d: 2, free: "free", more: [{ r: "curl documentation", u: "https://curl.se/docs/" }], sub: "A · Rules, law and reconnaissance", dep: "Done when: you can pull info on a domain using WHOIS and curl without looking up the syntax." },
      { t: "Attacker distros + living-off-the-land — Kali/ParrotOS, GTFOBins, WADCOMS", r: "GTFOBins", u: "https://gtfobins.github.io/", d: 2, free: "free", more: [{ r: "Kali Linux docs", u: "https://www.kali.org/docs/" }, { r: "WADCOMS", u: "https://wadcoms.github.io/" }], sub: "B · Exploitation and privilege escalation", dep: "Done when: you can find and use one GTFOBins entry to escalate privilege on a box you already own." },
      { t: "Binary exploitation & memory corruption basics — buffer overflows at the memory level, not just theory", r: "pwn.college (Arizona State University, free)", u: "https://pwn.college/", d: 3, free: "free", sub: "B · Exploitation and privilege escalation", dep: "Done when: you finish their white-belt intro module. This goes deeper than network-based privesc — it's exploitation at the actual memory/binary level. Genuinely harder, take it slow." },
      { t: "IoT security basics — common weaknesses and how to check a device on your own network", r: "OWASP Internet of Things project", u: "https://owasp.org/www-project-internet-of-things/", d: 2, free: "free", sub: "B · Exploitation and privilege escalation", dep: "Done when: you can name 5 common IoT weaknesses (default credentials, insecure updates, unencrypted traffic, exposed services, weak physical security) and scan one device on your own network with Nmap. IoT Security is an elective in the JNTUH syllabus." },
      { t: "Exploit frameworks — Metasploit basics: modules, payloads, sessions, and what the activity looks like in logs", r: "Metasploit Unleashed (OffSec, free)", u: "https://www.offsec.com/metasploit-unleashed/", d: 2, free: "free", more: [{ r: "Metasploit documentation", u: "https://docs.metasploit.com/" }], sub: "B · Exploitation and privilege escalation", dep: "Done when: you can use Metasploit against a lab machine you own, explain modules, payloads and sessions, and say what the activity would look like in network and host logs. Lab only." },
      { t: "Vulnerability scanning hands-on — OpenVAS/Greenbone or Nessus Essentials, Nuclei, and triage by CVSS and exploitability", r: "Greenbone Community Edition documentation", u: "https://greenbone.github.io/docs/latest/", d: 2, free: "free", more: [{ r: "Tenable Nessus Essentials", u: "https://www.tenable.com/products/nessus/nessus-essentials" }, { r: "CISA Known Exploited Vulnerabilities", u: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog" }, { r: "Nuclei (GitHub)", u: "https://github.com/projectdiscovery/nuclei" }], sub: "A · Rules, law and reconnaissance", dep: "Done when: you have scanned a lab machine you own, ranked the findings by severity and known exploitation, and written the top three fixes. Scan only systems you own or have written permission to scan." },
    ],
  },
  {
    id: 8, code: "P08", title: "Active Directory", tagline: "Most corporate breaches happen here — this is the money skill.",
    video: { title: "John Hammond — Hacking with BloodHound: Map Your Environment", url: "https://www.youtube.com/watch?v=0gK8t7Kk7ZI" },
    books: [{ title: "The Art of Network Penetration Testing", author: "Royce Davis", note: "optional, paid — covers Windows domain/AD takeover step by step" }],
    topics: [
      { t: "AD fundamentals — domains, trees, forests, GPOs", r: "TryHackMe: Active Directory Basics", u: "https://tryhackme.com/room/activedirectorybasics", d: 2, free: "freemium", more: [{ r: "Microsoft Learn: AD DS overview", u: "https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview" }, { r: "The Hacker Recipes: Active Directory", u: "https://www.thehacker.recipes/ad/" }, { r: "ADSecurity.org", u: "https://adsecurity.org/" }], dep: "Done when: you can draw a simple AD domain structure on paper from memory, GPOs included." },
      { t: "Enumeration with BloodHound", r: "TryHackMe: Breaching AD", u: "https://tryhackme.com/room/breachingad", d: 3, free: "freemium", more: [{ r: "BloodHound (GitHub)", u: "https://github.com/SpecterOps/BloodHound" }, { r: "BloodHound docs", u: "https://bloodhound.specterops.io/" }], dep: "Done when: you've run BloodHound against a lab AD environment and found a real attack path yourself." },
      { t: "Credential attacks — Mimikatz, pass-the-hash", r: "TryHackMe: Compromising Active Directory module", u: "https://tryhackme.com/module/hacking-active-directory", d: 3, free: "freemium", more: [{ r: "The Hacker Recipes", u: "https://www.thehacker.recipes/" }, { r: "ADSecurity.org", u: "https://adsecurity.org/" }], dep: "Done when: you can explain pass-the-hash to someone without saying 'it just works' — know why it works." },
      { t: "Full AD lab walkthrough end to end", r: "HackTheBox: AD-focused boxes", u: "https://app.hackthebox.com/machines", d: 3, free: "freemium", more: [{ r: "GOAD: Game of Active Directory (free lab)", u: "https://github.com/Orange-Cyberdefense/GOAD" }, { r: "The Hacker Recipes", u: "https://www.thehacker.recipes/" }], dep: "Heads up: most active HTB machines need a paid VIP tier. Free-first option: lean on the TryHackMe AD rooms above until you can budget for HTB VIP later. Done when: you've compromised one full AD lab domain admin to domain admin." },
    ],
  },
  {
    id: 9, code: "P09", title: "Security Scripting", tagline: "Stop using other people's tools only — start building your own.",
    subs: ["A · Scripting for security and automation", "B · APIs, pipelines and secure development"],
    video: { title: "Full Ethical Hacking Course — freeCodeCamp (Python + port scanner sections)", url: "https://www.youtube.com/playlist?list=PLSPQu-Cm6qEl_bCvGB0cYK6Ejrb0bT-R6" },
    books: [{ title: "Black Hat Python", author: "Justin Seitz & Tim Arnold", note: "optional, paid — 2nd edition, building real offensive tools" }],
    topics: [
      { t: "Python for security — sockets, requests, parsing", r: "TryHackMe: Python for Pentesters", u: "https://tryhackme.com/room/pythonforcybersecurity", d: 2, free: "freemium", more: [{ r: "Python official tutorial", u: "https://docs.python.org/3/tutorial/" }, { r: "Automate the Boring Stuff with Python (free online)", u: "https://automatetheboringstuff.com/" }], ar: true, sub: "A · Scripting for security and automation", dep: "Done when: you can open a socket and send/receive data without copying a snippet from Stack Overflow." },
      { t: "Build your own port scanner", r: "Python socket docs (ref only)", u: "https://docs.python.org/3/library/socket.html", d: 2, free: "free", more: [{ r: "Python Socket Programming HOWTO", u: "https://docs.python.org/3/howto/sockets.html" }], sub: "A · Scripting for security and automation", dep: "Done when: your scanner correctly identifies open ports on a box you control, no external library doing the heavy lifting." },
      { t: "Build a log parser / basic automation tool", r: "Publish it on your own repo", u: "https://github.com/", d: 2, free: "free", more: [{ r: "Python re module docs", u: "https://docs.python.org/3/library/re.html" }, { r: "Splunk BOTS v3 (real logs to practice on)", u: "https://github.com/splunk/botsv3" }], ar: true, sub: "A · Scripting for security and automation", dep: "Done when: it parses a real log file and outputs something a human would actually want to read." },
      { t: "Intro to API security testing", r: "PortSwigger: API testing labs", u: "https://portswigger.net/web-security/api-testing", d: 2, free: "free", more: [{ r: "OWASP API Security Project", u: "https://owasp.org/www-project-api-security/" }], sub: "B · APIs, pipelines and secure development", dep: "Done when: you can find one broken access control issue in a lab API without a walkthrough." },
      { t: "Broaden scripting — PowerShell fluency (Python stays your primary language)", r: "Microsoft Learn: PowerShell", u: "https://learn.microsoft.com/en-us/powershell/", d: 2, free: "free", more: [{ r: "Microsoft Learn: PowerShell learning path", u: "https://learn.microsoft.com/en-us/learn/paths/powershell/" }], ar: true, sub: "A · Scripting for security and automation", dep: "Done when: you can write a 10-line PowerShell script cold, no lookup needed for basic syntax." },
      { t: "CI/CD & configuration management basics — build a pipeline that checks your code, and automate one server setup", r: "GitHub Actions docs (Ansible: docs.ansible.com)", u: "https://docs.github.com/en/actions", d: 2, free: "free", more: [{ r: "Ansible documentation", u: "https://docs.ansible.com/" }], sub: "B · APIs, pipelines and secure development", dep: "Done when: a GitHub Actions workflow runs a security check (a linter or dependency scan) on every push to one of your repos, and one VM setup is automated with an Ansible playbook. Cisco's 2025 new-grad security posting lists CI/CD and configuration management." },
      { t: "Secure SDLC and secure coding — threat modeling in design, input validation, secrets handling, dependency checks, code review", r: "OWASP Secure Coding Practices Quick Reference Guide", u: "https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/", d: 2, free: "free", more: [{ r: "OWASP Cheat Sheet Series", u: "https://cheatsheetseries.owasp.org/" }], sub: "B · APIs, pipelines and secure development", dep: "Done when: you can review a 50-line function, flag 3 security issues (unvalidated input, a hard-coded secret, unsafe SQL or command construction) and say where in the SDLC you'd catch each. This is the security layer on top of a Software Engineering course, and Mumbai University lists Application Security and Secure Coding Principles in Semester VI." },
      { t: "Reading Go, JavaScript and C++ — enough to understand tools, malware and exploits", r: "A Tour of Go", u: "https://go.dev/tour/", d: 2, free: "free", more: [{ r: "MDN JavaScript Guide", u: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide" }, { r: "learncpp.com", u: "https://www.learncpp.com/" }], sub: "A · Scripting for security and automation", dep: "Done when: you can read a 50-line program in each language and say what it does and where it could be unsafe (buffer handling in C++, unsanitized input in JavaScript, shared state in Go)." },
      { t: "Automating defender and recon tasks — IOC enrichment through APIs, bulk DNS and WHOIS lookups, report generation, scheduled PowerShell checks", r: "Python Requests documentation", u: "https://requests.readthedocs.io/", d: 2, free: "free", more: [{ r: "VirusTotal API documentation", u: "https://docs.virustotal.com/" }, { r: "AbuseIPDB API documentation", u: "https://docs.abuseipdb.com/" }, { r: "PowerShell documentation", u: "https://learn.microsoft.com/en-us/powershell/" }], sub: "A · Scripting for security and automation", ar: true, dep: "Done when: a script reads a list of IP addresses or hashes, looks each one up through a free API, and writes a ranked report you could hand to a teammate. Use only targets you own or public indicators." },
      { t: "DevSecOps pipeline — static, dependency, secret and container scanning in CI, and dynamic testing with OWASP ZAP", r: "OWASP DevSecOps Guideline", u: "https://owasp.org/www-project-devsecops-guideline/", d: 3, free: "free", more: [{ r: "Semgrep documentation", u: "https://semgrep.dev/docs/" }, { r: "OWASP ZAP", u: "https://www.zaproxy.org/" }, { r: "Trivy", u: "https://trivy.dev/" }, { r: "Gitleaks (GitHub)", u: "https://github.com/gitleaks/gitleaks" }], sub: "B · APIs, pipelines and secure development", dep: "Done when: one of your repositories runs a static scan, a dependency check, a secret scan and a container scan on every push, and fails the build on a high-severity finding." },
    ],
  },
  {
    id: 10, code: "P10", title: "Blue Team / DFIR", tagline: "Attack is half the job — defense pays the bills long-term.",
    subs: ["A · SOC foundations and tooling", "B · Threat intelligence and frameworks", "C · Incident response process", "D · Forensics: disk, memory, network", "E · Malware, phishing and detection rules", "F · Wireless, analytics and capstone"],
    video: { title: "Malware Analysis in 5+ Hours — Full Course (HuskyHacks, Practical Malware Analysis & Triage)", url: "https://www.youtube.com/watch?v=qA0YcYMRWyI" },
    books: [
      { title: "Blue Team Handbook: SOC, SIEM, and Threat Hunting", author: "Don Murdoch", note: "optional, paid — field-manual style for analysts" },
      { title: "Practical Malware Analysis", author: "Michael Sikorski & Andrew Honig", note: "optional, paid — matches this phase's malware/forensics topics directly" },
      { title: "The Ghidra Book", author: "Chris Eagle & Kara Nance", note: "optional, paid — beginner-accessible, pairs with the free Ghidra tool" },
      { title: "OSINT Techniques", author: "Michael Bazzell & Jason Edison", note: "optional, paid — 11th edition, matches the OSINT topic directly" },
    ],
    topics: [
      { t: "SIEM and SOAR basics — log correlation, alerting, and the log types you'll query (event logs, syslog, NetFlow, firewall logs)", r: "Splunk Free (free tier)", u: "https://www.splunk.com/en_us/download.html", d: 2, free: "freemium", more: [{ r: "Splunk BOTS v3 datasets", u: "https://github.com/splunk/botsv3" }, { r: "Security Onion (free SIEM/IDS platform)", u: "https://github.com/Security-Onion-Solutions/securityonion" }, { r: "Wazuh docs (free open-source SIEM/XDR)", u: "https://documentation.wazuh.com/" }, { r: "Elastic: What is SIEM", u: "https://www.elastic.co/what-is/siem" }], sub: "A · SOC foundations and tooling", ar: true, dep: "Splunk Free caps at 500MB/day indexed — plenty for learning. Done when: you can write one working search query that correlates 2 different log sources." },
      { t: "Log analysis & threat hunting", r: "CyberDefenders free labs", u: "https://cyberdefenders.org/", d: 2, free: "freemium", more: [{ r: "Wazuh docs", u: "https://documentation.wazuh.com/" }, { r: "Blue Team Labs Online (small free tier)", u: "https://blueteamlabs.online/" }], sub: "A · SOC foundations and tooling", ar: true, dep: "Free tier has enough beginner labs to start. Done when: you've completed 2 free labs and can explain what made the activity suspicious." },
      { t: "Incident response process (NIST framework)", r: "TryHackMe: SOC Level 1 path", u: "https://tryhackme.com/path/outline/soclevel1", d: 2, free: "freemium", more: [{ r: "NIST SP 800-61 Rev 3", u: "https://csrc.nist.gov/pubs/sp/800/61/r3/final" }], sub: "C · Incident response process", hide: true, dep: "Done when: you can walk through Prep→Identification→Containment→Eradication→Recovery→Lessons Learned for a made-up incident without notes." },
      { t: "Malware analysis basics — triage first (VirusTotal, urlscan, ANY.RUN, WHOIS), then static analysis", r: "TryHackMe: Intro to Malware Analysis", u: "https://tryhackme.com/room/intromalwareanalysis", d: 3, free: "freemium", more: [{ r: "Malware Analysis in 5+ Hours (HuskyHacks, free)", u: "https://www.youtube.com/watch?v=qA0YcYMRWyI" }, { r: "Malware Unicorn RE101 workshop", u: "https://malwareunicorn.org/workshops/re101.html" }, { r: "VirusTotal", u: "https://www.virustotal.com/" }, { r: "urlscan.io", u: "https://urlscan.io/" }, { r: "abuse.ch", u: "https://abuse.ch/" }, { r: "ANY.RUN (free tier)", u: "https://any.run/" }, { r: "Joe Sandbox (community)", u: "https://www.joesandbox.com/" }, { r: "URLVoid", u: "https://www.urlvoid.com/" }], sub: "E · Malware, phishing and detection rules", ar: true, dep: "Done when: you can identify 2-3 red flags in a suspicious file's static properties without running it." },
      { t: "SIEM/SOAR concepts + log types — event logs, syslog, netflow, firewall logs", r: "Elastic: What is SIEM", u: "https://www.elastic.co/what-is/siem", d: 2, free: "free", more: [{ r: "Security Onion docs", u: "https://docs.securityonion.net/" }], sub: "A · SOC foundations and tooling", hide: true, dep: "Done when: you can name which log type you'd check first for 3 different incident scenarios." },
      { t: "Full IR lifecycle — the classic six steps (Preparation, Identification, Containment, Eradication, Recovery, Lessons Learned) plus NIST's current model (Detect, Respond, Recover)", r: "NIST SP 800-61 Rev 3 (April 2025, supersedes Rev 2)", u: "https://csrc.nist.gov/pubs/sp/800/61/r3/final", d: 2, free: "free", sub: "C · Incident response process", ar: true, more: [{ r: "TryHackMe SOC Level 1 (free tier)", u: "https://tryhackme.com/path/outline/soclevel1" }], dep: "Done when: you can explain why 'Lessons Learned' is a formal step and not just an afterthought, and how Rev 3's model differs from the older four-phase Rev 2 you'll still see in many tutorials. This topic also covers the former 'Incident response process' topic." },
      { t: "MITRE ATT&CK in depth — tactics vs techniques vs sub-techniques, mapping a real incident, ATT&CK Navigator", r: "MITRE ATT&CK (official, free)", u: "https://attack.mitre.org/", d: 2, free: "free", more: [{ r: "ATT&CK Navigator", u: "https://mitre-attack.github.io/attack-navigator/" }], sub: "B · Threat intelligence and frameworks", ar: true, dep: "Done when: you can take a public incident report and tag at least 5 observed behaviors with the correct tactic and technique IDs, without a walkthrough. TryHackMe's MITRE room covers this too but is Premium now, so skip it unless you subscribe." },
      { t: "Kill chains in depth — Lockheed Martin (7 stages) vs Unified Kill Chain (18 phases: In, Through, Out)", r: "NPTEL: Practical Cyber Security, IIT Kanpur (week 4 covers both)", u: "https://nptel.ac.in/courses/106104467", d: 2, free: "free", more: [{ r: "Lockheed Martin Cyber Kill Chain", u: "https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html" }, { r: "Unified Kill Chain", u: "https://www.unifiedkillchain.com/" }], sub: "B · Threat intelligence and frameworks", dep: "Lectures are free to watch; the certificate exam is paid and optional. Check the page for lecture availability. Done when: you can list the 7 Lockheed Martin stages from memory, explain what the Unified Kill Chain adds, and say where you'd break the chain for a given attack." },
      { t: "Defensive frameworks — MITRE D3FEND (countermeasures mapped to ATT&CK techniques)", r: "MITRE D3FEND (official, free)", u: "https://d3fend.mitre.org/", d: 2, free: "free", sub: "B · Threat intelligence and frameworks", dep: "Done when: you can pick an ATT&CK technique, find the countermeasures D3FEND links to it, and name two of them with what each one does. The same IIT Kanpur course covers this in week 5 (spelled DEF3ND in its syllabus)." },
      { t: "Malware/URL triage tools — VirusTotal, urlscan, any.run, WHOIS", r: "VirusTotal", u: "https://www.virustotal.com/", d: 2, free: "freemium", more: [{ r: "urlscan.io", u: "https://urlscan.io/" }, { r: "abuse.ch threat intel platforms", u: "https://abuse.ch/" }, { r: "ANY.RUN (free tier)", u: "https://any.run/" }], sub: "E · Malware, phishing and detection rules", hide: true, dep: "Free accounts cover everything you need at this stage. Done when: you've triaged 3 real suspicious URLs/files and can justify your verdict." },
      { t: "Forensics tool basics — FTK Imager, Autopsy, memdump, WinHex", r: "Autopsy (Sleuth Kit)", u: "https://www.sleuthkit.org/autopsy/", d: 3, free: "free", more: [{ r: "SANS DFIR posters (free PDFs)", u: "https://www.sans.org/posters/" }, { r: "DFIR Diva free IR training plan", u: "https://dfirdiva.com/free-ir-training-plan-part-2/" }, { r: "Forensic Focus DFIR practice directory", u: "https://www.forensicfocus.com/dfir-practice-directory/" }], sub: "D · Forensics: disk, memory, network", ar: true, dep: "Done when: you've imaged a test drive and pulled one deleted file back out of it using Autopsy." },
      { t: "Defense tooling — IDS/IPS, EDR, DLP, NAC, ACLs, jump servers, honeypots", r: "Snort (IDS/IPS reference)", u: "https://www.snort.org/", d: 2, free: "free", more: [{ r: "Suricata docs", u: "https://docs.suricata.io/" }, { r: "Zeek docs", u: "https://docs.zeek.org/" }], sub: "A · SOC foundations and tooling", ar: true, dep: "Done when: you can explain the difference between IDS and IPS in one sentence without hedging." },
      { t: "Wireless security — WEP vs WPA/WPA2/WPA3, EAP/PEAP", r: "Wi-Fi Alliance: Security", u: "https://www.wi-fi.org/discover-wi-fi/security", d: 2, free: "free", sub: "F · Wireless, analytics and capstone", dep: "Done when: you can rank WEP through WPA3 from weakest to strongest and say why, in one line each." },
      { t: "Reverse engineering basics (static, beginner level)", r: "Ghidra (free NSA reverse engineering tool)", u: "https://ghidra-sre.org/", d: 3, free: "free", more: [{ r: "Malware Unicorn RE101 workshop", u: "https://malwareunicorn.org/workshops/re101.html" }], sub: "E · Malware, phishing and detection rules", dep: "Done when: you can open a simple binary in Ghidra and identify the main function without help." },
      { t: "Threat intel & OSINT basics", r: "OSINT Framework", u: "https://osintframework.com/", d: 2, free: "free", more: [{ r: "Bellingcat Online Investigation Toolkit", u: "https://bellingcat.gitbook.io/toolkit/" }], sub: "B · Threat intelligence and frameworks", ar: true, dep: "Done when: you can research a (consenting) public figure or your own footprint using 3+ OSINT sources responsibly." },
      { t: "Network/wireless attack techniques — evil twin, DNS poisoning, rogue AP, VLAN hopping, deauth", r: "Aircrack-ng official docs", u: "https://www.aircrack-ng.org/", d: 3, free: "free", sub: "F · Wireless, analytics and capstone", dep: "Done when: you can explain how an evil twin attack works well enough to teach someone else to avoid falling for one." },
      { t: "AI-assisted SOC tooling — how analysts use AI copilots for alert triage and detection", r: "Microsoft Security Copilot overview", u: "https://learn.microsoft.com/en-us/security-copilot/", d: 2, free: "free", sub: "A · SOC foundations and tooling", ar: true, dep: "Done when: you understand what an AI copilot can and can't do in triage — it drafts, you verify. Blindly trusting AI output here is a real hiring red flag, not a shortcut." },
      { t: "AI-enabled threats — deepfake-driven social engineering, AI-automated recon and exploitation, and what changes for defenders", r: "WEF Global Cybersecurity Outlook 2026 (trends chapter)", u: "https://weforum.org/publications/global-cybersecurity-outlook-2026/in-full/3-the-trends-reshaping-cybersecurity", d: 2, free: "free", sub: "B · Threat intelligence and frameworks", dep: "Done when: you can describe 3 ways attackers use AI and what each changes in a SOC analyst's triage. In that report, 87% of survey respondents named AI-related vulnerabilities the fastest-growing cyber risk of 2025." },
      { t: "IR core: SOC Tier-1 workflow — alert triage, true vs false positive, escalation notes, phishing analysis", r: "LetsDefend (simulated SOC, free tier)", u: "https://letsdefend.io/", d: 2, free: "freemium", more: [{ r: "Blue Team Labs Online (small free tier)", u: "https://blueteamlabs.online/" }, { r: "CyberDefenders (free challenges)", u: "https://cyberdefenders.org/" }], sub: "A · SOC foundations and tooling", ar: true, dep: "Free tier has limited content and credits; some courses are paid. Done when: you've triaged 10 simulated alerts end to end and written an escalation note a Tier-2 analyst could act on without asking you questions." },
      { t: "IR core: Windows forensics & event logs — key artifacts, important event IDs, building a timeline", r: "DFIR Diva free IR training plan (links free 13Cubed videos and labs)", u: "https://dfirdiva.com/free-ir-training-plan-part-2/", d: 3, free: "free", more: [{ r: "13Cubed (free DFIR videos)", u: "https://www.youtube.com/@13Cubed" }, { r: "SANS DFIR posters", u: "https://www.sans.org/posters/" }], sub: "D · Forensics: disk, memory, network", ar: true, dep: "A few labs in that plan sit on TryHackMe and may need a subscription; the videos are free. Done when: given a Windows log set or image, you can build a rough timeline of what the attacker did and when." },
      { t: "IR core: Memory forensics with Volatility 3 — process lists, injected code, network connections", r: "Volatility Foundation", u: "https://volatilityfoundation.org/", d: 3, free: "free", more: [{ r: "Volatility 3 documentation", u: "https://volatility3.readthedocs.io/" }], sub: "D · Forensics: disk, memory, network", dep: "Free sample memory images are listed in the Forensic Focus directory (next topic). Done when: you can analyze a public memory sample and name the malicious process and how you found it." },
      { t: "IR core: Network forensics — PCAP analysis, spotting C2 traffic and data exfiltration", r: "Forensic Focus DFIR practice directory (free PCAPs, memory samples, CTFs)", u: "https://www.forensicfocus.com/dfir-practice-directory/", d: 3, free: "free", more: [{ r: "Malware-Traffic-Analysis.net", u: "https://www.malware-traffic-analysis.net/" }, { r: "Wireshark User's Guide", u: "https://www.wireshark.org/docs/wsug_html_chunked/" }], sub: "D · Forensics: disk, memory, network", ar: true, dep: "Done when: you can open an unknown capture in Wireshark and identify the infected host, the suspicious connections and what was transferred." },
      { t: "IR core: Evidence handling — forensic soundness, hashing, chain of custody, collection order", r: "NIST SP 800-86 (free)", u: "https://www.nist.gov/publications/guide-integrating-forensic-techniques-incident-response", d: 2, free: "free", more: [{ r: "RFC 3227: Evidence collection and archiving", u: "https://datatracker.ietf.org/doc/html/rfc3227" }], sub: "C · Incident response process", ar: true, dep: "Done when: you can explain what order you'd collect evidence in and why, and how you'd prove it wasn't altered. This is where IR differs most from SOC work: your findings may end up in a legal process." },
      { t: "IR core: Detection rules — Sigma and YARA basics", r: "SigmaHQ rules (YARA lives at github.com/VirusTotal/yara)", u: "https://github.com/SigmaHQ/sigma", d: 3, free: "free", more: [{ r: "YARA documentation", u: "https://yara.readthedocs.io/" }, { r: "YARA (GitHub)", u: "https://github.com/VirusTotal/yara" }], sub: "E · Malware, phishing and detection rules", dep: "Done when: you've written one Sigma rule and one YARA rule that catch something in your lab and checked them for false positives." },
      { t: "IR core: Containment & recovery decisions — isolating hosts, ransomware response basics, eradication, restoring service", r: "NIST SP 800-61 Rev 3", u: "https://csrc.nist.gov/pubs/sp/800/61/r3/final", d: 3, free: "free", more: [{ r: "CISA #StopRansomware", u: "https://www.cisa.gov/stopransomware" }], sub: "C · Incident response process", ar: true, dep: "Done when: for a ransomware scenario you can say what you'd isolate first, what you'd preserve as evidence, and when it's safe to restore." },
      { t: "IR core: Tabletop exercises & incident reporting — run a scenario, write the report, brief a non-technical person", r: "NIST SP 800-86 (its scenarios are meant for tabletop exercises)", u: "https://www.nist.gov/publications/guide-integrating-forensic-techniques-incident-response", d: 2, free: "free", more: [{ r: "CISA Tabletop Exercise Packages", u: "https://www.cisa.gov/resources-tools/services/cisa-tabletop-exercise-packages" }], sub: "C · Incident response process", ar: true, dep: "Done when: you've walked a friend through one scenario as a tabletop and written a one-page report covering timeline, impact, containment and lessons learned. Clear communication is a core IR skill, not a soft extra." },
      { t: "Email security — SPF, DKIM, DMARC, and reading message headers for phishing analysis", r: "Cloudflare Learning: DMARC, DKIM and SPF", u: "https://www.cloudflare.com/learning/email-security/dmarc-dkim-spf/", d: 2, free: "free", sub: "E · Malware, phishing and detection rules", ar: true, dep: "Done when: you can read a raw email header, trace the sending path and say whether SPF, DKIM and DMARC passed or failed. SMTP is in the Computer Networks syllabus, and this is the security layer on top of it." },
      { t: "Network monitoring and management basics — SNMP, availability vs security monitoring, flow data", r: "Zabbix documentation (free, open source)", u: "https://www.zabbix.com/documentation/current/", d: 2, free: "free", sub: "A · SOC foundations and tooling", dep: "Done when: you've set up Zabbix or a similar tool in a lab, polled a device over SNMP, and can explain the difference between availability monitoring and security monitoring. SNMP and Network Management Systems and Operations both appear in the JNTUH syllabus." },
      { t: "Security analytics with machine learning — anomaly detection on network or log data, precision and recall", r: "scikit-learn user guide", u: "https://scikit-learn.org/stable/user_guide.html", d: 3, free: "free", more: [{ r: "CIC-IDS2017 dataset (Canadian Institute for Cybersecurity)", u: "https://www.unb.ca/cic/datasets/ids-2017.html" }], sub: "F · Wireless, analytics and capstone", dep: "Done when: you've trained a simple classifier or clustering model on a labeled traffic dataset, reported precision and recall, and can explain why high accuracy can hide missed attacks on imbalanced data. Mumbai University's Data Warehousing and Mining course covers the same methods." },
      { t: "IR capstone: complete 10 free blue-team investigations and publish 3 incident write-ups on GitHub", r: "CyberDefenders (free challenges)", u: "https://cyberdefenders.org/", d: 3, free: "freemium", more: [{ r: "Malware-Traffic-Analysis.net exercises", u: "https://www.malware-traffic-analysis.net/" }, { r: "Blue Team Labs Online", u: "https://blueteamlabs.online/" }], sub: "F · Wireless, analytics and capstone", ar: true, dep: "HTB Sherlocks and Blue Team Labs Online also have free content, but BTLO's free tier is small. Done when: 3 public write-ups each show the timeline, the evidence, an ATT&CK mapping and what you'd do differently." },
      { t: "Runbooks and playbooks — write and follow a SOC runbook for phishing, malware and account compromise", r: "CISA incident and vulnerability response playbooks", u: "https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks", d: 2, free: "free", more: [{ r: "NIST SP 800-61 Rev 3", u: "https://csrc.nist.gov/pubs/sp/800/61/r3/final" }], sub: "C · Incident response process", ar: true, dep: "Done when: you have written one runbook each for a phishing report, a malware alert and a compromised account: trigger, checks, decision points, escalation and evidence to save." },
      { t: "Threat classification — zero-day, known vs unknown threats, APTs, and how to tell them apart", r: "MITRE ATT&CK groups", u: "https://attack.mitre.org/groups/", d: 1, free: "free", sub: "B · Threat intelligence and frameworks", dep: "Done when: you can explain zero-day, known vs unknown threats and APT, and look up one APT group in ATT&CK and summarize its usual techniques." },
      { t: "Network and endpoint hardening — NAC, port blocking, Group Policy, DNS sinkholes, ACLs, patching, jump servers, endpoint security", r: "CIS Controls", u: "https://www.cisecurity.org/controls", d: 2, free: "free", more: [{ r: "CIS Benchmarks", u: "https://www.cisecurity.org/cis-benchmarks" }], sub: "A · SOC foundations and tooling", dep: "Done when: you can explain NAC, port blocking, Group Policy, DNS sinkholes, ACLs, patching, jump servers and endpoint security, and say which one would have stopped a given attack." },
      { t: "Hands-on intrusion detection — run Suricata or Zeek on a lab network, write a rule, and triage the alerts", r: "Suricata documentation", u: "https://docs.suricata.io/", d: 3, free: "free", more: [{ r: "Zeek documentation", u: "https://docs.zeek.org/" }, { r: "Snort documentation", u: "https://docs.snort.org/" }, { r: "Emerging Threats open rules", u: "https://rules.emergingthreats.net/" }, { r: "Security Onion docs", u: "https://docs.securityonion.net/" }], sub: "A · SOC foundations and tooling", ar: true, dep: "Done when: on a lab network you have replayed a PCAP, written one custom rule that fires on it, and explained one false positive and how you would tune it." },
    ],
  },
  {
    id: 11, code: "P11", title: "CTF + Bug Bounty", tagline: "Prove it under pressure, then try it for real money.",
    videoNote: "No single video fits here — CTF learning means watching the walkthrough matching YOUR specific stuck challenge. John Hammond's YouTube channel has hundreds of real CTF walkthroughs; search his channel for whatever challenge type you're stuck on.",
    books: [{ title: "Real-World Bug Hunting", author: "Peter Yaworski", note: "optional, paid — real disclosed bugs, broken down step by step" }],
    topics: [
      { t: "2 CTFs per week — mix categories", r: "PicoCTF", u: "https://picoctf.org/", d: 3, free: "free", more: [{ r: "CTFtime (find events and writeups)", u: "https://ctftime.org/" }, { r: "Hacker101 CTF", u: "https://www.hacker101.com/" }, { r: "SANS Holiday Hack Challenge", u: "https://www.holidayhackchallenge.com/" }], dep: "Done when: you've done 8 CTFs total and can finish an easy one in under an hour." },
      { t: "Read 10 public bug bounty reports", r: "HackerOne Hacktivity (public)", u: "https://hackerone.com/hacktivity", d: 2, free: "free", more: [{ r: "Hacker101 (free video lessons)", u: "https://www.hacker101.com/" }, { r: "Bugcrowd University", u: "https://www.bugcrowd.com/hackers/bugcrowd-university/" }], dep: "Done when: you can predict roughly what vuln class a report will be from just the title, most of the time." },
      { t: "Attempt your first real bug bounty target", r: "Bugcrowd (free to join)", u: "https://www.bugcrowd.com/", d: 3, free: "free", more: [{ r: "Hacker101", u: "https://www.hacker101.com/" }], dep: "Done when: you've submitted one report, even a duplicate or 'not applicable.' The submission is the milestone, not the bounty." },
      { t: "Build portfolio — GitHub + write-up blog", r: "GitHub Pages (free hosting)", u: "https://pages.github.com/", d: 2, free: "free", dep: "Done when: a recruiter clicking your GitHub sees real work, not empty repos." },
    ],
  },
  {
    id: 12, code: "P12", title: "Cert + Capstone", tagline: "Package a year of work into something that gets you hired.",
    subs: ["A · Certifications and cloud", "B · Capstone and proof", "C · Specialization and job search"],
    videoNote: "Couldn't find one verified full-course video that fits this phase's mixed content (cert prep + resume + cloud) well — being honest rather than forcing a weak match. Professor Messer's course (linked in P04) already covers Security+ exam prep in full.",
    books: [{ title: "CompTIA Security+ Study Guide (SY0-701)", author: "Mike Chapple & David Seidl", note: "optional, paid — Sybex, denser final reference before the exam" }],
    topics: [
      { t: "Sit CompTIA Security+ or eJPT (pick one)", r: "CompTIA Security+ overview", u: "https://www.comptia.org/certifications/security", d: 3, free: "freemium", more: [{ r: "Professor Messer Security+ course (free prep)", u: "https://www.professormesser.com/sy0-701-certification-course/" }], sub: "A · Certifications and cloud", dep: "Heads up: the exam itself costs money (about $425 list price when I checked; look for student pricing) — that's unavoidable for any real credential. Everything to prepare (Professor Messer) was free. Done when: you pass, or you decide the free knowledge is enough for now and the cert can wait. SY0-701 may be retired by then, so check the current exam code first." },
      { t: "Build 1 capstone project end to end, documented", r: "eJPT overview (alt cert path)", u: "https://ine.com/security/certifications/ejpt-certification", d: 3, free: "freemium", more: [{ r: "GOAD (home AD lab)", u: "https://github.com/Orange-Cyberdefense/GOAD" }, { r: "Security Onion (home SOC lab)", u: "https://github.com/Security-Onion-Solutions/securityonion" }], sub: "B · Capstone and proof", dep: "eJPT is a paid cert — optional alt path, not required. Done when: your capstone combines at least 2 skills from different phases (e.g. web + AD, or scripting + blue team)." },
      { t: "Rewrite resume around what you actually built", r: "Use your GitHub as proof, not claims", u: "https://github.com/", d: 1, free: "free", sub: "B · Capstone and proof", dep: "Done when: every bullet point links to something real a recruiter can click and verify." },
      { t: "Pick a specialization to lean into — cloud security, AI security, or GRC are the roles hardest to fill right now", r: "CyberSeek career pathway tool", u: "https://www.cyberseek.org/pathway.html", d: 1, free: "free", sub: "C · Specialization and job search", dep: "Done when: you can say in one sentence why you want that specific specialization, not just 'it pays well.' Generalists get interviews, specialists get offers — this is real hiring data, not a guess about 2030." },
      { t: "Target prep for Palo Alto Networks specifically — LEAP early-career program, Unit 42 Academy (DFIR/GRC/OffSec tracks)", r: "Palo Alto Networks Early Careers page", u: "https://jobs.paloaltonetworks.com/en/early-in-career", d: 1, free: "free", sub: "C · Specialization and job search", dep: "Done when: you can name the specific LEAP track that fits your specialization and have tailored your resume/GitHub toward it. This improves your odds — it's targeting, not a guarantee." },
      { t: "Apply — SOC analyst, jr pentester, bug bounty income", r: "HackerOne Hacktivity + job boards", u: "https://hackerone.com/hacktivity", d: 1, free: "free", more: [{ r: "Palo Alto Networks early careers", u: "https://jobs.paloaltonetworks.com/en/early-in-career" }, { r: "Cisco careers", u: "https://careers.cisco.com/" }], sub: "C · Specialization and job search", dep: "Done when: you've sent 60 targeted applications and logged each one in the funnel tracker on this page. 60 is my suggested target, not a published norm. Rejections and silence are data: the funnel shows which stage is failing." },
      { t: "Map your cert ladder — A+ / Network+ / Linux+ / Security+ / CCNA now, CEH / OSCP / CISA / CISM / GSEC / GPEN / GWAPT / CREST / CISSP later", r: "CompTIA certification roadmap", u: "https://www.comptia.org/certifications", d: 1, free: "free", sub: "A · Certifications and cloud", dep: "This page is free to browse — the exams themselves cost money and come later, spread over years, not all at once." },
      { t: "Cloud fundamentals primer — IaaS/PaaS/SaaS, AWS/Azure/GCP basics, Infrastructure as Code, serverless, cloud vs on-prem security differences", r: "AWS: What is Cloud Computing", u: "https://aws.amazon.com/what-is-cloud-computing/", d: 2, free: "free", more: [{ r: "AWS Skill Builder (free digital training)", u: "https://skillbuilder.aws/" }, { r: "Microsoft Learn: Azure training", u: "https://learn.microsoft.com/en-us/training/azure/" }], sub: "A · Certifications and cloud", dep: "Done when: you can explain the difference between IaaS/PaaS/SaaS using a real product as an example for each." },
      { t: "Cloud security in practice — shared responsibility, IAM and misconfiguration risks, container and Kubernetes basics, virtualization and hypervisor security", r: "Kubernetes docs: Security concepts", u: "https://kubernetes.io/docs/concepts/security/", d: 3, free: "free", more: [{ r: "flaws.cloud (free AWS misconfiguration challenges)", u: "https://flaws.cloud/" }], sub: "A · Certifications and cloud", dep: "Done when: you can explain the shared responsibility model, name 3 common cloud misconfigurations, and describe what a container escape is. Cloud security ranked among the top skill demands in the industry surveys I looked at earlier." },
      { t: "Placement-safe core CS revision — data structures, algorithms, DBMS, operating systems, computer networks", r: "MIT OpenCourseWare 6.006 Introduction to Algorithms", u: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", d: 2, free: "free", more: [{ r: "CMU 15-445 Database Systems", u: "https://15445.courses.cs.cmu.edu/" }, { r: "Harvard CS50", u: "https://cs50.harvard.edu/x/" }, { r: "Operating Systems: Three Easy Pieces", u: "https://pages.cs.wisc.edu/~remzi/OSTEP/" }], sub: "C · Specialization and job search", hide: true, dep: "Done when: you can solve easy and medium data structure problems under time pressure and explain OS, DBMS and networking basics in an interview. Campus drives commonly test these, so check your target companies' patterns." },
      { t: "Breach-and-attack simulation and secrets management — Infection Monkey and CyberArk Conjur", r: "Infection Monkey (GitHub, free)", u: "https://github.com/guardicore/monkey", d: 3, free: "free", more: [{ r: "CyberArk Conjur (GitHub)", u: "https://github.com/cyberark/conjur" }], sub: "A · Certifications and cloud", dep: "Done when: you've run Infection Monkey in an isolated lab, read its report, and can explain what secrets management solves (no hard-coded credentials). Both tools appear in a JNTUH skill-development course. Lab only: never run attack simulation on a network you don't own." },
      { t: "Cloud storage services and cloud models — S3, Dropbox, Box, OneDrive, Google Drive, iCloud; private, public and hybrid", r: "AWS: What is Cloud Computing", u: "https://aws.amazon.com/what-is-cloud-computing/", d: 1, free: "free", more: [{ r: "Microsoft Learn: Azure training", u: "https://learn.microsoft.com/en-us/training/azure/" }], sub: "A · Certifications and cloud", dep: "Done when: you can sort those services into their service models and name one way each can leak data (public buckets, over-shared links, syncing sensitive files)." },
      { t: "Cloud IAM and storage security in practice — AWS IAM, Azure Entra roles, GCP IAM; public buckets, least privilege, audit logging", r: "AWS IAM User Guide", u: "https://docs.aws.amazon.com/IAM/latest/UserGuide/", d: 3, free: "free", more: [{ r: "flaws2.cloud", u: "https://flaws2.cloud/" }, { r: "Azure security documentation", u: "https://learn.microsoft.com/en-us/azure/security/" }, { r: "Google Cloud security best practices", u: "https://cloud.google.com/security/best-practices" }, { r: "CloudGoat (GitHub)", u: "https://github.com/RhinoSecurityLabs/cloudgoat" }], sub: "A · Certifications and cloud", dep: "Done when: in a free-tier account you can find an over-permissive IAM policy, fix it to least privilege, turn on audit logging, and show a storage bucket that is private. Cloud security ranked among the top skill demands in the ISC2 survey I found earlier." },
    ],
  },
  {
    id: 13, code: "PJ", title: "Job Machine", tagline: "Runs alongside everything else, starting once you reach Networking. This is where offers actually come from.",
    books: [],
    topics: [
      { t: "Resume v1, LinkedIn profile and GitHub README built from proof, not claims", r: "GitHub Docs", u: "https://docs.github.com/", d: 1, free: "free", h: 8, ar: true, dep: "Done when: your resume, LinkedIn and GitHub README all link to something a stranger can verify. Start a draft early and update it after every step. The resume-template.md and github-guide.md files from earlier in this project give the structure." },
      { t: "Interview prep, technical — narrate a real incident out loud: timeline, evidence, ATT&CK mapping, containment, lessons", r: "The DFIR Report (use a real case as your script)", u: "https://thedfirreport.com/", d: 2, free: "free", h: 30, ar: true, more: [{ r: "MITRE ATT&CK", u: "https://attack.mitre.org/" }, { r: "Palo Alto Networks Cyberpedia", u: "https://www.paloaltonetworks.com/cyberpedia" }], dep: "Done when: you can walk through 3 real cases in about 5 minutes each without notes, and say what you'd check next and why at every step." },
      { t: "Interview prep, behavioral — 5 STAR stories (Situation, Task, Action, Result) from your projects and labs", r: "Find a practice partner: OWASP local chapters", u: "https://owasp.org/chapters/", d: 1, free: "free", h: 10, ar: true, dep: "Done when: you have 5 stories, each under 2 minutes, covering a failure, a disagreement, a deadline, a technical deep dive and something you taught yourself." },
      { t: "Referral and outreach — 5 personalized messages a week to practitioners or recruiters; ask for advice, not a job", r: "LinkedIn", u: "https://www.linkedin.com/", d: 1, free: "free", h: 20, ar: true, dep: "Done when: you've sent 60 messages over time (my suggested target) and had at least 10 conversations. Template: 'Hi NAME, I'm a second-year IT student working toward incident response. I wrote up CASE (link). Could I ask you two questions about how you started?'" },
      { t: "Practitioner feedback loop — get 3 practitioners to review a write-up and this roadmap, and run one mock interview a month", r: "OWASP chapters (find a local one)", u: "https://owasp.org/chapters/", d: 2, free: "free", h: 16, ar: true, more: [{ r: "r/blueteamsec", u: "https://www.reddit.com/r/blueteamsec/" }, { r: "r/netsec", u: "https://www.reddit.com/r/netsec/" }], dep: "Done when: 3 practitioners have given written feedback, you've changed something because of it, and you've done at least 6 mock interviews. Nobody in the field has reviewed this roadmap yet, and I can't fix that for you. Ask: 'Could you look at this one-page incident write-up and tell me the first thing you would change?'" },
      { t: "DSA and aptitude practice — steady weekly problems so campus coding tests and aptitude rounds don't block you", r: "MIT OpenCourseWare 6.006 Introduction to Algorithms", u: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", d: 2, free: "free", h: 60, ar: true, more: [{ r: "Harvard CS50", u: "https://cs50.harvard.edu/x/" }, { r: "IndiaBIX (free aptitude practice)", u: "https://www.indiabix.com/" }, { r: "CMU 15-445 Database Systems", u: "https://15445.courses.cs.cmu.edu/" }, { r: "Operating Systems: Three Easy Pieces", u: "https://pages.cs.wisc.edu/~remzi/OSTEP/" }], dep: "Done when: you can solve easy and medium problems under time pressure and have a weekly habit (my suggested target is 100 problems). Check each target company's own test format." },
      { t: "Internship search — apply for a summer security, cloud or IT internship", r: "Internshala", u: "https://internshala.com/", d: 1, free: "free", h: 12, ar: true, more: [{ r: "Palo Alto Networks early careers", u: "https://jobs.paloaltonetworks.com/en/early-in-career" }, { r: "Cisco careers", u: "https://careers.cisco.com/" }], dep: "Done when: you've applied to 15 internships (my suggested target) and logged each in the funnel tracker. An internship is the cheapest way past 'no experience'." },
      { t: "Application funnel — log every application and review the numbers monthly", r: "CyberSeek job heat map", u: "https://www.cyberseek.org/heatmap.html", d: 1, free: "free", h: 20, ar: true, dep: "Done when: you review applications, replies, interviews and offers every month and change one thing based on the numbers. Few replies: fix the resume or targeting. Few interviews: fix the portfolio. Few offers: fix interview prep. Use the funnel tracker on this page." },
    ],
  },
  {
    id: 14, code: "XR", title: "Rust for Security Tooling", tagline: "Optional. A systems language that malware authors and security-tool builders both use.",
    optional: true,
    books: [],
    topics: [
      { t: "Rust setup and language basics — Rust and Cargo, IDEs, the playground, syntax, variables, control flow, functions, pattern matching, enums, structs, impl blocks", r: "The Rust Programming Language (the Book)", u: "https://doc.rust-lang.org/book/", d: 2, free: "free", more: [{ r: "Rust by Example", u: "https://doc.rust-lang.org/rust-by-example/" }, { r: "Rustlings exercises (GitHub)", u: "https://github.com/rust-lang/rustlings" }], dep: "Done when: you have built and run a small Cargo project with an enum, a struct with an impl block and a match expression." },
      { t: "Rust data structures — integers, floats, strings, tuples, arrays, vectors, hash maps and sets, linked lists, stacks, queues, binary heaps; BTreeMap, Rc, Arc, Mutex, RwLock, channels", r: "Rust standard library docs", u: "https://doc.rust-lang.org/std/", d: 2, free: "free", more: [{ r: "The Rust Book: common collections", u: "https://doc.rust-lang.org/book/ch08-00-common-collections.html" }], dep: "Done when: you can pick the right collection for a task and explain when to use Rc, Arc and Mutex." },
      { t: "Ownership, borrowing, slices, stack vs heap, and lifetimes", r: "The Rust Book: understanding ownership", u: "https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html", d: 3, free: "free", more: [{ r: "The Rust Book: lifetime syntax", u: "https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html" }], dep: "Done when: you can explain in your own words why the borrow checker rejects a dangling reference, and fix three compiler errors about ownership or lifetimes." },
      { t: "Error handling, modules and crates — Option and Result, the ? operator, custom error types, Cargo dependencies, publishing on crates.io", r: "The Rust Book: error handling", u: "https://doc.rust-lang.org/book/ch09-00-error-handling.html", d: 2, free: "free", more: [{ r: "The Cargo Book", u: "https://doc.rust-lang.org/cargo/" }], dep: "Done when: a small program of yours returns Result with a custom error type, uses the ? operator, and is split into modules." },
      { t: "Traits and generics — trait definitions and bounds, associated types, generics and type-level programming", r: "The Rust Book: generic types, traits and lifetimes", u: "https://doc.rust-lang.org/book/ch10-00-generics.html", d: 3, free: "free", dep: "Done when: you can write a generic function with a trait bound and implement a trait for two of your own types." },
      { t: "Concurrency and async — threads, channels, atomics, memory barriers, futures, async/await, Tokio, async-std, smol", r: "Tokio tutorial", u: "https://tokio.rs/tokio/tutorial", d: 3, free: "free", more: [{ r: "The Rust Book: fearless concurrency", u: "https://doc.rust-lang.org/book/ch16-00-concurrency.html" }], dep: "Done when: you have written a small multithreaded program and an async TCP echo server with Tokio." },
      { t: "Testing, macros and tooling — unit and integration tests, property-based testing, declarative and procedural macros, rustdoc, Criterion, rust-gdb and rust-lldb", r: "The Rust Book: automated tests", u: "https://doc.rust-lang.org/book/ch11-00-testing.html", d: 3, free: "free", more: [{ r: "Rust by Example: macros", u: "https://doc.rust-lang.org/rust-by-example/macros.html" }], dep: "Done when: your project has unit and integration tests, one declarative macro, and generated rustdoc pages." },
      { t: "Rust for security tools — clap command-line tools, serde, networking with reqwest and hyper, cryptography crates (ring, sodiumoxide), databases (Diesel, sqlx, rusqlite), web with Axum", r: "Rust Cookbook", u: "https://rust-lang-nursery.github.io/rust-cookbook/", d: 2, free: "free", more: [{ r: "serde", u: "https://serde.rs/" }, { r: "RustSec advisory database", u: "https://rustsec.org/" }, { r: "Axum documentation", u: "https://docs.rs/axum" }], dep: "Done when: you have built a small command-line tool that parses a log file with serde and clap, and checked its dependencies against the RustSec advisory database." },
      { t: "Embedded, WebAssembly, GUI and games (explore only) — embedded-hal, wasm-bindgen and wasm-pack, Tauri and gtk-rs, Bevy and macroquad", r: "The Embedded Rust Book", u: "https://docs.rust-embedded.org/book/", d: 2, free: "free", more: [{ r: "Rust and WebAssembly", u: "https://rustwasm.github.io/docs/book/" }, { r: "Tauri", u: "https://tauri.app/" }, { r: "Bevy", u: "https://bevyengine.org/" }], dep: "Done when: you have compiled one small example in any one of these areas and can say what Rust brings to it." },
    ],
  },
  {
    id: 15, code: "XB", title: "Blockchain and Smart Contract Security", tagline: "Optional. Smart contract auditing is a real security specialty.",
    optional: true,
    books: [],
    topics: [
      { t: "Blockchain basics — decentralization and why it matters, structure and operations, mining and incentive models, decentralization vs trust, forking, consensus protocols, interoperability", r: "Ethereum.org developer documentation", u: "https://ethereum.org/developers/docs/", d: 1, free: "free", more: [{ r: "Bitcoin whitepaper", u: "https://bitcoin.org/bitcoin.pdf" }], dep: "Done when: you can explain how a block is added, what consensus does, and why forks happen, without jargon." },
      { t: "Cryptocurrencies, wallets and the cryptography underneath — keys, signatures, hashes", r: "Ethereum.org: wallets", u: "https://ethereum.org/wallets/", d: 1, free: "free", more: [{ r: "Crypto101", u: "https://www.crypto101.io/" }], dep: "Done when: you can explain how a wallet signs a transaction and what happens if the private key leaks." },
      { t: "Blockchain platforms — Ethereum and EVM chains, non-EVM chains (Solana, TON), layer 2s, and client nodes (Geth, Besu, Nethermind, Substrate)", r: "Ethereum.org: nodes and clients", u: "https://ethereum.org/developers/docs/nodes-and-clients/", d: 2, free: "free", more: [{ r: "Ethereum.org: layer 2", u: "https://ethereum.org/layer-2/" }, { r: "Solana documentation", u: "https://solana.com/docs" }, { r: "TON documentation", u: "https://docs.ton.org/" }], dep: "Done when: you can compare an EVM chain, a non-EVM chain and a layer 2, and say what a client node does." },
      { t: "Smart contracts — Solidity, Vyper and Rust; testing, deployment, monitoring and upgrades; Hardhat, Foundry, Brownie, Truffle", r: "Solidity documentation", u: "https://docs.soliditylang.org/", d: 3, free: "free", more: [{ r: "Foundry Book", u: "https://book.getfoundry.sh/" }, { r: "Hardhat documentation", u: "https://hardhat.org/docs" }, { r: "Vyper documentation", u: "https://docs.vyperlang.org/" }], dep: "Done when: you have written, tested and deployed a small contract to a test network." },
      { t: "Smart contract security — common threat vectors, source-of-randomness attacks, fuzz testing and static analysis; Slither, Manticore, MythX, Echidna, OpenZeppelin", r: "Ethernaut (OpenZeppelin, free wargame)", u: "https://ethernaut.openzeppelin.com/", d: 3, free: "free", more: [{ r: "Damn Vulnerable DeFi", u: "https://www.damnvulnerabledefi.xyz/" }, { r: "ConsenSys Smart Contract Best Practices", u: "https://consensys.github.io/smart-contract-best-practices/" }, { r: "Slither (GitHub)", u: "https://github.com/crytic/slither" }, { r: "Echidna (GitHub)", u: "https://github.com/crytic/echidna" }], dep: "Done when: you have solved at least 5 Ethernaut levels, and can explain reentrancy and why on-chain randomness is predictable." },
      { t: "Oracles, tokens and storage — Chainlink and oracle networks, hybrid smart contracts, ERC token standards, decentralized storage", r: "Chainlink documentation", u: "https://docs.chain.link/", d: 2, free: "free", more: [{ r: "Ethereum.org: token standards", u: "https://ethereum.org/developers/docs/standards/tokens/" }, { r: "IPFS documentation", u: "https://docs.ipfs.tech/" }], dep: "Done when: you can explain why a contract needs an oracle and what an ERC-20 token must implement." },
      { t: "dApps — DeFi, DAOs, NFTs, payments, insurance; ethers.js and web3.js; node-as-a-service providers; frontend frameworks", r: "Ethereum.org: dapps", u: "https://ethereum.org/developers/docs/dapps/", d: 2, free: "free", more: [{ r: "ethers.js documentation", u: "https://docs.ethers.org/" }], dep: "Done when: you have connected a small web page to a test-network contract with ethers.js." },
      { t: "Building for scale — state and payment channels, optimistic rollups and fraud proofs, ZK rollups and proofs, validium, plasma, sidechains, Ethereum upgrades", r: "Ethereum.org: scaling", u: "https://ethereum.org/developers/docs/scaling/", d: 3, free: "free", more: [{ r: "Ethereum.org: optimistic rollups", u: "https://ethereum.org/developers/docs/scaling/optimistic-rollups/" }, { r: "Ethereum.org: ZK rollups", u: "https://ethereum.org/developers/docs/scaling/zk-rollups/" }], dep: "Done when: you can explain how an optimistic rollup differs from a ZK rollup and what each trades off." },
      { t: "Developer workflow — IDEs, faucets, version control with Git, repository hosting (GitHub, GitLab, Bitbucket), management platforms", r: "Pro Git (free book)", u: "https://git-scm.com/book", d: 1, free: "free", more: [{ r: "GitHub Docs", u: "https://docs.github.com/" }], dep: "Done when: your contract project lives in a Git repository with sensible commits and a README." },
    ],
  },
  {
    id: 16, code: "XA", title: "Software Architecture and Design", tagline: "Optional. Helpful for security architecture and for building your own tools.",
    optional: true,
    books: [],
    topics: [
      { t: "The architect's role — what software architecture is, levels (application, solution, enterprise), responsibilities and the skills architects need", r: "Martin Fowler: Software architecture guide", u: "https://martinfowler.com/architecture/", d: 1, free: "free", dep: "Done when: you can explain the three levels of architecture and what an architect decides that a developer does not." },
      { t: "Clean code principles — meaningful names, small functions, pure functions, low complexity, fast independent tests, command-query separation", r: "Refactoring Guru", u: "https://refactoring.guru/", d: 2, free: "free", dep: "Done when: you can refactor a 50-line function into smaller named functions without changing its behavior, and show the tests that prove it." },
      { t: "Programming paradigms and OOP — structured, functional and object-oriented programming; abstraction, encapsulation, inheritance, polymorphism, interfaces", r: "Refactoring Guru: design principles", u: "https://refactoring.guru/design-patterns", d: 2, free: "free", dep: "Done when: you can explain each OOP pillar with an example and say when composition beats inheritance." },
      { t: "Design principles — SOLID, DRY, YAGNI, composition over inheritance, Law of Demeter, tell-don't-ask, program against abstractions", r: "Refactoring Guru: design principles", u: "https://refactoring.guru/design-patterns", d: 2, free: "free", dep: "Done when: you can find a SOLID violation in real code and fix it." },
      { t: "Design patterns — GoF and PoSA patterns", r: "Refactoring Guru: pattern catalog", u: "https://refactoring.guru/design-patterns/catalog", d: 2, free: "free", dep: "Done when: you can implement three patterns (for example Strategy, Observer and Factory) and say when not to use them." },
      { t: "Architectural styles and patterns — layered, client-server, event-driven, publish-subscribe, microservices, serverless, SOA, microkernel, MVC/MVP/MVVM, CQRS, event sourcing, domain-driven design", r: "microservices.io pattern language", u: "https://microservices.io/patterns/", d: 3, free: "free", more: [{ r: "Martin Fowler: microservices", u: "https://martinfowler.com/articles/microservices.html" }, { r: "Azure Architecture Center: architecture styles", u: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/" }], dep: "Done when: you can pick a style for a small system and defend the trade-offs in a one-page decision note." },
      { t: "Enterprise patterns — DTOs, repositories, mappers, identity maps, transaction script, value objects, entities, ORMs", r: "Martin Fowler: Patterns of Enterprise Application Architecture catalog", u: "https://martinfowler.com/eaaCatalog/", d: 3, free: "free", dep: "Done when: you can explain the repository and data mapper patterns and when an ORM helps or hurts." },
      { t: "Working with data and integrations — SQL and NoSQL, data warehouses, ETL, Hadoop and Spark; REST, GraphQL, gRPC, SOAP, messaging queues", r: "The System Design Primer (GitHub)", u: "https://github.com/donnemartin/system-design-primer", d: 2, free: "free", dep: "Done when: you can choose between SQL and NoSQL and between REST and messaging for a given scenario, and say why." },
      { t: "Operations knowledge for architects — infrastructure as code, cloud providers, containers, CI/CD, service mesh, cloud design patterns, networks", r: "Azure Architecture Center: cloud design patterns", u: "https://learn.microsoft.com/en-us/azure/architecture/patterns/", d: 2, free: "free", dep: "Done when: you can name five cloud design patterns and the problem each solves." },
      { t: "Web and mobile architecture — SPA, SSR and SSG, micro-frontends, React, Vue and Angular, functional and reactive programming", r: "web.dev", u: "https://web.dev/", d: 2, free: "free", dep: "Done when: you can explain SPA vs SSR vs SSG and when a micro-frontend split is worth the cost." },
      { t: "Frameworks, management and certifications — UML, TOGAF, BABOK, IAF; Agile, Scrum, Kanban, XP, SAFe and LeSS; PMI, ITIL, Prince2, RUP", r: "Atlassian Agile Coach", u: "https://www.atlassian.com/agile", d: 1, free: "free", more: [{ r: "The Open Group: TOGAF", u: "https://www.opengroup.org/togaf" }, { r: "UML.org", u: "https://www.uml.org/" }], dep: "Done when: you can draw a UML class and sequence diagram and explain Scrum and Kanban in your own words." },
      { t: "Enterprise software platforms (explore only) — SAP, Salesforce, Microsoft Dynamics, IBM and EMC suites", r: "SAP Learning", u: "https://learning.sap.com/", d: 1, free: "free", more: [{ r: "Salesforce Trailhead", u: "https://trailhead.salesforce.com/" }], dep: "Done when: you can say what each platform is used for and who typically buys it." },
      { t: "Secure architecture — threat modeling, security in the design stage, authentication strategies (the bridge between this track and the security roadmap)", r: "Threat Modeling Manifesto", u: "https://www.threatmodelingmanifesto.org/", d: 2, free: "free", more: [{ r: "OWASP Threat Modeling", u: "https://owasp.org/www-community/Threat_Modeling" }], dep: "Done when: you have threat-modeled one of your own designs and listed its top three risks with a mitigation for each." },
    ],
  },
  {
    id: 17, code: "XC", title: "Cloudflare Edge Platform", tagline: "Optional. Serverless edge development, with security and performance features.",
    optional: true,
    books: [],
    topics: [
      { t: "Prerequisites — JavaScript fundamentals, command line, HTTP and web protocols, Git, Node.js and npm, TypeScript, serverless architecture", r: "Cloudflare Workers documentation", u: "https://developers.cloudflare.com/workers/", d: 1, free: "free", more: [{ r: "MDN JavaScript Guide", u: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide" }], dep: "Done when: you can write and run a small TypeScript function with Node, and explain what serverless means." },
      { t: "Workers core — runtime, edge computing, request and response handling, the Fetch API, lifecycle, bindings, caching, middleware", r: "Cloudflare Workers: get started", u: "https://developers.cloudflare.com/workers/get-started/", d: 2, free: "free", dep: "Done when: you have deployed a Worker that handles a request and returns a cached response." },
      { t: "Frameworks and tools — Hono, Itty Router, Wrangler, Miniflare, DevTools, CI/CD pipelines, frontend frameworks", r: "Wrangler documentation", u: "https://developers.cloudflare.com/workers/wrangler/", d: 2, free: "free", more: [{ r: "Hono", u: "https://hono.dev/" }], dep: "Done when: you can develop locally with Wrangler, deploy from a pipeline, and use Hono for routing." },
      { t: "Storage — Workers KV, R2 object storage, D1 databases with migrations and Drizzle or Prisma, Durable Objects", r: "Cloudflare D1 documentation", u: "https://developers.cloudflare.com/d1/", d: 3, free: "free", more: [{ r: "Workers KV", u: "https://developers.cloudflare.com/kv/" }, { r: "R2", u: "https://developers.cloudflare.com/r2/" }, { r: "Durable Objects", u: "https://developers.cloudflare.com/durable-objects/" }], dep: "Done when: you have used KV, R2 and D1 from one Worker and can say which fits which data." },
      { t: "Queues and workflows — message processing, background jobs, rate limiting, dead letter queues, durable execution", r: "Cloudflare Queues documentation", u: "https://developers.cloudflare.com/queues/", d: 2, free: "free", more: [{ r: "Workflows", u: "https://developers.cloudflare.com/workflows/" }], dep: "Done when: you can push a job to a queue, process it, and handle a failure with a dead letter queue." },
      { t: "AI and media — Workers AI, Vectorize, AI Gateway, Browser Rendering, Stream, Images, Calls, Email Workers", r: "Workers AI documentation", u: "https://developers.cloudflare.com/workers-ai/", d: 2, free: "free", more: [{ r: "Vectorize", u: "https://developers.cloudflare.com/vectorize/" }, { r: "Stream", u: "https://developers.cloudflare.com/stream/" }, { r: "Images", u: "https://developers.cloudflare.com/images/" }, { r: "Email Routing", u: "https://developers.cloudflare.com/email-routing/" }], dep: "Done when: you have run one model through Workers AI and stored an embedding in Vectorize." },
      { t: "Security and performance — the Workers isolate security model, web security headers, rate limiting, Cache API, HTML rewriting, edge SSL/TLS, bot management", r: "Cloudflare Learning Center", u: "https://www.cloudflare.com/learning/", d: 2, free: "free", more: [{ r: "Workers security model", u: "https://developers.cloudflare.com/workers/reference/security-model/" }], dep: "Done when: you can explain the isolate model, set security headers from a Worker, and describe how rate limiting and bot management protect a site." },
      { t: "Integrations and operations — Pages Functions, service bindings, inter-Worker communication, external APIs, webhooks, event-driven design; testing, monitoring, debugging, tunnels", r: "Cloudflare Pages documentation", u: "https://developers.cloudflare.com/pages/", d: 2, free: "free", dep: "Done when: you have connected two Workers with a service binding and handled one webhook end to end." },
    ],
  },
  {
    id: 18, code: "XD", title: "Design Systems", tagline: "Optional. Front-end and UX craft, not on the SOC or IR path.",
    optional: true,
    books: [],
    topics: [
      { t: "Design system basics — what it is and why, design system vs component library, atomic design, stakeholders, and the vocabulary (component, design language, governance, pattern, pilot, token, UI kit)", r: "Atomic Design by Brad Frost (free online)", u: "https://atomicdesign.bradfrost.com/", d: 1, free: "free", dep: "Done when: you can explain a design system to a non-designer and name the five levels of atomic design." },
      { t: "Making a design system — from scratch or from existing design: visual audit, identifying elements and components", r: "Material Design 3", u: "https://m3.material.io/", d: 2, free: "free", dep: "Done when: you have run a visual audit of one real product and listed its repeated colors, type styles and components." },
      { t: "Design language and guidelines — principles, tone of voice, terminology, brand and logo use, accessibility, microcopy", r: "GOV.UK Design System", u: "https://design-system.service.gov.uk/", d: 2, free: "free", dep: "Done when: you have written a one-page set of principles and tone-of-voice rules for a product." },
      { t: "Design tokens — functional colors and dark mode, units, grid, breakpoints, spacing, layout, typography, iconography", r: "W3C Design Tokens Community Group", u: "https://www.w3.org/community/design-tokens/", d: 2, free: "free", dep: "Done when: your tokens live in one file and a color change in it updates a small page." },
      { t: "Core components — avatar, banner, badge, button, card, carousel, dropdown, icon, input (text, checkbox, radio, switch), select, textarea, list, loading indicator, modal, tabs, toast, tooltip", r: "The Component Gallery", u: "https://component.gallery/", d: 2, free: "free", more: [{ r: "Storybook", u: "https://storybook.js.org/" }], dep: "Done when: you have built five of these components with states, keyboard support and tokens." },
      { t: "Tooling and contribution — design editor and plugins, version control, component catalog, documentation, code style, unit and accessibility testing, semantic versioning, release strategy, commit guidelines, PR templates", r: "Semantic Versioning", u: "https://semver.org/", d: 2, free: "free", more: [{ r: "Conventional Commits", u: "https://www.conventionalcommits.org/" }, { r: "axe accessibility testing", u: "https://www.deque.com/axe/" }], dep: "Done when: your component library has a catalog, tests, accessibility checks and a versioned release." },
      { t: "Project management and analytics — task management, roadmap milestones, ticketing; component analytics, service and health metrics", r: "EightShapes: design systems articles", u: "https://medium.com/eightshapes-llc", d: 1, free: "free", dep: "Done when: you can describe how a design system team plans work and measures adoption." },
      { t: "Communication and governance — community meetings, channels, office hours, FAQs, contribution process", r: "Atlassian Team Playbook", u: "https://www.atlassian.com/team-playbook", d: 1, free: "free", dep: "Done when: you have drafted a contribution guide and a short FAQ for a design system." },
    ],
  },
  {
    id: 19, code: "XF", title: "Frontier Security A: Enterprise and Infrastructure", tagline: "Optional. A 2030–2035 forecast, not a promise. The pay and scarcity claims in the source text are unverified.",
    subs: ["1 · Post-quantum cryptography and agility", "2 · Agentic AI and model security", "3 · Non-human identity and ITDR", "4 · Autonomous defense engineering", "5 · OT, ICS and IoT resilience", "6 · Provenance, supply chain and deepfake defense"],
    optional: true,
    books: [],
    topics: [
      { t: "Cryptographic agility — inventory every use of RSA and ECC in code, certificates, VPNs and HSMs, and design systems so algorithms can be swapped without rewriting applications", r: "NIST Post-Quantum Cryptography project", u: "https://csrc.nist.gov/projects/post-quantum-cryptography/publications", d: 3, free: "free", more: [{ r: "Open Quantum Safe project", u: "https://openquantumsafe.org/" }, { r: "liboqs (GitHub)", u: "https://github.com/open-quantum-safe/liboqs" }], sub: "1 · Post-quantum cryptography and agility", dep: "Done when: you have scanned a small project or your own server for RSA and ECC use and written a migration plan. This builds on the post-quantum topic in P04." },
      { t: "Hybrid key exchange and the NIST algorithms — ML-KEM and ML-DSA in practice", r: "Open Quantum Safe project", u: "https://openquantumsafe.org/", d: 3, free: "free", more: [{ r: "NIST FIPS 203 (ML-KEM)", u: "https://csrc.nist.gov/pubs/fips/203/final" }, { r: "NIST FIPS 204 (ML-DSA)", u: "https://csrc.nist.gov/pubs/fips/204/final" }], sub: "1 · Post-quantum cryptography and agility", dep: "Done when: you have run a hybrid post-quantum key exchange in a lab and can explain why hybrid schemes are used during the transition." },
      { t: "AI red teaming — indirect prompt injection, training-data poisoning, model inversion, jailbreaks", r: "PortSwigger: Web LLM attacks", u: "https://portswigger.net/web-security/llm-attacks", d: 3, free: "free", more: [{ r: "MITRE ATLAS", u: "https://atlas.mitre.org/" }, { r: "Gandalf by Lakera", u: "https://gandalf.lakera.ai/" }, { r: "garak (GitHub)", u: "https://github.com/NVIDIA/garak" }, { r: "PyRIT (GitHub)", u: "https://github.com/Azure/PyRIT" }], sub: "2 · Agentic AI and model security", dep: "Done when: you have broken a deliberately vulnerable LLM app in a lab with a prompt injection, written up the attack chain, and mapped it to MITRE ATLAS." },
      { t: "Agentic runtime guardrails — execution boundaries, privilege separation, human approval for risky tool calls, MCP and multi-agent workflows", r: "Model Context Protocol documentation", u: "https://modelcontextprotocol.io/", d: 3, free: "free", more: [{ r: "OWASP Top 10 for Agentic Applications 2026", u: "https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026" }], sub: "2 · Agentic AI and model security", dep: "Done when: you can design an agent that can only call an allow-list of tools with least-privilege credentials and a human approval step for risky actions, and explain what happens when its prompt is hijacked." },
      { t: "Privacy-enhancing technologies — confidential computing, federated learning, homomorphic encryption", r: "Confidential Computing Consortium", u: "https://confidentialcomputing.io/", d: 3, free: "free", more: [{ r: "Flower (federated learning)", u: "https://flower.ai/" }, { r: "Microsoft SEAL (GitHub)", u: "https://github.com/microsoft/SEAL" }], sub: "2 · Agentic AI and model security", dep: "Done when: you can explain, with one example each, what confidential computing, federated learning and homomorphic encryption protect and what each costs in performance." },
      { t: "Non-human identity governance — service accounts, API keys, OAuth apps and consent scopes, workload identity, short-lived credentials", r: "OWASP Non-Human Identities Top 10", u: "https://owasp.org/www-project-non-human-identities-top-10/", d: 3, free: "free", more: [{ r: "SPIFFE", u: "https://spiffe.io/" }, { r: "Microsoft Entra workload identities", u: "https://learn.microsoft.com/en-us/entra/workload-id/" }, { r: "RFC 9700: OAuth 2.0 security best current practice", u: "https://datatracker.ietf.org/doc/html/rfc9700" }], sub: "3 · Non-human identity and ITDR", dep: "Done when: you have inventoried every service account, token and OAuth app in a lab environment and replaced one long-lived key with a short-lived credential." },
      { t: "Identity threat detection and response (ITDR) — token theft, session hijacking, anomalous token use, privilege escalation, behavioral baselines", r: "MITRE ATT&CK: Steal Application Access Token (T1528)", u: "https://attack.mitre.org/techniques/T1528/", d: 3, free: "free", more: [{ r: "MITRE ATT&CK: Valid Accounts (T1078)", u: "https://attack.mitre.org/techniques/T1078/" }], sub: "3 · Non-human identity and ITDR", dep: "Done when: you can write three detection ideas for stolen-token abuse (impossible travel, a new device with an old token, abnormal API volume), test one against sample logs, and explain its false-positive risk." },
      { t: "Detection-as-code — version-controlled detections, CI/CD tests that replay attacks, rollback of noisy rules", r: "Sigma documentation", u: "https://sigmahq.io/", d: 3, free: "free", more: [{ r: "pySigma (GitHub)", u: "https://github.com/SigmaHQ/pySigma" }, { r: "Atomic Red Team (GitHub)", u: "https://github.com/redcanaryco/atomic-red-team" }, { r: "GitHub Actions documentation", u: "https://docs.github.com/en/actions" }], sub: "4 · Autonomous defense engineering", dep: "Done when: your detections live in a repository, a pipeline runs them against test logs on every change, and you can explain how you would roll back a noisy rule." },
      { t: "Automated response (SOAR) — playbooks that enrich an alert, isolate a workload, disable an account and open a ticket, with human approval gates", r: "Shuffle (open-source SOAR)", u: "https://shuffler.io/", d: 2, free: "free", more: [{ r: "Shuffle (GitHub)", u: "https://github.com/Shuffle/Shuffle" }], sub: "4 · Autonomous defense engineering", dep: "Done when: you have built one playbook that enriches an alert, contains a lab host and requires approval before any destructive step." },
      { t: "eBPF and memory-safe systems programming for security agents — kernel telemetry, packet inspection, Rust", r: "ebpf.io", u: "https://ebpf.io/", d: 3, free: "free", more: [{ r: "Aya: eBPF in Rust", u: "https://aya-rs.dev/" }, { r: "Falco runtime security", u: "https://falco.org/" }, { r: "The Rust Programming Language", u: "https://doc.rust-lang.org/book/" }], sub: "4 · Autonomous defense engineering", dep: "Done when: you have run an eBPF program that logs process execution and can explain why memory-safe languages remove a class of bugs from security agents." },
      { t: "ICS and SCADA security — Modbus, DNP3, CAN bus, segmenting IT and OT, safety vs security", r: "MITRE ATT&CK for ICS", u: "https://attack.mitre.org/matrices/ics/", d: 3, free: "free", more: [{ r: "CISA free ICS training", u: "https://www.cisa.gov/ics-training-available-through-cisa" }, { r: "OpenPLC project", u: "https://openplcproject.com/" }], sub: "5 · OT, ICS and IoT resilience", dep: "Done when: you can explain how Modbus works and why it has no authentication, draw an IT/OT boundary with a DMZ, and run a simulated PLC in a lab." },
      { t: "Firmware reverse engineering and embedded security — extracting firmware, hardware root of trust, secure boot, edge and 5G/6G devices", r: "OWASP Firmware Security Testing Methodology", u: "https://scriptingxss.gitbook.io/firmware-security-testing-methodology/", d: 3, free: "free", more: [{ r: "Ghidra", u: "https://ghidra-sre.org/" }, { r: "OWASP Internet of Things project", u: "https://owasp.org/www-project-internet-of-things/" }, { r: "binwalk (GitHub)", u: "https://github.com/ReFirmLabs/binwalk" }], sub: "5 · OT, ICS and IoT resilience", dep: "Done when: you have extracted and inspected a firmware image from a practice device, and can explain what secure boot and a hardware root of trust protect." },
      { t: "Software supply-chain integrity — SBOMs, SLSA build attestation, signed artifacts, dependency verification", r: "SLSA framework", u: "https://slsa.dev/", d: 3, free: "free", more: [{ r: "CISA SBOM resources", u: "https://www.cisa.gov/sbom" }, { r: "CycloneDX", u: "https://cyclonedx.org/" }, { r: "Sigstore", u: "https://www.sigstore.dev/" }], sub: "6 · Provenance, supply chain and deepfake defense", dep: "Done when: your project publishes an SBOM, signs its release artifact, and a pipeline fails on a dependency with a known vulnerability." },
      { t: "Deepfake defense and content provenance — signed media metadata, hardware-backed attestation, out-of-band verification of executive requests", r: "C2PA (Coalition for Content Provenance and Authenticity)", u: "https://c2pa.org/", d: 2, free: "free", sub: "6 · Provenance, supply chain and deepfake defense", dep: "Done when: you can explain how signed provenance metadata works, and have written a one-page out-of-band verification procedure that would stop a voice-cloned payment request." },
      { t: "Automotive and embedded network security — CAN bus, ECUs, OBD-II, the vehicle attack surface", r: "Car Hacking Village", u: "https://www.carhackingvillage.com/", d: 3, free: "free", more: [{ r: "SavvyCAN", u: "https://www.savvycan.com/" }, { r: "can-utils (GitHub)", u: "https://github.com/linux-can/can-utils" }], sub: "5 · OT, ICS and IoT resilience", dep: "Done when: you can explain why CAN frames carry no authentication, replay a recorded CAN log in a simulator, and list three defenses." },
    ],
  },
  {
    id: 20, code: "XG", title: "Frontier Security B: Geopolitical and Human-Machine", tagline: "Optional. A 2030–2035 forecast, not a promise. The pay and scarcity claims in the source text are unverified.",
    subs: ["7 · Space, satellite and 6G networks", "8 · Sovereign cloud and confidential computing", "9 · Cyber-resilience and chaos engineering", "10 · Bio-digital, medical and spatial security", "11 · Robotics and drone-swarm defense"],
    optional: true,
    books: [],
    topics: [
      { t: "Space and satellite security — attack frameworks for space systems, satellite command-and-control authentication, ground-station telemetry", r: "SPARTA (Aerospace Corporation space attack framework)", u: "https://sparta.aerospace.org/", d: 3, free: "free", more: [{ r: "Hack-A-Sat", u: "https://hackasat.com/" }, { r: "SatNOGS", u: "https://satnogs.org/" }], sub: "7 · Space, satellite and 6G networks", dep: "Done when: you can map one public satellite incident to SPARTA techniques and explain how an uplink is authenticated." },
      { t: "Software-defined radio and signal security — SDR basics, jamming vs spoofing, GNSS resilience", r: "PySDR (free textbook)", u: "https://pysdr.org/", d: 3, free: "free", more: [{ r: "GNU Radio", u: "https://www.gnuradio.org/" }], sub: "7 · Space, satellite and 6G networks", dep: "Done when: you can receive and decode a signal (or a recorded sample) and explain how jamming and spoofing differ and how a receiver can detect each." },
      { t: "Confidential computing and trusted execution environments — AMD SEV, Intel TDX and SGX, remote attestation", r: "Confidential Computing Consortium", u: "https://confidentialcomputing.io/", d: 3, free: "free", more: [{ r: "Azure confidential computing documentation", u: "https://learn.microsoft.com/en-us/azure/confidential-computing/" }], sub: "8 · Sovereign cloud and confidential computing", dep: "Done when: you can explain what a TEE protects, what remote attestation proves, and what a TEE does not protect against." },
      { t: "Sovereign cloud and key management — data localization, BYOK and external key management, cross-border data flows, the DPDP Act and the EU AI Act", r: "AWS KMS documentation", u: "https://docs.aws.amazon.com/kms/", d: 2, free: "free", more: [{ r: "EU AI Act explorer", u: "https://artificialintelligenceact.eu/" }, { r: "India Code (official statutes)", u: "https://www.indiacode.nic.in/" }], sub: "8 · Sovereign cloud and confidential computing", dep: "Done when: you can explain BYOK versus an external key store, and sketch how a bank would keep keys inside its own jurisdiction while using a public cloud." },
      { t: "Cyber-resilience and recovery — immutable air-gapped backups, clean-room recovery, minimum viable company, backup integrity verification", r: "NIST SP 800-184: Guide for Cybersecurity Event Recovery", u: "https://csrc.nist.gov/pubs/sp/800/184/final", d: 2, free: "free", more: [{ r: "CISA #StopRansomware", u: "https://www.cisa.gov/stopransomware" }], sub: "9 · Cyber-resilience and chaos engineering", dep: "Done when: you can write a recovery plan for a small organization that names its minimum viable systems, the order to rebuild them, and how backups are verified clean." },
      { t: "Chaos engineering and purple-team resilience drills — infrastructure-as-code rebuilds, controlled failure and attack simulation", r: "Principles of Chaos Engineering", u: "https://principlesofchaos.org/", d: 3, free: "free", more: [{ r: "Infection Monkey (GitHub)", u: "https://github.com/guardicore/monkey" }], sub: "9 · Cyber-resilience and chaos engineering", dep: "Done when: you have rebuilt a small lab environment from code after a simulated wipe and written down what was missing." },
      { t: "Medical device and wearable security — implants, insulin pumps, low-power wireless (BLE) auditing, regulatory expectations", r: "FDA: medical device cybersecurity", u: "https://www.fda.gov/medical-devices/digital-health-center-excellence/cybersecurity", d: 2, free: "free", more: [{ r: "Bluetooth SIG: Bluetooth security", u: "https://www.bluetooth.com/learn-about-bluetooth/key-attributes/bluetooth-security/" }], sub: "10 · Bio-digital, medical and spatial security", dep: "Done when: you can explain why a medical device is harder to patch than a laptop, and list three checks you would run on a BLE wearable in a lab." },
      { t: "Spatial computing and neural-data privacy — AR/VR headsets, brain-computer interface data, on-device differential privacy, side-channel basics", r: "XR Safety Initiative (XRSI)", u: "https://xrsi.org/", d: 2, free: "free", more: [{ r: "The Algorithmic Foundations of Differential Privacy (free book)", u: "https://www.cis.upenn.edu/~aaroth/Papers/privacybook.pdf" }], sub: "10 · Bio-digital, medical and spatial security", dep: "Done when: you can explain what differential privacy guarantees and list three privacy risks of a headset that tracks eyes, hands and surroundings." },
      { t: "Robotics security with ROS 2 — SROS2, DDS security, mesh-network authentication", r: "ROS 2 security documentation", u: "https://docs.ros.org/en/rolling/Concepts/Intermediate/About-Security.html", d: 3, free: "free", more: [{ r: "SROS2 (GitHub)", u: "https://github.com/ros2/sros2" }], sub: "11 · Robotics and drone-swarm defense", dep: "Done when: you have enabled authentication and encryption between two ROS 2 nodes in a lab and can say what an unauthenticated node could do." },
      { t: "Drone and robot swarm defense — sensor spoofing (LiDAR and vision), adversarial patches, Byzantine fault-tolerant consensus", r: "Adversarial Robustness Toolbox (GitHub)", u: "https://github.com/Trusted-AI/adversarial-robustness-toolbox", d: 3, free: "free", more: [{ r: "MITRE ATLAS", u: "https://atlas.mitre.org/" }, { r: "Practical Byzantine Fault Tolerance (paper)", u: "https://pmg.csail.mit.edu/papers/osdi99.pdf" }], sub: "11 · Robotics and drone-swarm defense", dep: "Done when: you can explain how an adversarial patch fools a vision model and why a swarm needs a Byzantine fault-tolerant protocol if some robots are compromised." },
    ],
  },
];

const DIFF = {
  1: { label: "Easy", color: "#4ade80" },
  2: { label: "Medium", color: "#e0b84a" },
  3: { label: "Hard", color: "#e0824a" },
};

const FREE_TAG = {
  free: { label: "100% Free", color: "#4ade80" },
  freemium: { label: "Free tier", color: "#e0b84a" },
};

function DifficultyMeter({ level }) {
  const info = DIFF[level] || DIFF[1];
  return (
    <span className="flex items-center gap-1" title={info.label}>
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className="block w-1.5 h-1.5 rounded-sm"
          style={{ backgroundColor: n <= level ? info.color : "#243024" }}
        />
      ))}
      <span className="text-xs ml-0.5" style={{ color: info.color }}>{info.label}</span>
    </span>
  );
}

function FreeTag({ status }) {
  const info = FREE_TAG[status] || FREE_TAG.free;
  return (
    <span
      className="text-xs px-1.5 py-0.5 rounded border shrink-0"
      style={{ color: info.color, borderColor: info.color + "40" }}
    >
      {info.label}
    </span>
  );
}

const CAREER_TIERS = [
  { min: 0, label: "Not Started", note: "Haven't touched a topic yet." },
  { min: 1, label: "Orienting", note: "Learning the terrain — no job-ready skill yet." },
  { min: 15, label: "Building Fundamentals", note: "Linux/network basics forming. Still not employable." },
  { min: 35, label: "Developing Practical Skills", note: "Hands-on labs sticking. Still building, not job-ready." },
  { min: 55, label: "Approaching Junior Level", note: "Real skill forming. Close to hireable." },
  { min: 75, label: "Job-Ready Junior", note: "SOC Tier 1 / Jr Pentester territory. Start applying." },
  { min: 95, label: "Roadmap Complete — Junior Level", note: "Ceiling of this roadmap. Junior only — job is the next level up." },
];

function currentTier(pct) {
  let tier = CAREER_TIERS[0];
  for (const t of CAREER_TIERS) if (pct >= t.min) tier = t;
  return tier;
}

function CareerLevelMeter({ pct, topicPct, gatePct, applyDone, applyTotal, gatesPassed, gateTotal }) {
  const tier = currentTier(pct);
  const tierIndex = CAREER_TIERS.indexOf(tier);
  return (
    <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[#4ade80] text-xs tracking-widest">CAREER LEVEL</span>
        <span className="text-[#e0b84a] text-xs font-semibold">{tier.label}</span>
      </div>
      <div className="flex gap-1 mb-2">
        {CAREER_TIERS.map((t, i) => (
          <div key={t.label} className="h-1.5 flex-1 rounded-sm" style={{ backgroundColor: i <= tierIndex ? "#4ade80" : "#1e2b22" }} />
        ))}
      </div>
      <p className="text-[#5a6b5a] text-xs leading-relaxed">{tier.note}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-[#8a9b8a]">
        <span>Apply-ready topics: <span className="text-[#e8f0e8]">{applyDone} of {applyTotal}</span></span>
        <span>Phase gates passed: <span className="text-[#e8f0e8]">{gatesPassed} of {gateTotal}</span></span>
      </div>
      <p className="text-xs text-[#5a6b5a] mt-2 leading-relaxed">
        Your level follows the lower of topics checked ({topicPct}%) and gates passed ({gatePct}%). Checking boxes alone cannot raise it. Each phase needs a public proof link.
      </p>
    </div>
  );
}

const IR_LADDER = [
  { label: "Stage 1", title: "Build the base", when: "Steps 1 to 4", ids: [1, 2, 3, 4], roles: "Student / self-taught", focus: "Linux, networking and security core (steps 1 to 4). Start the Job Machine track alongside the Networking step." },
  { label: "Stage 2", title: "Blue-team core and proof", when: "Steps 5 and 6, plus the Job Machine track", ids: [10, 9, 13], roles: "Apply-ready for SOC Analyst (Tier 1), Security Analyst and junior DFIR roles", focus: "SOC and IR core topics, scripting for analysts, public write-ups and interview prep. Start applying when this stage is done. Steps 7 to 12 (web, pentest, AD, CTFs, cert, capstone) continue alongside your first applications." },
  { label: "Stage 3", title: "SOC Analyst, Tier 1", when: "about 1–2 years on the job", roles: "SOC Analyst. IT support or sysadmin is the common alternative start", focus: "Triage speed, SIEM fluency, clean escalations. Start CySA+ or ECIH." },
  { label: "Stage 4", title: "SOC Tier 2 / Threat Hunter / DFIR Analyst", when: "about 1–2 years", roles: "Threat hunter, forensics specialist, malware analyst", focus: "Deeper forensics, hunting, malware triage. GCIH and GCFA are the credentials sources name most. SANS training is expensive, so check cost and employer funding." },
  { label: "FINAL GOAL", title: "Incident Responder", when: "sources say 2–5 years after entering cyber or IT", roles: "Incident Responder, DFIR Analyst, CSIRT member", focus: "Lead investigations, make containment decisions, communicate with stakeholders." },
  { label: "Beyond", title: "Senior IR / IR Lead", when: "5+ years", roles: "IR team lead, malware analyst, detection engineer, SOC or IR manager", focus: "Own the response program, mentor, specialize." },
];

function arComplete(checked, gates, ids) {
  return ids.every((id) =>
    liveTopics(phaseById(id)).filter((x) => x.topic.ar).every((x) => checked[`${id}-${x.idx}`]) && gateOk(gates, id)
  );
}

function IRLadder({ checked, gates }) {
  const current = !arComplete(checked, gates, [1, 2, 3, 4]) ? 0 : !arComplete(checked, gates, [10, 9, 13]) ? 1 : 2;
  return (
    <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[#4ade80] text-xs tracking-widest">PATH TO INCIDENT RESPONDER</span>
      </div>
      <div className="space-y-3">
        {IR_LADDER.map((st, i) => {
          const isCurrent = i === current;
          const isFinal = st.label === "FINAL GOAL";
          return (
            <div key={st.label} className={`pl-3 border-l-2 ${isCurrent ? "border-[#4ade80]" : isFinal ? "border-[#e0b84a]" : "border-[#1e2b22]"}`}>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs tracking-widest ${isFinal ? "text-[#e0b84a]" : "text-[#5a6b5a]"}`}>{st.label}</span>
                <span className="text-sm text-[#e8f0e8] font-semibold">{st.title}</span>
                {isCurrent && <span className="text-xs text-[#4ade80] border border-[#2a4a32] rounded px-1.5 py-0.5">YOU ARE HERE</span>}
              </div>
              <div className="text-xs text-[#e0b84a] mt-0.5">{st.when}</div>
              <div className="text-xs text-[#8a9b8a] mt-1">{st.roles}</div>
              <div className="text-xs text-[#5a6b5a] mt-0.5">{st.focus}</div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-[#5a6b5a] mt-3 leading-relaxed">
        A stage counts as done only when its apply-ready topics are checked and its phases have a proof link. Career-guide sources agree incident response is rarely an entry-level job. The later timelines are ranges from those sources, not promises.
      </p>
    </div>
  );
}

const TARGETS = [
  {
    name: "Palo Alto Networks", kind: "Security vendor", where: "Bengaluru (company page); other India cities also list roles",
    route: "LEAP early-talent program. The company's India page says new campus graduates joined its Bangalore office through LEAP, and its site carries an India intern-to-full-time story. Its Unit 42 Academy covers DFIR, GRC and offensive security.",
    prepare: "NGFW concepts and PCCET (P03, P04), Python and CTF experience (P09, P11), the IR core topics (P10).",
    caveat: "I found no specific India fresher security-analyst opening. The visible routes are campus hiring and internships, so ask your placement cell whether they visit your college.",
  },
  {
    name: "Cisco", kind: "Networking and security vendor", where: "Bengaluru is the main India hub in what I found",
    route: "Campus placements, plus off-campus roles on Cisco's careers site (one guide says to filter for 'Early in Career'). A 12-month Graduate Apprentice Program in Bengaluru, via the government's NATS portal, started in September 2026, and its roles included Site Reliability Engineer trainee.",
    prepare: "A 2025 Cisco 'Information Security Engineer New Grad' posting (Bangalore, now expired) asked for: B.E. in CS or Information Science, CGPA 8.0+, strong communication, security basics (directory services, authentication, security intelligence, forensics), networking (IP address management, routing, switching, DNS, load balancing, firewalls) and CI/CD plus configuration management. P03, P04, P08, P10 and the new P09 topic cover these.",
    caveat: "That posting came from an aggregator and was for the 2025 cycle. CGPA matters there, so protect your grades. It names CS and Information Science, and I don't know whether Information Technology qualifies.",
  },
  {
    name: "BlackRock", kind: "Asset manager with an in-house security team", where: "Mumbai, Gurgaon, Bengaluru",
    route: "BlackRock's careers site has cyber security and information security team filters, but I couldn't confirm entry-level security openings in India. The India listings I found were mostly operations, data and software engineering (Python, Java), and the fresher posting I found was a software developer role.",
    prepare: "Strong Python and general coding, cloud basics, risk and GRC fundamentals. A realistic path is a first SOC or IR job elsewhere, then a move in later.",
    caveat: "The lowest-confidence target of the three. It's a finance firm, not a security vendor, so security hiring is smaller and less visible.",
  },
];

function TargetCompanies() {
  return (
    <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
      <div className="text-[#4ade80] text-xs tracking-widest mb-1">TARGET EMPLOYERS</div>
      <p className="text-xs text-[#5a6b5a] mb-3 leading-relaxed">
        Targets, not promises. Based on company pages and job listings I checked in October 2026. Re-check current postings before you rely on any of it.
      </p>
      <div className="space-y-4">
        {TARGETS.map((t) => (
          <div key={t.name} className="pl-3 border-l-2 border-[#2a4a32]">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-[#e8f0e8] font-semibold">{t.name}</span>
              <span className="text-xs text-[#e0b84a]">{t.kind}</span>
            </div>
            <div className="text-xs text-[#5a6b5a] mt-0.5">{t.where}</div>
            <div className="text-xs text-[#8a9b8a] mt-1.5"><span className="text-[#4ade80]">Route: </span>{t.route}</div>
            <div className="text-xs text-[#8a9b8a] mt-1"><span className="text-[#4ade80]">Prepare: </span>{t.prepare}</div>
            <div className="text-xs text-[#5a6b5a] mt-1"><span className="text-[#e0b84a]">Caveat: </span>{t.caveat}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const FUTURE = [
  { trend: "Networks and cybersecurity: second-fastest-growing skill category through 2030", evidence: "World Economic Forum, Future of Jobs Report 2025. AI and big data rank first. It also expects 39% of key skills to change by 2030, and says analytical thinking, resilience and curiosity stay important.", maps: "The whole roadmap, plus the communication work in the IR core topics (P10)." },
  { trend: "AI is both the fastest-growing risk and a core defensive tool", evidence: "WEF Global Cybersecurity Outlook 2026: 87% of respondents named AI-related vulnerabilities the fastest-growing cyber risk of 2025.", maps: "P04 AI security and AI agent topics; P10 AI-assisted SOC tooling and AI-enabled threats." },
  { trend: "Post-quantum migration is the one fixed-date item in the 2030–2032 window", evidence: "NIST finalized FIPS 203, 204 and 205 in August 2024. Its draft IR 8547 proposes deprecating RSA and ECC after 2030 and disallowing them after 2035.", maps: "P04 post-quantum cryptography topic." },
  { trend: "AI agents and machine identities become a main attack surface", evidence: "OWASP Top 10 for Agentic Applications 2026 (December 2025) centers goal hijacking, tool misuse and identity and privilege abuse.", maps: "P04 AI agent security topic; P12 cloud security (IAM)." },
];

function FutureSkills() {
  return (
    <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
      <div className="text-[#4ade80] text-xs tracking-widest mb-1">WHERE THE FIELD IS HEADING (2030–2032)</div>
      <p className="text-xs text-[#5a6b5a] mb-3 leading-relaxed">
        Forecasts, not facts. No source can predict 2030–2032 precisely, and some of these (like IR 8547) are still drafts. The fundamentals in P01–P09 are the part least likely to age.
      </p>
      <div className="space-y-3">
        {FUTURE.map((f) => (
          <div key={f.trend} className="pl-3 border-l-2 border-[#2a4a32]">
            <div className="text-sm text-[#e8f0e8] font-semibold">{f.trend}</div>
            <div className="text-xs text-[#8a9b8a] mt-1">{f.evidence}</div>
            <div className="text-xs text-[#5a6b5a] mt-1"><span className="text-[#4ade80]">In your roadmap: </span>{f.maps}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const PROOF_ITEMS = [
  { id: "writeups", label: "Public incident write-ups", target: 3, hint: "Each with a timeline, the evidence, an ATT&CK mapping and what you'd do differently." },
  { id: "tool", label: "Finished tool with README and measured results", target: 1, hint: "For example your NIDS, once it has a README, test results and its false-positive rate." },
  { id: "contrib", label: "Accepted external contribution", target: 1, hint: "A merged pull request to Sigma, YARA, OWASP docs or a similar open project." },
  { id: "bounty", label: "Bug bounty report submitted", target: 1, hint: "Duplicates and not-applicable reports still count. The submission is the milestone." },
  { id: "months", label: "Months with public GitHub commits", target: 6, hint: "Count a month only if you made real commits in it. Spread beats a last-week dump." },
  { id: "ctfs", label: "CTFs completed", target: 8, hint: "Any platform. Finishing and writing up a few matters more than the raw count." },
];

function ProofTracker({ proof, onChange }) {
  const doneItems = PROOF_ITEMS.filter((p) => (proof[p.id] || 0) >= p.target).length;
  return (
    <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[#4ade80] text-xs tracking-widest">PROOF OF WORK</span>
        <span className="text-[#e0b84a] text-xs">{doneItems}/{PROOF_ITEMS.length} targets met</span>
      </div>
      <p className="text-xs text-[#5a6b5a] mb-3 leading-relaxed">
        These targets are my judgment, not a published standard. Counts are manual, so only add one when you can link to it. A stranger should be able to verify every number here.
      </p>
      <div className="space-y-3">
        {PROOF_ITEMS.map((p) => {
          const n = proof[p.id] || 0;
          const pct = Math.min(100, Math.round((n / p.target) * 100));
          const met = n >= p.target;
          return (
            <div key={p.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className={`text-sm ${met ? "text-[#4ade80]" : "text-[#d8e4d8]"}`}>{p.label}</div>
                  <div className="text-xs text-[#5a6b5a] mt-0.5">{p.hint}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onChange(p.id, -1)}
                    className="w-6 h-6 rounded border border-[#1e2b22] text-[#8a9b8a] hover:border-[#2a4a32] hover:text-[#e8f0e8] text-sm leading-none"
                    aria-label={`Decrease ${p.label}`}
                  >−</button>
                  <span className="text-xs text-[#e8f0e8] w-10 text-center">{n}/{p.target}</span>
                  <button
                    onClick={() => onChange(p.id, 1)}
                    className="w-6 h-6 rounded border border-[#2a4a32] text-[#4ade80] hover:bg-[#111a13] text-sm leading-none"
                    aria-label={`Increase ${p.label}`}
                  >+</button>
                </div>
              </div>
              <div className="h-1 bg-[#151d17] rounded-full overflow-hidden mt-1.5">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: met ? "#4ade80" : "#e0b84a" }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const SYLLABUS_ROWS = [
  { course: "Computer Networks and lab", src: "Mumbai Sem V (CSC503, CSL502); JNTUH II-II", phases: "P03, P07", use: "The Mumbai lab list is a ready practice plan: Linux network commands, Packet Tracer routing, Nmap discovery, Wireshark layer-by-layer analysis, iptables forwarding, VPN with RIP/OSPF, socket programming. Turn one lab, such as a TCP handshake capture, into a public write-up. IPv6 and enterprise design are in the syllabi, so P03 now has topics for them." },
  { course: "Operating Systems", src: "JNTUH II-II", phases: "P02, P10", use: "Processes, scheduling, virtual memory, file systems and system calls sit under privilege escalation and memory forensics. P02 has a new OS-internals topic built on a free textbook." },
  { course: "Software Engineering and secure coding", src: "Mumbai Sem V (CSC502, CSL501), Sem VI Application Security (title only); JNTUH II-II", phases: "P09", use: "SDLC, testing, version control and risk plans connect to the new secure SDLC topic and the CI/CD topic." },
  { course: "Databases", src: "Mumbai Sem V elective Advanced DBMS; JNTUH III-I, PE-IV Web and Database Security", phases: "P06, P12", use: "SQL injection is a database problem, so P06 has a new database-hardening topic. DBMS also belongs in your placement revision." },
  { course: "Web programming", src: "Mumbai Sem V elective Internet Programming", phases: "P05, P06", use: "HTML, JavaScript, servlets, cookies, sessions, AJAX, PHP and MySQL are the stack where web vulnerabilities live. Taking this elective, if you can, makes P05 and P06 easier." },
  { course: "Cryptography, network security, authentication", src: "Mumbai Sem VI CSC601 (title only); JNTUH III-I, PE-V Authentication Techniques, PE-VI Quantum Cryptography", phases: "P03, P04", use: "These syllabi are not in the PDFs, so I can't map their content. The roadmap's crypto, TLS, authentication and post-quantum topics cover the practical side." },
  { course: "Ethical hacking, VAPT, digital forensics", src: "Mumbai Sem VI CSC603 (title only); JNTUH PE-II, III-II, IV-I", phases: "P07, P10, P11", use: "Direct matches for P07 and the IR core topics in P10." },
  { course: "Incident response (SOC) and network management", src: "JNTUH PE-V Security Incident and Response Management (SOC), IV-I Network Management Systems", phases: "P10", use: "A syllabus elective named after your goal shows IR is a taught specialty. P10 has a new monitoring topic covering SNMP and operations." },
  { course: "Cloud, virtualization, DevOps", src: "Mumbai Sem VI Virtualization and Cloud Security; JNTUH PE-III DevOps, PE-VI Cloud Security", phases: "P01, P09, P12", use: "Virtualization basics (P01), CI/CD (P09) and cloud security (P12, now including hypervisor security) cover these." },
  { course: "Data mining, ML, analytics", src: "Mumbai Sem V (CSC504, CSL503); JNTUH Data Science, ML, Deep Learning, Fraud Detection electives", phases: "P10", use: "Classification, clustering and association rules are the methods behind anomaly detection. P10 has a new security-analytics topic, and it fits an AI-in-the-loop SOC project." },
  { course: "Law, privacy, audit", src: "JNTUH PE-II Cyber Laws, PE-VI Data Privacy, PE-IV Audit Assurance; Mumbai Ethics II (IPR)", phases: "P04, P07, P12", use: "P07 has a new topic on the IT Act and DPDP Act. Audit and assurance connect to the standards topic and the GRC specialization." },
  { course: "IoT, mobile, blockchain", src: "JNTUH PE-II IoT Security, PE-III Mobile Application Security and Blockchain; Mumbai Sem VI Blockchain", phases: "P06, P07", use: "IoT and mobile now have topics. Blockchain is optional and low priority for an IR goal." },
  { course: "Theory and math", src: "Mumbai Theoretical CS; JNTUH Discrete Math, Statistics, Data Structures, Formal Languages", phases: "P09, P12", use: "Automata and regular expressions sit under log parsing and detection rules. Discrete math and statistics support cryptography and anomaly detection. Data structures belong in placement revision." },
  { course: "Skills and projects", src: "JNTUH IT Workshop, Python Lab, skill courses; Mumbai Mini Project 2A, Professional Communication II", phases: "P01, P09, P12", use: "IT Workshop covers PC hardware, dual-boot Linux and cyber hygiene (the P01 gut-check). The Python lab covers only basics (loops, strings, files, exceptions), so P09 goes well beyond it. Use Mini Project 2A for the finished-tool proof item, and the resume, proposal and technical-paper assignments for P12 and your incident write-ups." },
];

function SyllabusMap() {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
      <button onClick={() => setOpen((o) => !o)} className="w-full flex items-center justify-between text-left">
        <span className="text-[#4ade80] text-xs tracking-widest">UNIVERSITY SYLLABUS MAP</span>
        <span className="text-xs text-[#5a6b5a]">{open ? "hide" : "show"}</span>
      </button>
      <p className="text-xs text-[#5a6b5a] mt-1 leading-relaxed">
        How two uploaded syllabi (University of Mumbai TE Cyber Security, JNTUH R22 CSE Cyber Security) line up with this roadmap, so your coursework and your roadmap work reinforce each other.
      </p>
      {open && (
        <div className="mt-3 space-y-3">
          {SYLLABUS_ROWS.map((r) => (
            <div key={r.course} className="pl-3 border-l-2 border-[#2a4a32]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-[#e8f0e8] font-semibold">{r.course}</span>
                <span className="text-xs text-[#e0b84a]">{r.phases}</span>
              </div>
              <div className="text-xs text-[#5a6b5a] mt-0.5">{r.src}</div>
              <div className="text-xs text-[#8a9b8a] mt-1">{r.use}</div>
            </div>
          ))}
          <p className="text-xs text-[#5a6b5a] leading-relaxed">
            Limits: detailed syllabi were included only for Mumbai Semester V and JNTUH Years I and II. Later-year cybersecurity courses appear as titles only, so their content isn't mapped. I don't know which syllabus, if either, is your own. The Mumbai preface also cites an industry view that only 16% of graduates are directly employable, a claim it gives no source for.
          </p>
        </div>
      )}
    </div>
  );
}

const SEQ = [1, 2, 3, 4, 10, 9, 5, 6, 7, 8, 11, 12];
const DISPLAY_ORDER = [1, 2, 3, 4, 13, 10, 9, 5, 6, 7, 8, 11, 12];
const OPTIONAL_ORDER = [14, 15, 16, 17, 18, 19, 20];
const phaseById = (id) => PHASES.find((p) => p.id === id);
const stepLabel = (phase) => (phase.optional ? `OPTIONAL · ${phase.code}` : phase.id === 13 ? `TRACK · ${phase.code}` : `STEP ${SEQ.indexOf(phase.id) + 1} · ${phase.code}`);
const liveTopics = (phase) => phase.topics.map((topic, idx) => ({ topic, idx })).filter((x) => !x.topic.hide);
const gateOk = (gates, id) => /^https?:\/\/\S+$/.test(String((gates || {})[id] || "").trim());

const GATE_TEXT = {
  1: "a public repo with your system-info script and a short README.",
  2: "a repo with 3 scripts (a cron job, a user audit and a log summary), each with a README.",
  3: "a public write-up of a Wireshark capture: the TCP handshake, a DNS lookup and an ARP exchange, with screenshots.",
  4: "a public notes page with one real incident mapped to the CIA triad and to ATT&CK techniques.",
  5: "a write-up showing one request intercepted and modified with Burp in a lab.",
  6: "three public write-ups of vulnerabilities you exploited in a lab, each with the fix.",
  7: "a write-up of one practice machine: scan, enumeration and privilege escalation, plus what a defender would see.",
  8: "a write-up of one Active Directory attack path in a lab, with the detections that would catch it.",
  9: "a repo with your log parser, a README and sample output.",
  10: "a public incident-response case study: timeline, evidence, ATT&CK mapping, containment and lessons learned.",
  11: "your CTF write-ups plus a redacted screenshot of one submitted bug bounty report.",
  12: "your capstone repo and a link to your resume PDF.",
  13: "a redacted funnel summary plus the written feedback from 3 practitioners.",
};

function orderedTopics(phase) {
  const all = phase.topics.map((topic, idx) => ({ topic, idx })).filter((x) => !x.topic.hide);
  if (!phase.subs) return all.map((x) => ({ ...x, subName: null }));
  const out = [];
  phase.subs.forEach((name) => {
    all.filter((x) => x.topic.sub === name).forEach((x, k) => out.push({ ...x, subName: k === 0 ? name : null }));
  });
  all.filter((x) => !phase.subs.includes(x.topic.sub)).forEach((x) => out.push({ ...x, subName: null }));
  return out;
}

function subProgress(phase, name, checked) {
  let done = 0, total = 0;
  phase.topics.forEach((t, i) => {
    if (t.sub === name && !t.hide) { total++; if (checked[`${phase.id}-${i}`]) done++; }
  });
  return `${done}/${total}`;
}

function GroupToggle({ title, hint, open, onToggle, children }) {
  return (
    <div className="mb-6">
      <button onClick={onToggle} className="w-full flex items-center justify-between px-3 py-2 rounded border border-[#1e2b22] bg-[#0d1310] hover:border-[#2a4a32] text-left">
        <span className="text-xs text-[#4ade80] tracking-widest">{title}</span>
        <span className="text-xs text-[#5a6b5a]">{hint} · {open ? "hide" : "show"}</span>
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

const FUNNEL_ITEMS = [
  { id: "applications", label: "Applications sent", target: 60, hint: "Targeted ones only, each logged." },
  { id: "replies", label: "Replies received", target: null, hint: "Any human reply counts." },
  { id: "interviews", label: "Interviews", target: null, hint: "Screens and technical rounds." },
  { id: "offers", label: "Offers", target: null, hint: "" },
  { id: "outreach", label: "Outreach messages sent", target: 60, hint: "To practitioners and recruiters." },
  { id: "conversations", label: "Practitioner conversations", target: 10, hint: "Real replies and calls." },
  { id: "mocks", label: "Mock interviews", target: 6, hint: "With a peer or community member." },
  { id: "dsa", label: "DSA problems solved", target: 100, hint: "Easy and medium count." },
  { id: "intern", label: "Internship applications", target: 15, hint: "Security, cloud or IT." },
];

function JobFunnel({ funnel, onChange, cgpa, setCgpa }) {
  const n = (id) => funnel[id] || 0;
  const rate = (a, b) => (n(b) > 0 ? `${Math.round((n(a) / n(b)) * 100)}%` : "–");
  return (
    <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
      <div className="text-[#4ade80] text-xs tracking-widest mb-1">JOB FUNNEL AND GATE TRACK</div>
      <p className="text-xs text-[#5a6b5a] mb-3 leading-relaxed">
        Targets here are my suggestions, not published norms. The rates below show which stage of your search is failing, so you fix the right thing.
      </p>
      <div className="grid grid-cols-3 gap-2 mb-3 text-center">
        <div className="p-2 rounded border border-[#1e2b22]"><div className="text-xs text-[#5a6b5a]">Reply rate</div><div className="text-sm text-[#e8f0e8]">{rate("replies", "applications")}</div></div>
        <div className="p-2 rounded border border-[#1e2b22]"><div className="text-xs text-[#5a6b5a]">Interview rate</div><div className="text-sm text-[#e8f0e8]">{rate("interviews", "applications")}</div></div>
        <div className="p-2 rounded border border-[#1e2b22]"><div className="text-xs text-[#5a6b5a]">Offer rate</div><div className="text-sm text-[#e8f0e8]">{rate("offers", "interviews")}</div></div>
      </div>
      <div className="space-y-2">
        {FUNNEL_ITEMS.map((f) => (
          <div key={f.id} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm text-[#d8e4d8]">{f.label}</div>
              {f.hint && <div className="text-xs text-[#5a6b5a]">{f.hint}</div>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => onChange(f.id, -1)} className="w-6 h-6 rounded border border-[#1e2b22] text-[#8a9b8a] hover:border-[#2a4a32] text-sm leading-none" aria-label={`Decrease ${f.label}`}>−</button>
              <span className="text-xs text-[#e8f0e8] w-12 text-center">{f.target ? `${n(f.id)}/${f.target}` : n(f.id)}</span>
              <button onClick={() => onChange(f.id, 1)} className="w-6 h-6 rounded border border-[#2a4a32] text-[#4ade80] hover:bg-[#111a13] text-sm leading-none" aria-label={`Increase ${f.label}`}>+</button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-3 border-t border-[#1e2b22]">
        <label className="flex items-center gap-2 text-xs text-[#8a9b8a]">
          Current CGPA
          <input value={cgpa} onChange={(e) => setCgpa(e.target.value)} placeholder="e.g. 8.2"
            className="w-20 bg-[#0a120c] border border-[#1e2b22] rounded px-2 py-1 text-[#d8e4d8] focus:outline-none focus:border-[#2a4a32]" />
        </label>
        <p className="text-xs text-[#5a6b5a] mt-1 leading-relaxed">
          One Cisco new-grad security posting from 2025 asked for 8.0 or higher. That is a single example, so check each target's own criteria, and plan exam weeks ahead.
        </p>
      </div>
    </div>
  );
}

function MaintenanceCard() {
  const items = [
    "CompTIA Security+ exam code: SY0-701 launched in November 2023, and one exam-prep site says CompTIA typically retires versions after about three years. Check comptia.org before you buy study material.",
    "NIST IR 8547 (the 2030 and 2035 post-quantum dates) was still marked as a draft when I checked.",
    "The Palo Alto Networks LEAP and Cisco new-grad details come from 2025 postings and company pages. Re-read the live careers pages.",
    "TryHackMe, Hack The Box and LetsDefend free tiers and prices change. Hack The Box changed its prices in October 2026.",
    "NotebookLM source limits can change without notice.",
    "Resource links: I could only verify the GitHub links from my side, including the ones in the newest topics (Linux, Shell/Bash, networking, API security and the optional tracks). Run check_links.py (included with this roadmap) to find dead links.",
    "Practitioner review: nobody in the field has reviewed this roadmap. The Job Machine topic on the practitioner feedback loop exists to fix that.",
    "The two Frontier Security tracks come from an unsourced 2030–2035 forecast. Its pay and scarcity claims are unverified, and its machine-identity ratio is lower than the 82 to 1 that CyberArk's 2025 survey reported (a vendor survey). Treat the tracks as directions to watch and recheck them each quarter.",
  ];
  return (
    <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
      <div className="text-[#4ade80] text-xs tracking-widest mb-1">UPKEEP</div>
      <p className="text-xs text-[#5a6b5a] mb-3 leading-relaxed">Last reviewed November 2026. Recheck by February 2027, then every three months.</p>
      <ul className="space-y-1.5">
        {items.map((t) => (
          <li key={t} className="text-xs text-[#8a9b8a] leading-relaxed pl-3 border-l-2 border-[#2a4a32]">{t}</li>
        ))}
      </ul>
    </div>
  );
}

const SKILLS_MAP = [
  { skill: "Scripting and automation", tag: "Main path", where: "P09: Python for security, the log parser, PowerShell, and automating defender and recon tasks (new). P02: Bash scripting, text processing and regular expressions." },
  { skill: "Operating systems and CLI fluency", tag: "Main path", where: "P01 and P02: Linux basics, the shell, permissions, processes, disks and servers, OS internals. Windows internals and administration (new) covers processes, services, the registry and permissions." },
  { skill: "Network security and controls", tag: "Main path", where: "P03: TCP/IP, routing and WANs, switching, firewall types, VPNs, wireless and secure protocols. P10: wireless security and network attack techniques." },
  { skill: "Cloud security", tag: "Main path, in step 12", where: "P12: cloud primer, storage services and models, cloud security in practice, and cloud IAM and storage security (new). It sits late in the order, so say the word if you want it moved earlier." },
  { skill: "Intrusion detection and monitoring", tag: "Main path", where: "P10: SIEM and SOAR basics, log analysis and hunting, defense tooling (IDS, IPS, EDR), hands-on intrusion detection with Suricata or Zeek (new), network monitoring, detection rules." },
  { skill: "Incident response and digital forensics", tag: "Main path", where: "P10: the IR lifecycle, SOC Tier-1 workflow, Windows, memory and network forensics, evidence handling, containment, tabletop exercises, malware analysis, runbooks." },
  { skill: "Threat and vulnerability knowledge", tag: "Main path", where: "P04: frameworks and vulnerability management. P05 and P06: the OWASP Top 10 and web and API attacks. P07: vulnerability scanning hands-on (new). P10: ATT&CK in depth and threat intelligence." },
  { skill: "DevSecOps", tag: "Main path", where: "P09: CI/CD basics, secure SDLC and secure coding, and a DevSecOps pipeline (new). P06: API CI/CD security. P02: Docker basics." },
  { skill: "Security frameworks and compliance", tag: "Main path", where: "P04: standards (NIST, ISO 27001, CIS), governance roles, and GDPR and privacy law (new). P07: Indian cyber law (the IT Act and the DPDP Act)." },
  { skill: "Post-quantum cryptography and crypto-agility", tag: "Main path and optional track", where: "P04: post-quantum basics. Optional Frontier A: cryptographic agility and hybrid key exchange with ML-KEM and ML-DSA." },
  { skill: "AI agent and LLM security", tag: "Main path and optional track", where: "P04: AI security basics and AI agent security. P10: AI-enabled threats and AI-assisted SOC tooling. Optional Frontier A: AI red teaming and agent guardrails." },
  { skill: "Memory-safe systems programming (Rust)", tag: "Optional track", where: "The Rust for Security Tooling track (9 topics), plus eBPF and memory-safe systems programming in Frontier A." },
  { skill: "Satellite and space cybersecurity", tag: "Optional track", where: "Frontier B: space and satellite security, and software-defined radio and signal security." },
  { skill: "Cyber-physical systems security", tag: "Main path and optional track", where: "P07: IoT security basics. Optional Frontier A: ICS and SCADA, firmware reverse engineering, automotive (new). Optional Frontier B: ROS 2 robotics, drone swarms, medical devices." },
];

function SkillsMap() {
  return (
    <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
      <div className="text-xs tracking-widest text-[#4ade80] mb-1">SKILLS MAP</div>
      <p className="text-xs text-[#5a6b5a] mb-3 leading-relaxed">
        The 14 skills employers keep asking for, and where each one lives in this roadmap. Topics marked new were added to close a gap. Optional tracks are not counted in your career level.
      </p>
      <div className="space-y-3">
        {SKILLS_MAP.map((r, i) => (
          <div key={r.skill} className="pl-3 border-l-2 border-[#2a4a32]">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-[#e8f0e8] font-semibold">{i + 1}. {r.skill}</span>
              <span className="text-xs text-[#e0b84a]">{r.tag}</span>
            </div>
            <div className="text-xs text-[#8a9b8a] mt-1 leading-relaxed">{r.where}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function faviconUrl(url) {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=32`;
  } catch (e) {
    return null;
  }
}

const todayStr = () => new Date().toISOString().slice(0, 10);
const dayMs = 86400000;

export default function CyberRoadmap() {
  const [checked, setChecked] = useState({});
  const [notes, setNotes] = useState({});
  const [logEntries, setLogEntries] = useState([]);
  const [activityDates, setActivityDates] = useState({});
  const [proof, setProof] = useState({});
  const [gates, setGates] = useState({});
  const [funnel, setFunnel] = useState({});
  const [cgpa, setCgpa] = useState("");
  const [openGroups, setOpenGroups] = useState({ more: false });
  const [focus, setFocus] = useState(false);
  const [msg, setMsg] = useState("");
  const fileRef = useRef(null);
  const [expanded, setExpanded] = useState({ 1: true });
  const [openNote, setOpenNote] = useState(null);
  const [logDraft, setLogDraft] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [bookCovers, setBookCovers] = useState({});
  const phaseRefs = useRef({});

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("cyber-roadmap-state");
        if (res && res.value) {
          const s = JSON.parse(res.value);
          setChecked(s.checked || {});
          setNotes(s.notes || {});
          setLogEntries(s.logEntries || []);
          setActivityDates(s.activityDates || {});
          setProof(s.proof || {});
          setGates(s.gates || {});
          setFunnel(s.funnel || {});
          setCgpa(s.cgpa || "");
        }
      } catch (e) {
        // no saved state yet, fresh start
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    (async () => {
      try {
        await window.storage.set(
          "cyber-roadmap-state",
          JSON.stringify({ checked, notes, logEntries, activityDates, proof, gates, funnel, cgpa })
        );
      } catch (e) {
        console.error("save failed", e);
      }
    })();
  }, [checked, notes, logEntries, activityDates, proof, gates, funnel, cgpa, loaded]);

  useEffect(() => {
    const books = PHASES.flatMap((p) => p.books || []);
    const seen = new Set();
    books.forEach((book) => {
      if (seen.has(book.title)) return;
      seen.add(book.title);
      (async () => {
        try {
          const q = encodeURIComponent(`${book.title} ${book.author}`);
          const res = await fetch(`https://openlibrary.org/search.json?q=${q}&limit=1`);
          const data = await res.json();
          const doc = data.docs && data.docs[0];
          if (doc && doc.cover_i) {
            setBookCovers((prev) => ({
              ...prev,
              [book.title]: `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`,
            }));
          }
        } catch (e) {
          // cover unavailable, icon fallback used in render
        }
      })();
    });
  }, []);

  const markActivityToday = () => {
    const d = todayStr();
    setActivityDates((prev) => (prev[d] ? prev : { ...prev, [d]: true }));
  };

  const toggleItem = (phaseId, idx) => {
    const key = `${phaseId}-${idx}`;
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
    markActivityToday();
  };

  const toggleExpand = (phaseId) => {
    setExpanded((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  const changeProof = (id, delta) => {
    setProof((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
    if (delta > 0) markActivityToday();
  };

  const changeFunnel = (id, delta) => {
    setFunnel((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
    if (delta > 0) markActivityToday();
  };

  const setGate = (id, value) => setGates((prev) => ({ ...prev, [id]: value }));

  const minimumDay = () => {
    markActivityToday();
    setLogEntries((prev) => [{ id: Date.now(), date: todayStr(), text: "Light day, kept the streak" }, ...prev]);
  };

  const exportBackup = () => {
    const data = { version: 3, checked, notes, logEntries, activityDates, proof, gates, funnel, cgpa };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cyber-roadmap-backup-${todayStr()}.json`;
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
        setLogEntries(d.logEntries || []);
        setActivityDates(d.activityDates || {});
        setProof(d.proof || {});
        setGates(d.gates || {});
        setFunnel(d.funnel || {});
        setCgpa(d.cgpa || "");
        setMsg("Backup restored.");
      } catch (err) {
        setMsg("That file is not a valid backup.");
      }
    };
    reader.readAsText(f);
    e.target.value = "";
  };

  const updateNote = (key, text) => {
    setNotes((prev) => ({ ...prev, [key]: text }));
  };

  const addLogEntry = () => {
    const text = logDraft.trim();
    if (!text) return;
    setLogEntries((prev) => [{ id: Date.now(), date: todayStr(), text }, ...prev]);
    setLogDraft("");
    markActivityToday();
  };

  const deleteLogEntry = (id) => {
    setLogEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const phaseProgress = (phase) => {
    const live = liveTopics(phase);
    const total = live.length;
    const done = live.filter((x) => checked[`${phase.id}-${x.idx}`]).length;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  };

  const overall = (() => {
    let done = 0, total = 0;
    DISPLAY_ORDER.map(phaseById).forEach((p) => {
      liveTopics(p).forEach(({ idx }) => {
        total++;
        if (checked[`${p.id}-${idx}`]) done++;
      });
    });
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  })();

  const gatesPassed = DISPLAY_ORDER.filter((id) => gateOk(gates, id)).length;
  const gatePct = Math.round((gatesPassed / DISPLAY_ORDER.length) * 100);
  const effPct = Math.min(overall.pct, gatePct);
  const applyStats = (() => {
    let total = 0, done = 0;
    DISPLAY_ORDER.map(phaseById).forEach((p) => liveTopics(p).forEach(({ topic, idx }) => {
      if (topic.ar) { total++; if (checked[`${p.id}-${idx}`]) done++; }
    }));
    return { total, done };
  })();

  const streak = (() => {
    const dates = Object.keys(activityDates);
    if (dates.length === 0) return 0;
    let count = 0;
    let cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    if (!activityDates[todayStr()]) cursor = new Date(cursor.getTime() - dayMs);
    while (true) {
      const ds = cursor.toISOString().slice(0, 10);
      if (activityDates[ds]) {
        count++;
        cursor = new Date(cursor.getTime() - dayMs);
      } else break;
    }
    return count;
  })();

  const nextTask = (() => {
    for (const id of SEQ) {
      const phase = phaseById(id);
      for (const { topic, idx } of orderedTopics(phase)) {
        if (!checked[`${phase.id}-${idx}`]) {
          return { phase, idx, topic };
        }
      }
    }
    return null;
  })();

  const nextJob = (() => {
    const phase = phaseById(13);
    for (const { topic, idx } of orderedTopics(phase)) {
      if (!checked[`${phase.id}-${idx}`]) return { phase, idx, topic };
    }
    return null;
  })();

  const jumpToNextTask = () => {
    if (!nextTask) return;
    setExpanded((prev) => ({ ...prev, [nextTask.phase.id]: true }));
    setTimeout(() => {
      phaseRefs.current[nextTask.phase.id]?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };

  const exportProgress = () => {
    const lines = [];
    lines.push("CYBERSECURITY ROADMAP — PROGRESS EXPORT");
    lines.push(`Generated: ${new Date().toLocaleString()}`);
    lines.push(`Overall: ${overall.done}/${overall.total} topics (${overall.pct}%)`);
    lines.push(`Current streak: ${streak} day${streak === 1 ? "" : "s"}`);
    lines.push("");
    lines.push("=== PHASE BREAKDOWN ===");
    DISPLAY_ORDER.map(phaseById).forEach((phase) => {
      const prog = phaseProgress(phase);
      lines.push("");
      lines.push(`${stepLabel(phase)} — ${phase.title} (${prog.done}/${prog.total}) ${gateOk(gates, phase.id) ? "[gate passed: " + gates[phase.id] + "]" : "[gate not passed]"}`);
      liveTopics(phase).forEach(({ topic, idx: i }) => {
        const key = `${phase.id}-${i}`;
        const mark = checked[key] ? "[x]" : "[ ]";
        lines.push(`  ${mark} (${DIFF[topic.d]?.label || "Easy"}) ${topic.t}`);
        if (notes[key]) lines.push(`      note: ${notes[key]}`);
      });
    });
    lines.push("");
    lines.push("=== PROOF OF WORK ===");
    PROOF_ITEMS.forEach((p) => lines.push(`  ${p.label}: ${proof[p.id] || 0}/${p.target}`));
    lines.push("");
    lines.push("=== OPTIONAL TRACKS (not counted in your career level) ===");
    OPTIONAL_ORDER.map(phaseById).forEach((phase) => {
      const prog = phaseProgress(phase);
      lines.push(`  ${phase.title}: ${prog.done}/${prog.total}`);
    });
    lines.push("");
    lines.push("=== JOB FUNNEL ===");
    FUNNEL_ITEMS.forEach((f) => lines.push(`  ${f.label}: ${funnel[f.id] || 0}`));
    lines.push(`  CGPA: ${cgpa || "not entered"}`);
    lines.push("");
    lines.push("=== DAILY LOG ===");
    if (logEntries.length === 0) {
      lines.push("(no entries yet)");
    } else {
      [...logEntries].reverse().forEach((e) => {
        lines.push(`${e.date} — ${e.text}`);
      });
    }
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cyber-roadmap-progress-${todayStr()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0a0e0c] text-[#d8e4d8] font-mono">
      <div className="max-w-3xl mx-auto px-5 py-10">

        <div className="mb-6 border-b border-[#1e2b22] pb-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-[#4ade80] text-xs tracking-widest">
              <Terminal size={14} />
              <span>OPERATION_LOG // LONG GAME</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={exportProgress}
                className="flex items-center gap-1.5 text-xs text-[#5a6b5a] hover:text-[#4ade80] border border-[#1e2b22] hover:border-[#2a4a32] rounded px-2.5 py-1.5 transition-colors"
              >
                <Download size={12} />
                <span className="hidden sm:inline">Export text</span>
              </button>
              <button
                onClick={exportBackup}
                className="text-xs text-[#5a6b5a] hover:text-[#4ade80] border border-[#1e2b22] hover:border-[#2a4a32] rounded px-2.5 py-1.5 transition-colors"
              >
                Backup
              </button>
              <button
                onClick={() => fileRef.current && fileRef.current.click()}
                className="text-xs text-[#5a6b5a] hover:text-[#4ade80] border border-[#1e2b22] hover:border-[#2a4a32] rounded px-2.5 py-1.5 transition-colors"
              >
                Restore
              </button>
              <input ref={fileRef} type="file" accept="application/json" onChange={importBackup} className="hidden" />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#e8f0e8] tracking-tight">
            Cybersecurity Roadmap
          </h1>
          <p className="text-[#8a9b8a] text-sm mt-2 leading-relaxed">
            12 steps plus a job track and seven optional tracks. Beginner to intermediate, no shortcuts. Take the time each topic needs. There is no deadline.
          </p>
          <p className="text-[#4ade80] text-xs mt-2 leading-relaxed">
            Final goal: Incident Responder at employers like Palo Alto Networks, Cisco and BlackRock. The ladder and target cards below show the stages. No roadmap can guarantee an offer.
          </p>
          <p className="text-[#e0b84a] text-xs mt-2 leading-relaxed">
            Tuned for roles like Palo Alto Networks' LEAP program — improves your odds, doesn't guarantee an outcome. No roadmap can.
          </p>
          <p className="text-[#5a6b5a] text-xs mt-2 leading-relaxed">
            Reference tool, not a checklist item: <a href="https://learn-anything.xyz/security/information-security/cybersecurity" target="_blank" rel="noopener noreferrer" className="text-[#4ade80] hover:underline">learn-anything.xyz</a> — a free mind-map of related concepts and resources. Good for exploring a topic sideways once you know it exists, not for "completing."
          </p>
          <div className="flex items-center gap-3 mt-2 text-xs text-[#5a6b5a]">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-sm bg-[#4ade80]" /> 100% Free = no catch, ever</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-sm bg-[#e0b84a]" /> Free tier = covers this link, platform has paid tiers elsewhere</span>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between text-xs text-[#8a9b8a] mb-1.5">
                <span>OVERALL PROGRESS</span>
                <span className="text-[#4ade80]">{overall.done}/{overall.total} · {overall.pct}%</span>
              </div>
              <div className="h-1.5 bg-[#151d17] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#4ade80] transition-all duration-500 rounded-full"
                  style={{ width: `${overall.pct}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 text-xs px-2.5 py-1.5 rounded border border-[#1e2b22] bg-[#0d1310]">
              <Flame size={13} className={streak > 0 ? "text-[#e0824a]" : "text-[#3a4a3a]"} />
              <span className={streak > 0 ? "text-[#e0b84a]" : "text-[#5a6b5a]"}>
                {streak} day{streak === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        </div>

        {nextTask ? (
          <button
            onClick={jumpToNextTask}
            className="w-full text-left mb-6 p-4 rounded-lg border border-[#2a4a32] bg-gradient-to-r from-[#0d1a10] to-[#0d1310] hover:from-[#0f2013] transition-colors"
          >
            <div className="flex items-center gap-2 text-[#4ade80] text-xs tracking-widest mb-1.5">
              <Target size={13} />
              <span>TODAY'S TASK</span>
              <span className="text-[#5a6b5a]">· {stepLabel(nextTask.phase)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="text-[#e8f0e8] text-sm">{nextTask.topic.t}</div>
              <DifficultyMeter level={nextTask.topic.d} />
            </div>
            {nextTask.topic.dep && (
              <div className="flex items-start gap-1.5 mt-2 text-xs text-[#5a6b5a]">
                <Gauge size={11} className="shrink-0 mt-0.5" />
                <span>{nextTask.topic.dep}</span>
              </div>
            )}
          </button>
        ) : (
          <div className="mb-6 p-4 rounded-lg border border-[#2a4a32] bg-[#0d1a10] text-sm text-[#4ade80]">
            All steps complete. Go build something real with it.
          </div>
        )}

        <div className="mb-6 -mt-3 flex flex-wrap items-center gap-2">
          <button onClick={minimumDay} className="text-xs px-2.5 py-1.5 rounded border border-[#1e2b22] text-[#8a9b8a] hover:border-[#2a4a32] hover:text-[#e8f0e8]">
            Light day (exam week): keeps your streak
          </button>
          {nextJob && (
            <span className="text-xs text-[#5a6b5a]">Job track next: <span className="text-[#d8e4d8]">{nextJob.topic.t.slice(0, 70)}</span></span>
          )}
        </div>

        <CareerLevelMeter pct={effPct} topicPct={overall.pct} gatePct={gatePct} applyDone={applyStats.done} applyTotal={applyStats.total} gatesPassed={gatesPassed} gateTotal={DISPLAY_ORDER.length} />

        <div className="mb-6 p-4 rounded-lg border border-[#1e2b22] bg-[#0d1310]">
          <div className="flex items-center gap-2 text-[#4ade80] text-xs tracking-widest mb-3">
            <StickyNote size={13} />
            <span>DAILY LOG</span>
          </div>
          <div className="flex gap-2">
            <input
              value={logDraft}
              onChange={(e) => setLogDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") addLogEntry(); }}
              placeholder="What did you do today?"
              className="flex-1 bg-[#0a120c] border border-[#1e2b22] rounded px-3 py-2 text-sm text-[#d8e4d8] placeholder-[#3a4a3a] focus:outline-none focus:border-[#2a4a32]"
            />
            <button
              onClick={addLogEntry}
              className="px-3 py-2 text-xs rounded border border-[#2a4a32] text-[#4ade80] hover:bg-[#111a13] transition-colors shrink-0"
            >
              Log it
            </button>
          </div>
          {logEntries.length > 0 && (
            <div className="mt-3 space-y-1.5 max-h-40 overflow-y-auto">
              {logEntries.slice(0, 8).map((e) => (
                <div key={e.id} className="flex items-start gap-2 text-xs group">
                  <span className="text-[#5a6b5a] shrink-0">{e.date}</span>
                  <span className="text-[#d8e4d8] flex-1">{e.text}</span>
                  <button
                    onClick={() => deleteLogEntry(e.id)}
                    className="text-[#3a4a3a] hover:text-[#e0824a] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <GroupToggle title="MORE" hint="trackers, job funnel, ladder, employers, trends, syllabus, upkeep" open={openGroups.more} onToggle={() => setOpenGroups((g) => ({ ...g, more: !g.more }))}>
          <SkillsMap />
          <ProofTracker proof={proof} onChange={changeProof} />
          <JobFunnel funnel={funnel} onChange={changeFunnel} cgpa={cgpa} setCgpa={setCgpa} />
          <IRLadder checked={checked} gates={gates} />
          <TargetCompanies />
          <FutureSkills />
          <SyllabusMap />
          <MaintenanceCard />
        </GroupToggle>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <button
            onClick={() => setFocus((f) => !f)}
            className={`text-xs px-2.5 py-1.5 rounded border hover:border-[#2a4a32] ${focus ? "border-[#2a4a32] text-[#4ade80]" : "border-[#1e2b22] text-[#8a9b8a]"}`}
          >
            {focus ? "Focus mode: on (current phase only)" : "Focus mode: off"}
          </button>
          <button onClick={() => setExpanded({})} className="text-xs px-2.5 py-1.5 rounded border border-[#1e2b22] text-[#8a9b8a] hover:border-[#2a4a32]">
            Collapse all
          </button>
          {msg && <span className="text-xs text-[#e0b84a]">{msg}</span>}
        </div>

        <div className="space-y-3">
          {[...DISPLAY_ORDER, ...OPTIONAL_ORDER].map(phaseById).filter((ph) => !focus || (!ph.optional && (!nextTask || ph.id === nextTask.phase.id))).map((phase) => {
            const prog = phaseProgress(phase);
            const isOpen = !!expanded[phase.id];
            const isComplete = prog.pct === 100 && (phase.optional || gateOk(gates, phase.id));
            return (
              <Fragment key={phase.id}>
              {phase.id === OPTIONAL_ORDER[0] && (
                <div className="pt-6 pb-1">
                  <div className="text-xs tracking-widest text-[#4ade80]">OPTIONAL TRACKS</div>
                  <p className="text-xs text-[#5a6b5a] mt-1 leading-relaxed">
                    These seven tracks come from the roadmap.sh guides and the 2030–2035 forecast you uploaded. The two Frontier tracks are directions to watch, not promises. None of these are counted in your career level, gates or Today's Task, because most are not on the SOC or IR path. Take them whenever you want.
                  </p>
                </div>
              )}
              <div
                ref={(el) => (phaseRefs.current[phase.id] = el)}
                className={`border rounded-lg overflow-hidden transition-colors ${
                  isComplete ? "border-[#2a4a32] bg-[#0d1710]" : "border-[#1e2b22] bg-[#0d1310]"
                }`}
              >
                <button
                  onClick={() => toggleExpand(phase.id)}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-[#111a13] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isOpen ? (
                      <ChevronDown size={15} className="text-[#4ade80] shrink-0" />
                    ) : (
                      <ChevronRight size={15} className="text-[#5a6b5a] shrink-0" />
                    )}
                    <span className="text-[#4ade80] text-xs shrink-0">{stepLabel(phase)}</span>
                    <div className="min-w-0">
                      <div className="text-[#e8f0e8] text-sm font-semibold truncate">{phase.title}</div>
                      <div className="text-[#5a6b5a] text-xs truncate hidden sm:block">{phase.tagline}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className={`text-xs ${isComplete ? "text-[#4ade80]" : "text-[#5a6b5a]"}`}>
                      {prog.done}/{prog.total}
                    </span>
                    {gateOk(gates, phase.id) && <span className="text-xs text-[#e0b84a]">gate</span>}
                    {isComplete && <CheckCircle2 size={14} className="text-[#4ade80]" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 border-t border-[#1e2b22]">
                    <p className="text-[#5a6b5a] text-xs mb-3 sm:hidden">{phase.tagline}</p>

                    {phase.video && (
                      <a
                        href={phase.video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-start gap-3 mb-3 mt-2 p-2.5 rounded bg-[#0a120c] border border-[#1e2b22]/70 hover:border-[#2a4a32] transition-colors"
                      >
                        <Youtube size={16} className="text-[#e0824a] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-xs text-[#d8e4d8] font-semibold">{phase.video.title}</div>
                          <div className="text-xs text-[#4ade80] mt-0.5 flex items-center gap-1">
                            <ExternalLink size={9} /> Watch — verified real video, not guessed
                          </div>
                        </div>
                      </a>
                    )}
                    {phase.videoNote && (
                      <div className="flex items-start gap-3 mb-3 mt-2 p-2.5 rounded bg-[#0a120c] border border-[#1e2b22]/70">
                        <Youtube size={16} className="text-[#5a6b5a] shrink-0 mt-0.5" />
                        <div className="text-xs text-[#5a6b5a]">{phase.videoNote}</div>
                      </div>
                    )}

                    {phase.books && phase.books.length > 0 && (
                      <div className="mb-3 mt-2">
                        <div className="text-xs text-[#5a6b5a] tracking-widest mb-1.5 pl-0.5">OPTIONAL DEEP-DIVE BOOKS — 📚 = free in your library, rest are paid, all optional</div>
                        <div className="space-y-2">
                          {phase.books.map((book) => (
                            <div key={book.title} className="flex items-start gap-3 p-2.5 rounded bg-[#0a120c] border border-[#1e2b22]/70">
                              {bookCovers[book.title] ? (
                                <img
                                  src={bookCovers[book.title]}
                                  alt={book.title}
                                  className="w-9 h-13 object-cover rounded shrink-0 border border-[#1e2b22]"
                                  onError={(e) => { e.target.style.display = "none"; }}
                                />
                              ) : (
                                <BookOpen size={14} className="text-[#e0b84a] shrink-0 mt-0.5" />
                              )}
                              <div className="min-w-0">
                                <div className="text-xs text-[#d8e4d8]">
                                  <span className="font-semibold">{book.title}</span>
                                  <span className="text-[#5a6b5a]"> — {book.author}</span>
                                </div>
                                <div className="text-xs text-[#5a6b5a] mt-0.5">{book.note}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="text-xs text-[#5a6b5a] tracking-widest mb-2 pl-0.5">REQUIRED — FREE PATH (a yellow tag means the main link has a free tier; use the "100% free alternatives" row under it)</div>
                    <div className="space-y-2">
                      {orderedTopics(phase).map(({ topic, idx, subName }) => {
                        const key = `${phase.id}-${idx}`;
                        const isChecked = !!checked[key];
                        const isNextTask = nextTask && nextTask.phase.id === phase.id && nextTask.idx === idx;
                        const noteIsOpen = openNote === key;
                        return (
                          <Fragment key={idx}>
                          {subName && (
                            <div className="flex items-center justify-between pt-3 pb-1 mt-2 border-t border-[#1e2b22]">
                              <span className="text-xs text-[#4ade80] tracking-wide">{subName}</span>
                              <span className="text-xs text-[#5a6b5a]">{subProgress(phase, subName, checked)}</span>
                            </div>
                          )}
                          <div
                            className={`rounded transition-colors ${isNextTask ? "bg-[#0f2013] ring-1 ring-[#2a4a32]" : ""}`}
                          >
                            <div
                              onClick={() => toggleItem(phase.id, idx)}
                              className="flex items-start gap-3 py-2 px-2 rounded cursor-pointer hover:bg-[#111a13] transition-colors group"
                            >
                              {isChecked ? (
                                <CheckCircle2 size={16} className="text-[#4ade80] shrink-0 mt-0.5" />
                              ) : (
                                <Circle size={16} className="text-[#3a4a3a] shrink-0 mt-0.5 group-hover:text-[#5a6b5a]" />
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <div className={`text-sm ${isChecked ? "text-[#5a6b5a] line-through" : "text-[#d8e4d8]"}`}>
                                    {topic.t}
                                  </div>
                                  <div className="shrink-0 mt-0.5">
                                    <DifficultyMeter level={topic.d} />
                                  </div>
                                </div>

                                {topic.dep && (
                                  <div className="flex items-start gap-1.5 mt-1 text-xs text-[#5a6b5a] italic">
                                    <Gauge size={11} className="shrink-0 mt-0.5" />
                                    <span>{topic.dep}</span>
                                  </div>
                                )}

                                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                                  <a
                                    href={topic.u}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex items-center gap-1.5 text-xs text-[#4ade80] hover:text-[#7ef0a5] hover:underline underline-offset-2 w-fit"
                                  >
                                    {faviconUrl(topic.u) && (
                                      <img
                                        src={faviconUrl(topic.u)}
                                        alt=""
                                        className="w-3 h-3 rounded-sm shrink-0"
                                        onError={(e) => { e.target.style.display = "none"; }}
                                      />
                                    )}
                                    <ExternalLink size={10} />
                                    <span>{topic.r}</span>
                                  </a>
                                  {topic.free && <FreeTag status={topic.free} />}
                                  {topic.ar && <span className="text-xs px-1.5 py-0.5 rounded border border-[#2a4a32] text-[#8a9b8a]">Apply-ready</span>}
                                  <button
                                    onClick={(e) => { e.stopPropagation(); setOpenNote(noteIsOpen ? null : key); }}
                                    className={`flex items-center gap-1 text-xs w-fit ${
                                      notes[key] ? "text-[#e0b84a]" : "text-[#5a6b5a] hover:text-[#5a6b5a]"
                                    }`}
                                  >
                                    <StickyNote size={10} />
                                    <span>{notes[key] ? "note" : "add note"}</span>
                                  </button>
                                </div>
                                {topic.more && topic.more.length > 0 && (
                                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <span className="text-xs text-[#5a6b5a]">
                                      {topic.free === "freemium" ? "100% free alternatives:" : "More free resources:"}
                                    </span>
                                    {topic.more.map((m) => (
                                      <a
                                        key={m.u}
                                        href={m.u}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="flex items-center gap-1 text-xs text-[#4ade80] hover:text-[#7ef0a5] hover:underline underline-offset-2"
                                      >
                                        <ExternalLink size={9} />
                                        <span>{m.r}</span>
                                      </a>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                            {noteIsOpen && (
                              <div className="px-2 pb-2 pl-8" onClick={(e) => e.stopPropagation()}>
                                <textarea
                                  autoFocus
                                  value={notes[key] || ""}
                                  onChange={(e) => updateNote(key, e.target.value)}
                                  placeholder="What confused you? What clicked? Jot it here."
                                  rows={2}
                                  className="w-full text-xs bg-[#0a120c] border border-[#1e2b22] rounded px-2.5 py-2 text-[#d8e4d8] placeholder-[#3a4a3a] focus:outline-none focus:border-[#2a4a32] resize-none"
                                />
                              </div>
                            )}
                          </div>
                          </Fragment>
                        );
                      })}
                    </div>

                    {!phase.optional && (
                    <div className="mt-4 pt-3 border-t border-[#1e2b22]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs tracking-widest text-[#e0b84a]">GATE · PROOF LINK</span>
                        <span className={`text-xs ${gateOk(gates, phase.id) ? "text-[#4ade80]" : "text-[#5a6b5a]"}`}>{gateOk(gates, phase.id) ? "passed" : "not passed"}</span>
                      </div>
                      <p className="text-xs text-[#5a6b5a] mb-2 leading-relaxed">
                        Paste a public link to {GATE_TEXT[phase.id]} This phase only counts as complete with the link.
                      </p>
                      <input
                        value={gates[phase.id] || ""}
                        onChange={(e) => setGate(phase.id, e.target.value)}
                        placeholder="https://github.com/you/your-proof"
                        className="w-full text-xs bg-[#0a120c] border border-[#1e2b22] rounded px-2.5 py-2 text-[#d8e4d8] placeholder-[#3a4a3a] focus:outline-none focus:border-[#2a4a32]"
                      />
                    </div>
                    )}
                  </div>
                )}
              </div>
              </Fragment>
            );
          })}
        </div>

        <div className="mt-10 pt-6 border-t border-[#1e2b22] text-xs text-[#5a6b5a] text-center">
          Progress saves automatically. Miss a day, don't miss a week.
        </div>
      </div>
    </div>
  );
}
