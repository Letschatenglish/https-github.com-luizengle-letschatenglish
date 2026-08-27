export function StructuredData() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": "https://letschatenglish.net/#organization",
        name: "Let’s Chat English",
        url: "https://letschatenglish.net/",
        description:
          "Online English learning, conversation practice, Business English, pronunciation, listening, vocabulary, interactive exercises, and ESL games.",
        knowsAbout: [
          "English language learning",
          "English conversation",
          "Business English",
          "American English pronunciation",
          "English listening",
          "English vocabulary",
          "English grammar",
          "ESL activities"
        ]
      },
      {
        "@type": "WebSite",
        "@id": "https://letschatenglish.net/#website",
        url: "https://letschatenglish.net/",
        name: "Let’s Chat English",
        publisher: {
          "@id": "https://letschatenglish.net/#organization"
        },
        inLanguage: ["en", "pt-BR"]
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}
