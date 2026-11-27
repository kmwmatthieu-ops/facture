import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://facture.ga';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/accueil',
          '/tarifs',
          '/login',
          '/register',
          '/cgu',
          '/confidentialite',
          '/mentions-legales',
        ],
        disallow: [
          '/documents/*',
          '/clients/*',
          '/creances/*',
          '/import/*',
          '/mon-compte/*',
          '/parametres/*',
          '/equipe/*',
          '/catalogue/*',
          '/d/*', // EXCLUSION STRICTE : Aucun lien de portail client ou token partagé ne doit être indexé
          '/api/*',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
