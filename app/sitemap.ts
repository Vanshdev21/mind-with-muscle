import type { MetadataRoute } from 'next'
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/coaching-packages', '/about-us', '/the-mwm-method', '/privacy-policy', '/terms-conditions', '/refund-cancellation-policy'].map((p) => ({ url: 'https://mindwithmuscle.com' + p }))
}
