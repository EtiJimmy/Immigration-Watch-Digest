// n8n Code node: "Normalise"
// Mode: Run Once for All Items
// Gives every feed item the same fields and works out source/country/cluster
// from the domain of the item's link.

const sources = [
  { match: 'uscis.gov',           name: 'USCIS',                    country: 'USA',    cluster: 'North America' },
  { match: 'federalregister.gov', name: 'Federal Register',         country: 'USA',    cluster: 'North America' },
  { match: 'canada.ca',           name: 'IRCC',                     country: 'Canada', cluster: 'North America' },
  { match: 'inclusion.gob.es',    name: 'Spain Migration Ministry', country: 'Spain',  cluster: 'Europe' },
  { match: 'boe.es',              name: 'BOE',                      country: 'Spain',  cluster: 'Europe' },
  { match: 'mimit.gov.it',        name: 'Investor Visa for Italy',  country: 'Italy',  cluster: 'Europe' },
  { match: 'interno.gov.it',      name: 'Italy Interior Ministry',  country: 'Italy',  cluster: 'Europe' },
];

return $input.all()
  .filter(({ json }) => json.link)               // skip error items from feeds that failed
  .map(({ json }) => {
    // Extract the hostname with a regex (new URL() is not available in every n8n sandbox)
    const m = String(json.link).match(/^https?:\/\/([^\/?#]+)/i);
    const host = m ? m[1].toLowerCase() : '';
    const s = sources.find(s => host.endsWith(s.match))
      || { name: host || 'Unknown', country: 'Unknown', cluster: 'Unknown' };
    const text = json.contentSnippet || json.summary || json.content || json.description || '';
    return { json: {
      source_name: s.name,
      country: s.country,
      cluster_hint: s.cluster,
      title: json.title,
      link: json.link,
      published: json.isoDate || json.pubDate || '',
      snippet: String(text).replace(/<[^>]+>/g, ' ').slice(0, 1500),
    }};
  });
