import type { VercelRequest, VercelResponse } from '@vercel/node';
import * as cheerio from 'cheerio';

interface ArtworkImage {
  url: string;
  title: string;
  artist: string;
  year?: string;
  thumbnail?: string;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { artist, title, year } = req.query;

    if (!artist || !title) {
      return res.status(400).json({
        error: 'Missing required parameters: artist and title are required',
      });
    }

    // Build search URL for Artchive using the correct parameter format
    const params = new URLSearchParams({
      artwork_name: String(title).trim(),
      artist_name: String(artist).trim(),
      art_movement: '',
      submit: 'Search',
    });
    const searchUrl = `https://www.artchive.com/artwork-search/?${params.toString()}`;
    
    // Optional: Log search params for debugging (remove in production)
    // console.error(`[DEBUG] Search params: artwork_name="${title}", artist_name="${artist}"`);

    // Fetch the page
    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Optional: Log search URL for debugging (remove in production)
    // console.error(`[DEBUG] Search URL: ${searchUrl}`);

    const artworks: ArtworkImage[] = [];
    const artworkPromises: Promise<void>[] = [];

    // Scrape artwork results from the search page
    // Artchive structure: <td><img link></td><td><title link></td><td>artist</td><td>year</td>
    $('table tbody tr').each((_, element) => {
      const $row = $(element);
      const $cells = $row.find('td');
      
      if ($cells.length < 3) return; // Need at least title, artist, year columns
      
      // Get title link from second column (index 1)
      const $titleLink = $cells.eq(1).find('a[href*="/artwork/"]').first();
      if (!$titleLink.length) return;
      
      const artworkUrl = $titleLink.attr('href');
      const artworkTitle = $titleLink.text().trim();
      
      if (!artworkUrl || !artworkTitle) return;
      
      // Get artist from third column (index 2)
      const artistText = $cells.eq(2).text().trim();
      
      // Get year from fourth column (index 3)
      const yearText = $cells.eq(3).text().trim();
      
      // Get image from first column (index 0)
      let imageUrl = '';
      const $img = $cells.eq(0).find('img').first();
      if ($img.length) {
        imageUrl = $img.attr('src') || $img.attr('data-src') || '';
        // Resolve relative URLs
        if (imageUrl && !imageUrl.startsWith('http')) {
          imageUrl = `https://www.artchive.com${imageUrl}`;
        }
      }
      
      // Filter by artist if provided (loose matching)
      if (artist && artistText) {
        const searchArtist = String(artist).toLowerCase();
        const foundArtist = artistText.toLowerCase();
        // Check if artist name contains search term or vice versa
        if (!foundArtist.includes(searchArtist) && !searchArtist.includes(foundArtist.split(' ')[0])) {
          return; // Skip artist mismatch
        }
      }

      // If no image found in search results, fetch from artwork page
      if (!imageUrl && artworkUrl.startsWith('/')) {
        const promise = (async () => {
          let foundImageUrl = '';
          try {
            const artworkPageUrl = `https://www.artchive.com${artworkUrl}`;
            const artworkResponse = await fetch(artworkPageUrl, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
              },
            });
            
            if (artworkResponse.ok) {
              const artworkHtml = await artworkResponse.text();
              const $artwork = cheerio.load(artworkHtml);
              
              // Try multiple selectors for the main artwork image
              const $artworkImg = $artwork('img[src*="artwork"]').first() ||
                                $artwork('.artwork-image img').first() ||
                                $artwork('main img').first() ||
                                $artwork('article img').first();
              
              if ($artworkImg.length) {
                const foundUrl = $artworkImg.attr('src') || $artworkImg.attr('data-src') || '';
                if (foundUrl) {
                  foundImageUrl = foundUrl.startsWith('http') 
                    ? foundUrl 
                    : `https://www.artchive.com${foundUrl}`;
                }
              }
            }
          } catch (e) {
            // Silently continue if artwork page fetch fails
          }

          // Only add if we have an image URL
          if (foundImageUrl) {
            artworks.push({
              url: foundImageUrl,
              title: artworkTitle,
              artist: artistText || String(artist),
              year: yearText || (year ? String(year) : undefined),
              thumbnail: foundImageUrl,
            });
          }
        })();
        
        artworkPromises.push(promise);
      } else if (imageUrl) {
        // Add immediately if we already have the image URL
        artworks.push({
          url: imageUrl,
          title: artworkTitle,
          artist: artistText || String(artist),
          year: yearText || (year ? String(year) : undefined),
          thumbnail: imageUrl,
        });
      }
    });

    // Wait for all artwork page fetches to complete
    await Promise.all(artworkPromises);

    // If no results from table, try alternative selectors
    if (artworks.length === 0) {
      $('a[href*="/artwork/"]').each((_, element) => {
        const $link = $(element);
        const artworkUrl = $link.attr('href');
        const artworkTitle = $link.text().trim();
        
        if (!artworkUrl || !artworkTitle) return;

        // Check if title matches search
        const titleMatch = String(title).toLowerCase();
        if (!artworkTitle.toLowerCase().includes(titleMatch)) return;

        // Try to find nearby image
        const $img = $link.find('img').first() || $link.siblings('img').first();
        let imageUrl = '';
        
        if ($img.length) {
          imageUrl = $img.attr('src') || $img.attr('data-src') || '';
          if (imageUrl && !imageUrl.startsWith('http')) {
            imageUrl = `https://www.artchive.com${imageUrl}`;
          }
        }

        if (imageUrl) {
          artworks.push({
            url: imageUrl,
            title: artworkTitle,
            artist: String(artist),
            year: year ? String(year) : undefined,
            thumbnail: imageUrl,
          });
        }
      });
    }

    return res.status(200).json({
      success: true,
      count: artworks.length,
      artworks: artworks.slice(0, 10), // Limit to 10 results
    });

  } catch (error) {
    console.error('Scraping error:', error);
    return res.status(500).json({
      error: 'Failed to scrape Artchive',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

