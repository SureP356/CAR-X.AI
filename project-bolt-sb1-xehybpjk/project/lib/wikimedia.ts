interface WikimediaImage {
  title: string
  url: string
  descriptionurl: string
  thumburl?: string
  user: string
  timestamp: string
  size: number
  width: number
  height: number
}

export class WikimediaAPI {
  private baseUrl = 'https://commons.wikimedia.org/w/api.php'

  async searchCarImages(query: string, limit: number = 3): Promise<WikimediaImage[]> {
    try {
      const searchParams = new URLSearchParams({
        action: 'query',
        format: 'json',
        generator: 'search',
        gsrsearch: `${query} car automobile`,
        gsrnamespace: '6', // File namespace
        gsrlimit: limit.toString(),
        prop: 'imageinfo',
        iiprop: 'url|user|timestamp|size|dimensions',
        iiurlwidth: '400'
      })

      const response = await fetch(`${this.baseUrl}?${searchParams}`)
      const data = await response.json()

      if (!data.query?.pages) {
        return []
      }

      const images: WikimediaImage[] = []
      
      for (const page of Object.values(data.query.pages) as any[]) {
        if (page.imageinfo?.[0]) {
          const info = page.imageinfo[0]
          images.push({
            title: page.title,
            url: info.url,
            descriptionurl: info.descriptionurl,
            thumburl: info.thumburl,
            user: info.user,
            timestamp: info.timestamp,
            size: info.size,
            width: info.width,
            height: info.height
          })
        }
      }

      return images.filter(img => 
        img.title.toLowerCase().includes('car') ||
        img.title.toLowerCase().includes('automobile') ||
        img.title.toLowerCase().includes(query.toLowerCase())
      )
    } catch (error) {
      console.error('Error fetching Wikimedia images:', error)
      return []
    }
  }

  extractLicenseInfo(descriptionUrl: string): Promise<{ license: string; author: string }> {
    // This would parse the description page to extract license and author info
    // For simplicity, returning default values
    return Promise.resolve({
      license: 'CC BY-SA 4.0',
      author: 'Wikimedia Commons'
    })
  }
}

export const wikimediaAPI = new WikimediaAPI()