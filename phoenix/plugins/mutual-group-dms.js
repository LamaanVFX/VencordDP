// @description Lists mutual group DMs using the local cache, from the native Mutual Groups action.
// @version 1.0.0
// @author VencordDP
// @platform desktop
// @permissions gateway
// SPDX-License-Identifier: GPL-3.0-or-later
(function mutualGroups(P) {
  "use strict";
  let generation = 0, enabled = true;
  const removers = [];
  function exactId(value) {
    if (typeof value === "number" && !Number.isSafeInteger(value)) return null;
    if (typeof value !== "string" && typeof value !== "number") return null;
    const id = String(value).replace(/^0+(?=\d)/, "");
    return /^\d{1,20}$/.test(id) && id !== "0" ? id : null;
  }
  function decode(value) {
    if (typeof value !== "string") return null;
    // Preserve 64-bit snowflakes emitted as JSON integers, without modifying
    // digits inside strings or converting floating-point values.
    try {
      return JSON.parse(value.replace(/("(?:\\.|[^"\\])*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
        (whole, quoted, numeric) => quoted || (/^\d{16,20}$/.test(numeric) ? '"' + numeric + '"' : numeric)));
    } catch (_) { return null; }
  }
  function entries(rows, target, self) {
    const result = new Map();
    for (const row of rows) {
      const c = decode(row.json);
      if (!c || Number(c.type) !== 3) continue;
      const key = typeof row.k === "string" ? row.k.split(":") : [];
      if (key.length !== 2 || !/^0+$/.test(key[0])) continue;
      const id = exactId(key[1]);
      if (!id || (c.id != null && exactId(c.id) !== id)) continue;
      const raw = [...(Array.isArray(c.recipients) ? c.recipients : []),
                   ...(Array.isArray(c.recipient_ids) ? c.recipient_ids : [])];
      const people = new Map();
      for (const person of raw) {
        const member = person && typeof person === "object" ? person : {id: person};
        const uid = exactId(member.id ?? member.user_id);
        if (!uid) continue;
        const label = member.global_name || member.username || member.name;
        if (!people.has(uid) || label) people.set(uid, typeof label === "string" ? label : "");
      }
      if (!people.has(target)) continue;
      const names = [...people.entries()].filter(([uid]) => uid !== self).map(([,name]) => name).filter(Boolean);
      const title = typeof c.name === "string" && c.name.trim() ? c.name.trim() : names.join(", ") || "Unnamed group DM";
      const count = people.size + (people.has(self) ? 0 : 1);
      result.set(id, {id, title, count});
    }
    return [...result.values()].sort((a,b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
  }
  async function render(ctx) {
    const start = generation;
    const target = exactId(ctx.userId), expected = exactId(ctx.currentUserId);
    if (!target) return [{type:"text",text:"No user selected."}];
    try {
      const identity = await P.stores.sql("SELECT CAST(v AS TEXT) AS json FROM meta WHERE k = ?", "me");
      const self = exactId(decode(identity[0]?.json)?.id);
      if (!self || (expected && self !== expected)) return [{type:"text",text:"Account cache unavailable."}];
      if (target === self) return [{type:"text",text:"Choose another user."}];
      const rows = await P.stores.sql("SELECT k, CAST(v AS TEXT) AS json FROM channels WHERE k LIKE ? OR k LIKE ? LIMIT 10000", "00000000000000000000:%", "0:%");
      const check = await P.stores.sql("SELECT CAST(v AS TEXT) AS json FROM meta WHERE k = ?", "me");
      if (!enabled || start !== generation || exactId(decode(check[0]?.json)?.id) !== self)
        return [{type:"text",text:"Account changed. Reopen Mutual Groups."}];
      const list = entries(rows,target,self);
      if (!list.length) return [{type:"text",text:"No mutual group DMs found in the local cache."}];
      return [{type:"text",text:`${list.length} mutual group DM${list.length===1?"":"s"} in your local cache.`},
        ...list.map(g => ({type:"entry",title:g.title,subtitle:`${g.count} members`,text:"",
          actions:[{label:"Copy channel link",onPress:()=>{
            if (!enabled || generation !== start) return;
            P.ui.copy("https://discord.com/channels/@me/"+g.id);
            P.ui.toast("Channel link copied");
          }}]}))];
    } catch (_) { return [{type:"text",text:"Could not read the local Discord cache. No network request was made."}]; }
  }
  if (!P.stores || typeof P.ui.addProfileTab !== "function") {
    P.log.warn("Mutual Groups requires the desktop cache and profile UI APIs.");
    return;
  }
  removers.push(P.ui.addProfileTab({title:"Mutual Groups",priority:0,render}));
  P.onAccountSwitch(()=>{generation++; for (const r of removers) if (typeof r.update === "function") r.update();});
  P.onUnload(()=>{enabled=false;generation++;for(const r of removers)r();});
})(phoenix);
