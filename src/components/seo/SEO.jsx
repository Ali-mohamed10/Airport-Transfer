import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

/**
 * SEO — renders all meta tags, OG tags, and JSON-LD structured data.
 *
 * Supports multiple schema types:
 *  • TransportationService (default on every page)
 *  • LocalBusiness  (home page)
 *  • FAQPage        (when `faqItems` prop is provided)
 *  • BreadcrumbList (when `breadcrumbs` prop is provided)
 *  • Product/Offer  (when `offerSchema` prop is provided)
 */
const SEO = ({
  title = 'Egypt Airport Transfers | Professional Pickup & Drop-off',
  description = 'Book reliable airport transfer in Egypt. Serving Cairo, Hurghada, Sharm El-Sheikh & all 27 governorates. 24/7 professional drivers, luxury fleet, fixed prices.',
  keywords = 'egypt airport transfer, cairo airport taxi, hurghada airport transfer, sharm el sheikh transfer, luxury travel egypt',
  image = 'https://egyptairporttransfers.com/logo.png',
  url,
  type = 'website',
  robots = 'index, follow',
  // Optional rich schemas
  faqItems,       // Array<{ question: string, answer: string }>
  breadcrumbs,    // Array<{ name: string, url: string }>
  offerSchema,    // { name, description, price, currency, image }
  showLocalBusiness = false,
  aggregateRating, // { ratingValue, reviewCount }
}) => {
  const location = useLocation();
  const baseUrl = 'https://egyptairporttransfers.com';
  
  // Clean up pathname to avoid trailing slashes (except root) which can cause duplicate URL issues
  const cleanPath = location.pathname.endsWith('/') && location.pathname.length > 1 
      ? location.pathname.slice(0, -1) 
      : location.pathname;
      
  const currentUrl = url || `${baseUrl}${cleanPath === '/' ? '' : cleanPath}`;

  // ── Core TransportationService schema ──
  const transportSchema = {
    "@context": "https://schema.org",
    "@type": "TransportationService",
    "name": "Egypt Airport Transfers",
    "url": "https://egyptairporttransfers.com",
    "logo": "https://egyptairporttransfers.com/logo.png",
    "description": description,
    "provider": {
      "@type": "Organization",
      "name": "Egypt Airport Transfers",
      "url": "https://egyptairporttransfers.com",
    },
    "areaServed": [
      { "@type": "Country", "name": "Egypt" },
      { "@type": "City", "name": "Cairo" },
      { "@type": "City", "name": "Hurghada" },
      { "@type": "City", "name": "Sharm El-Sheikh" },
      { "@type": "City", "name": "Alexandria" },
      { "@type": "City", "name": "Luxor" },
      { "@type": "City", "name": "Aswan" },
    ],
    "serviceType": "Airport Transfer & Private Car Service",
    "priceRange": "$$",
    "telephone": ["+44 7441441958", "+20 01007747722"],
    "email": "reservations@egyptairporttransfers.com",
    "availableLanguage": ["English", "Arabic"],
    "hoursAvailable": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday", "Tuesday", "Wednesday", "Thursday",
        "Friday", "Saturday", "Sunday",
      ],
      "opens": "00:00",
      "closes": "23:59",
    },
    ...(aggregateRating && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": aggregateRating.ratingValue,
        "reviewCount": aggregateRating.reviewCount,
        "bestRating": "5",
        "worstRating": "1",
      },
    }),
  };

  // ── LocalBusiness schema (home page only) ──
  const localBusinessSchema = showLocalBusiness ? {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Egypt Airport Transfers",
    "url": "https://egyptairporttransfers.com",
    "logo": "https://egyptairporttransfers.com/logo.png",
    "image": "https://egyptairporttransfers.com/logo.png",
    "description": "Professional airport transfer and private car service across Egypt. Luxury fleet, professional drivers, 24/7 availability.",
    "telephone": ["+44 7441441958", "+20 01007747722"],
    "email": "reservations@egyptairporttransfers.com",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "EG",
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "30.0444",
      "longitude": "31.2357",
    },
    "priceRange": "$$",
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday", "Tuesday", "Wednesday", "Thursday",
        "Friday", "Saturday", "Sunday",
      ],
      "opens": "00:00",
      "closes": "23:59",
    },
    ...(aggregateRating && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": aggregateRating.ratingValue,
        "reviewCount": aggregateRating.reviewCount,
        "bestRating": "5",
        "worstRating": "1",
      },
    }),
  } : null;

  // ── FAQPage schema ──
  const faqSchema = faqItems?.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqItems.map((item) => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer,
      },
    })),
  } : null;

  // ── BreadcrumbList schema ──
  const breadcrumbSchema = breadcrumbs?.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": crumb.name,
      "item": crumb.url,
    })),
  } : null;

  // ── Product/Offer schema ──
  const productOfferSchema = offerSchema ? {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": offerSchema.name,
    "description": offerSchema.description,
    "image": offerSchema.image || image,
    "offers": {
      "@type": "Offer",
      "priceCurrency": offerSchema.currency || "USD",
      "price": offerSchema.price,
      "url": currentUrl,
      "availability": "https://schema.org/InStock",
    }
  } : null;

  return (
    <Helmet>
      {/* Standard SEO */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content={robots} />
      <meta name="author" content="Egypt Airport Transfers" />

      {/* Open Graph Tags */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content="Egypt Airport Transfers" />
      <meta property="og:locale" content="en_US" />

      {/* Twitter Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Canonical URL */}
      <link rel="canonical" href={currentUrl} />

      {/* JSON-LD Structured Data — TransportationService */}
      <script type="application/ld+json">
        {JSON.stringify(transportSchema)}
      </script>

      {/* JSON-LD — LocalBusiness (home only) */}
      {localBusinessSchema && (
        <script type="application/ld+json">
          {JSON.stringify(localBusinessSchema)}
        </script>
      )}

      {/* JSON-LD — FAQPage */}
      {faqSchema && (
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>
      )}

      {/* JSON-LD — BreadcrumbList */}
      {breadcrumbSchema && (
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      )}

      {/* JSON-LD — Product/Offer */}
      {productOfferSchema && (
        <script type="application/ld+json">
          {JSON.stringify(productOfferSchema)}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;
