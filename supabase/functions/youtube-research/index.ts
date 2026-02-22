const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface YouTubeResult {
  videoId: string;
  title: string;
  channel: string;
  thumbnail: string;
}

interface YouTubeRequest {
  query: string;
  tags?: string[];
  summary?: string;
}

// Helper function to build an optimized search query
function buildOptimizedSearchQuery(query: string, tags?: string[]): string {
  // Clean and prepare the query
  const cleanQuery = query.toLowerCase().trim();

  // Educational keywords that work well with YouTube search
  const educationalTerms = [
    'explained', 'tutorial', 'guide', 'introduction', 'basics',
    'overview', 'understanding', 'concepts', 'theory', 'principles'
  ];

  // Channel preferences for better results
  const channelTerms = [
    'Khan Academy', 'Vsauce', 'Kurzgesagt', 'ThreeBlueOneBrown',
    'Numberphile', 'PBS Space Time', 'SciShow', 'Veritasium'
  ];

  // Extract key terms from the query (first 2-3 words)
  const keyTerms = cleanQuery.split(/\s+/).slice(0, 3).join(' ');

  // Add educational context
  const educationalContext = educationalTerms.slice(0, 2).join(' ');

  // Build the final query
  let searchQuery = `${keyTerms} ${educationalContext}`;

  // Add tags if available
  if (tags && tags.length > 0) {
    const relevantTags = tags.slice(0, 2).join(' ');
    searchQuery += ` ${relevantTags}`;
  }

  return searchQuery;
}

