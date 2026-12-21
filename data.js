/*
  ─────────────────────────────────────────────────────────────
  root/dev/vrc — site content
  Edit this file to update the team page. No build step needed:
  save, commit, push, and GitHub Pages picks it up.
  ─────────────────────────────────────────────────────────────
*/

window.SITE = {
  // ── MEMBERS ────────────────────────────────────────────────
  // One object per member. Fields:
  //   handle  – shown big (required)
  //   name    – real name, optional
  //   role    – e.g. "captain", "pwn", "web", "crypto", "rev", "forensics", "osint", "misc"
  //   avatar  – path to an image, e.g. "assets/members/rei.png" (optional; initials are used otherwise)
  //   links   – optional { github: "...", ctftime: "...", site: "..." }
  //
  // Example:
  //   { handle: "rei", name: "Rei", role: "captain · web", avatar: "assets/members/rei.png",
  //     links: { github: "https://github.com/ReiReiGAMING" } },
  members: [
    { handle: "ianis", role: "captain" },
    { handle: "rei", role: "pwn", placeholder: false, avatar: "assets/rei.png", links: { github: "https://github.com/ReiReiGAMING" } },
    { handle: "rares", role: "crypto", avatar: "assets/rares.png", links: { github: "https://github.com/Raresmatei10" }},
    { handle: "joshua12", role: "misc" },
  ],

  // ── RESULTS ────────────────────────────────────────────────
  // CTFtime results sync automatically into ctftime.json (GitHub Action, every 6h);
  // you don't need to add those here. Use this only for events NOT on CTFtime.
  // Example:
  //   { event: "Some CTF 2027", date: "2027-02-14", place: "12", of: "430", points: "3120",
  //     link: "https://ctftime.org/event/0000" },
  results: [],

  // ── WRITEUPS ───────────────────────────────────────────────
  // Newest first. Leave the array empty to show the placeholder.
  // `link` can point to a page in this repo (e.g. "writeups/some-ctf/challenge.html"),
  // a GitHub file, a blog post, etc.
  // Example:
  //   { title: "Baby heap, grown up", event: "Some CTF 2027", category: "pwn",
  //     author: "rei", date: "2027-02-15", link: "writeups/some-ctf/baby-heap.html" },
  writeups: [],
};
