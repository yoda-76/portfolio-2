import Hero from "@/components/Hero";
import { About, Education, Experience, Flow, NotesPreview, Stats } from "@/components/Sections";
import { Contact, Faq, Skills, Verify } from "@/components/Interactive";
import { SITE_URL, faqs, profile } from "@/data/profile";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: profile.name,
      jobTitle: "Backend Engineer",
      url: SITE_URL,
      email: `mailto:${profile.email}`,
      address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
      worksFor: { "@type": "Organization", name: "Belong" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "IMS Engineering College" },
      sameAs: [profile.linkedin, profile.github],
      knowsAbout: ["Backend engineering", "Fintech", "Distributed systems", "Trading infrastructure", "Python", "TypeScript", "Go", "Kafka"],
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: profile.name },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <Stats />
      <About />
      <Experience />
      <Flow />
      <Skills />
      <NotesPreview />
      <Education />
      <Verify />
      <Faq />
      <Contact />
    </>
  );
}
