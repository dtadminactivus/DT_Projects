import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://activusdesignbuild.in/',
      lastModified: new Date(),
      priority: 1.00,
    },
    {
      url: 'https://activusdesignbuild.in/about',
      lastModified: new Date(),
      priority: 0.80,
    },
    {
      url: 'https://activusdesignbuild.in/services',
      lastModified: new Date(),
      priority: 0.80,
    },
    {
      url: 'https://activusdesignbuild.in/board-of-directors#company-purpose',
      lastModified: new Date(),
      priority: 0.80,
    },
    {
      url: 'https://activusdesignbuild.in/board-of-directors#company-vision',
      lastModified: new Date(),
      priority: 0.80,
    },
    {
      url: 'https://activusdesignbuild.in/board-of-directors#founder',
      lastModified: new Date(),
      priority: 0.80,
    },
    {
      url: 'https://activusdesignbuild.in/#leadership',
      lastModified: new Date(),
      priority: 0.80,
    },
    {
      url: 'https://activusdesignbuild.in/careers',
      lastModified: new Date(),
      priority: 0.80,
    },
    {
      url: 'https://activusdesignbuild.in/#contact',
      lastModified: new Date(),
      priority: 0.80,
    },
  ]
}