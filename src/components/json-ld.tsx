import { organizationSchema, websiteSchema, localBusinessSchema } from "@/lib/seo";

// Inline JSON-LD component. Use plain <script type="application/ld+json">
// (per GEO/AIO best practice — not next/script) for maximum LLM crawler compatibility.

export interface JsonLdProps {
  data: object | object[];
  id?: string;
}

export function JsonLd({ data, id }: JsonLdProps) {
  const json = Array.isArray(data) ? data : [data];
  return (
    <>
      {json.map((schema, i) => (
        <script
          key={id ? `${id}-${i}` : `jsonld-${i}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}

// Convenience: all top-level site schemas in one component for the root layout
export function SiteJsonLd() {
  return <JsonLd data={[organizationSchema(), websiteSchema()]} id="site" />;
}

export function LocalBusinessJsonLd() {
  return <JsonLd data={localBusinessSchema()} id="localbusiness" />;
}
