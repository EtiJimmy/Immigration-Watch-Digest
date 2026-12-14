// n8n Code node: "Feed list"
// Mode: Run Once for All Items
// Outputs one item per RSS feed URL. The RSS Read node after it uses {{ $json.url }}
// and runs once per item.

return [
  // Canada: IRCC Newsroom (Atom)
  'https://api.io.canada.ca/io-server/gc/news/en/v2?dept=departmentofcitizenshipandimmigration&sort=publishedDate&orderBy=desc&publishedDate%3E=2021-07-23&pick=50&format=atom&atomtitle=Immigration,%20Refugees%20and%20Citizenship%20Canada',
  // USA: USCIS All News
  'https://www.uscis.gov/news/rss-feed/59144',
  // USA: Federal Register documents from USCIS
  'https://www.federalregister.gov/api/v1/documents.rss?conditions[agencies][]=u-s-citizenship-and-immigration-services',
].map(url => ({ json: { url } }));
