// Server component — renders a JSON-LD structured-data script tag.
// JSON.stringify output is escaped to prevent </script> breakout.

export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