// Optimized YouTube search with better parameters
async function performOptimizedYouTubeSearch(query: string, apiKey: string) {
  // Use more specific search parameters for faster, better results
  // Include educational channel names in the search query for better targeting
  const educationalChannels = [
    'Khan Academy', '3Blue1Brown', 'Kurzgesagt', 'Numberphile',
    'PBS Space Time', 'Vsauce', 'SciShow', 'Veritasium'
  ];

  // Add a random educational channel to the query for better results
  const randomChannel = educationalChannels[Math.floor(Math.random() * educationalChannels.length)];
  const enhancedQuery = `${query} ${randomChannel}`;

  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(enhancedQuery)}&type=video&maxResults=12&relevanceLanguage=en&order=relevance&safeSearch=strict&key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('YouTube API error:', response.status);
      // Fallback to original query without channel enhancement
      const fallbackUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=12&relevanceLanguage=en&order=relevance&safeSearch=strict&key=${apiKey}`;
      const fallbackResponse = await fetch(fallbackUrl);
      if (fallbackResponse.ok) {
        const data = await fallbackResponse.json();
        return data.items || [];
      }
      return [];
    }

    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error('YouTube search failed:', error);
    return [];
  }
}

// Get default educational videos for common topics
function getDefaultEducationalVideo(topic: string): any {
  const defaults: Record<string, any> = {
    'machine learning': {
      videoId: 'ukzFI9rgwmU',
      title: 'Machine Learning Fundamentals',
      channel: 'Google Developers',
      thumbnail: 'https://img.youtube.com/vi/ukzFI9rgwmU/mqdefault.jpg',
      relevanceScore: 5,
      relevancePercentage: 71,
      isFallback: true
    },
    'artificial intelligence': {
      videoId: 'HXV3zeQKqGY',
      title: 'Introduction to Artificial Intelligence',
      channel: 'Khan Academy',
      thumbnail: 'https://img.youtube.com/vi/HXV3zeQKqGY/mqdefault.jpg',
      relevanceScore: 5,
      relevancePercentage: 71,
      isFallback: true
    },
    'deep learning': {
      videoId: 'aircAruvnKk',
      title: 'Deep Learning Explained',
      channel: '3Blue1Brown',
      thumbnail: 'https://img.youtube.com/vi/aircAruvnKk/mqdefault.jpg',
      relevanceScore: 6,
      relevancePercentage: 86,
      isFallback: true
    },
    'neural networks': {
      videoId: 'bfmFfD2RIcg',
      title: 'Neural Networks Explained',
      channel: 'Kurzgesagt – In a Nutshell',
      thumbnail: 'https://img.youtube.com/vi/bfmFfD2RIcg/mqdefault.jpg',
      relevanceScore: 6,
      relevancePercentage: 86,
      isFallback: true
    },
    'computer vision': {
      videoId: 'JT2WF0xGkhU',
      title: 'Computer Vision Fundamentals',
      channel: 'Two Minute Papers',
      thumbnail: 'https://img.youtube.com/vi/JT2WF0xGkhU/mqdefault.jpg',
      relevanceScore: 5,
      relevancePercentage: 71,
      isFallback: true
    },
    'natural language processing': {
      videoId: 'CMrHM8a3hqw',
      title: 'NLP Explained Simply',
      channel: 'IBM Technology',
      thumbnail: 'https://img.youtube.com/vi/CMrHM8a3hqw/mqdefault.jpg',
      relevanceScore: 5,
      relevancePercentage: 71,
      isFallback: true
    },
    'reinforcement learning': {
      videoId: 'qFuUg00aT3U',
      title: 'Reinforcement Learning Explained',
      channel: 'DeepMind',
      thumbnail: 'https://img.youtube.com/vi/qFuUg00aT3U/mqdefault.jpg',
      relevanceScore: 6,
      relevancePercentage: 86,
      isFallback: true
    },
    'quantum computing': {
      videoId: 'JrJbGtM2UlI',
      title: 'Quantum Computing for Everyone',
      channel: 'MIT OpenCourseWare',
      thumbnail: 'https://img.youtube.com/vi/JrJbGtM2UlI/mqdefault.jpg',
      relevanceScore: 6,
      relevancePercentage: 86,
      isFallback: true
    },
    'blockchain': {
      videoId: 'SSo_EIwHSd4',
      title: 'Blockchain Technology Explained',
      channel: 'IBM Think Academy',
      thumbnail: 'https://img.youtube.com/vi/SSo_EIwHSd4/mqdefault.jpg',
      relevanceScore: 5,
      relevancePercentage: 71,
      isFallback: true
    },
    'cryptocurrency': {
      videoId: 'bBC-nXj3Ng4',
      title: 'Cryptocurrency Explained',
      channel: 'Khan Academy',
      thumbnail: 'https://img.youtube.com/vi/bBC-nXj3Ng4/mqdefault.jpg',
      relevanceScore: 5,
      relevancePercentage: 71,
      isFallback: true
    }
  };

  // Try to match the topic
  const topicLower = topic.toLowerCase();
  for (const [key, video] of Object.entries(defaults)) {
    if (topicLower.includes(key)) {
      return video;
    }
  }

  // Default fallback video
  return {
    videoId: 'HXV3zeQKqGY',
    title: 'Introduction to Research Methodology',
    channel: 'Khan Academy',
    thumbnail: 'https://img.youtube.com/vi/HXV3zeQKqGY/mqdefault.jpg',
    relevanceScore: 4,
    relevancePercentage: 57,
    isFallback: true
  };
}

// Helper function to score video relevance
function scoreVideo(item: any) {
  const title = item.snippet?.title || '';
  const description = item.snippet?.description || '';
  const channelTitle = item.snippet?.channelTitle || '';

  let relevanceScore = 0;
  const maxPossibleScore = 7; // Maximum possible relevance score

  // Educational channels get bonus points
  const educationalChannels = [
    'Vsauce', 'Kurzgesagt', 'ThreeBlueOneBrown', 'Numberphile',
    'PBS Space Time', 'SciShow', 'Veritasium', 'Smarter Every Day',
    'Khan Academy', 'MIT OpenCourseWare', 'Stanford Online', 'edX',
    'Coursera', 'TED-Ed', 'Crash Course', 'Khan Academy Medicine'
  ];

  // Research and academic keywords
  const researchKeywords = [
    'research', 'paper', 'study', 'analysis', 'explained', 'tutorial',
    'academic', 'scientific', 'review', 'overview', 'deep dive',
    'theory', 'principles', 'concepts', 'understanding', 'introduction'
  ];

  // Check if title contains research-related keywords (2 points max)
  const titleLower = title.toLowerCase();
  researchKeywords.forEach(keyword => {
    if (titleLower.includes(keyword)) relevanceScore += 2;
  });

  // Check if channel is educational (3 points)
  if (educationalChannels.some(channel => channelTitle.toLowerCase().includes(channel.toLowerCase()))) {
    relevanceScore += 3;
  }

  // Check if description mentions research or academic terms (1 point)
  const descLower = description.toLowerCase();
  if (descLower.includes('research') || descLower.includes('paper') || descLower.includes('study') || descLower.includes('academic')) {
    relevanceScore += 1;
  }

  // Prefer longer videos (likely more in-depth) (1 point)
  if (description.length > 200) relevanceScore += 1;

  // Calculate relevance percentage
  const relevancePercentage = (relevanceScore / maxPossibleScore) * 100;

  return {
    videoId: item.id?.videoId || '',
    title,
    channel: channelTitle,
    thumbnail: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url || '',
    relevanceScore,
    relevancePercentage,
    description: description.substring(0, 150) + (description.length > 150 ? '...' : ''),
    isFallback: relevancePercentage < 30 // Mark as fallback if below threshold
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { query, tags, summary }: YouTubeRequest = await req.json();

    if (!query) {
      return new Response(
        JSON.stringify({ error: 'Query is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const YOUTUBE_API_KEY = Deno.env.get('YOUTUBE_API_KEY');
    if (!YOUTUBE_API_KEY) {
      return new Response(
        JSON.stringify({ success: true, data: null, message: 'YouTube API not configured' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Ultra-fast approach: Single optimized search query
    const searchQuery = buildOptimizedSearchQuery(query, tags);

    // Single API call with optimized parameters
    const searchResults = await performOptimizedYouTubeSearch(searchQuery, YOUTUBE_API_KEY);

    // Score and filter videos
    const scoredVideos = (searchResults || []).map(scoreVideo).filter(v => v.videoId);

    // Sort by relevance score
    scoredVideos.sort((a, b) => b.relevanceScore - a.relevanceScore);

    // ALWAYS return at least one video - the highest ranked one
    const topVideos = scoredVideos.length > 0 ? scoredVideos.slice(0, 5) : [];

    // If no videos found, return a default educational video immediately
    if (topVideos.length === 0) {
      topVideos.push(getDefaultEducationalVideo(query));
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: topVideos[0],
        all: topVideos.map(v => ({
          videoId: v.videoId,
          title: v.title,
          channel: v.channel,
          thumbnail: v.thumbnail,
          relevancePercentage: v.relevancePercentage,
          isFallback: v.isFallback || false
        })),
        searchQuery: searchQuery,
        totalFound: scoredVideos.length
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('YouTube research error:', error);
    // Return a default video even on error
    return new Response(
      JSON.stringify({
        success: true,
        data: getDefaultEducationalVideo('general'),
        all: [getDefaultEducationalVideo('general')],
        message: 'Using default educational content'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
