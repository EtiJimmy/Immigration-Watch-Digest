// n8n Code node: "Build Email"
// Mode: Run Once for All Items
// Turns all relevant items into ONE HTML email, grouped by cluster,
// with priority programmes (EB-5, EB-2, EB-2 NIW, E-2) shown first.
// Output: one item with `subject` and `html` for the Gmail node.

// Keep only real items (drops the empty placeholder that passes through on quiet days)
const items = $input.all().map(i => i.json).filter(i => i.link);

const today = new Date().toLocaleDateString('en-GB', {
  timeZone: 'Europe/London', weekday: 'short', day: 'numeric', month: 'short'
});

// New items were found, but the AI marked none of them as relevant
if (!items.length) {
  return [{ json: {
    subject: `Immigration watch ${today}: new items, none relevant`,
    html: `<h2>Immigration watch · ${today}</h2>
<p>New items were found on your sources, but none affected your priority programmes.</p>`
  }}];
}

const order = ['North America', 'Europe'];
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const flagged = items.filter(i => i.update_flag !== 'No').length;
const priorityCount = items.filter(i => i.priority === true).length;

let html = `<h2>Immigration watch · ${today}</h2>
<p>${items.length} new item(s) · ${priorityCount} priority (EB-5, EB-2, EB-2 NIW, E-2) · ${flagged} may affect articles.<br>
<i>AI summaries are for triage only. Check the original source before editing any article.</i></p>`;

for (const c of order) {
  const group = items
    .filter(i => i.cluster === c)
    .sort((a, b) => (b.priority === true) - (a.priority === true)); // priority items first
  if (!group.length) continue;
  html += `<h3>${c} (${group.length})</h3>`;
  for (const i of group) {
    const star = i.priority === true ? '⭐ Priority · ' : '';
    const badge = i.update_flag === 'Likely' ? '🔴 Update likely · '
                : i.update_flag === 'Possible' ? '🟠 Check · ' : '';
    html += `<p><b>${esc(i.title)}</b><br>
<small>${star}${badge}${esc(i.source_name)} · ${esc(i.country)} · ${esc((i.programmes || []).join(', '))}</small><br>
${esc(i.summary)}<br>
${i.update_flag !== 'No' ? `<i>Why: ${esc(i.update_reason)}</i><br>` : ''}
<a href="${esc(i.link)}">Open original source</a></p>`;
  }
}

// Safety net: anything with an unexpected cluster still gets shown
const other = items.filter(i => !order.includes(i.cluster));
if (other.length) {
  html += `<h3>Other (${other.length})</h3>`;
  for (const i of other) {
    html += `<p><b>${esc(i.title)}</b><br>${esc(i.summary)}<br><a href="${esc(i.link)}">Open original source</a></p>`;
  }
}

return [{ json: {
  subject: `Immigration watch ${today}: ${priorityCount} priority, ${items.length} new, ${flagged} flagged`,
  html
}}];
