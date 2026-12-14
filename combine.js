// n8n Code node: "Combine"
// Mode: Run Once for All Items
// The LLM node outputs only its own answer (inside `output`). This re-joins each
// answer with the original item (title, link, source) it came from.

// Node that holds the original items. Must match that node's name exactly.
const SOURCE_NODE = 'Anything new?';

return $input.all().map((item, i) => {
  const original = $(SOURCE_NODE).itemMatching(i).json;   // matching original item
  return { json: { ...original, ...item.json.output } };    // original fields + AI fields
});
