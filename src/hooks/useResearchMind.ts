import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ContentItem } from '@/lib/api/content';
import type { ResearchAnalysis, PipelineStage, YouTubeResult } from '@/components/research/types';

export function useResearchMind() {
  const [isOpen, setIsOpen] = useState(false);
  const [stage, setStage] = useState<PipelineStage>('idle');
  const [analysis, setAnalysis] = useState<ResearchAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activePaper, setActivePaper] = useState<ContentItem | null>(null);
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeResult[]>([]);
  const [youtubeLoading, setYoutubeLoading] = useState(false);

  // Cache for YouTube results to speed up repeated searches
  const [youtubeCache, setYoutubeCache] = useState<Record<string, YouTubeResult[]>>({});

  const fetchYouTubeVideo = useCallback(async (title: string, tags?: string[], summary?: string) => {
    const cacheKey = `${title}-${(tags || []).join(',')}`;

    // Check cache first
    if (youtubeCache[cacheKey]) {
      setYoutubeVideos(youtubeCache[cacheKey]);
      return;
    }

    setYoutubeLoading(true);

    // Set a timeout to show default content if search takes too long
    const timeoutId = setTimeout(() => {
      if (youtubeLoading) {
        console.warn('YouTube search timeout, showing default content');
        const defaultVideo = getDefaultVideoForTopic(title);
        setYoutubeVideos([defaultVideo]);
        setYoutubeLoading(false);
      }
    }, 8000); // 8 second timeout

    try {
      const { data, error: fnError } = await supabase.functions.invoke('youtube-research', {
        body: { query: title, tags, summary },
      });

      clearTimeout(timeoutId); // Clear timeout on success

      if (!fnError && data?.all && data.all.length > 0) {
        setYoutubeVideos(data.all);
        // Cache the results
        setYoutubeCache(prev => ({ ...prev, [cacheKey]: data.all }));
      } else if (!fnError && data?.data) {
        // Fallback for single video response
        const videos = [data.data];
        setYoutubeVideos(videos);
        setYoutubeCache(prev => ({ ...prev, [cacheKey]: videos }));
      } else {
        // If no data, show default video
        const defaultVideo = getDefaultVideoForTopic(title);
        setYoutubeVideos([defaultVideo]);
      }
    } catch (err) {
      clearTimeout(timeoutId);
      console.error('YouTube fetch error:', err);
      // On error, try to show cached content or default
      if (youtubeCache[cacheKey]) {
        setYoutubeVideos(youtubeCache[cacheKey]);
      } else {
        const defaultVideo = getDefaultVideoForTopic(title);
        setYoutubeVideos([defaultVideo]);
      }
    } finally {
      setYoutubeLoading(false);
    }
  }, [youtubeCache, youtubeLoading]);

  // Helper function to get default video for a topic
  const getDefaultVideoForTopic = useCallback((topic: string): YouTubeResult => {
    const topicLower = topic.toLowerCase();

    // Quick topic matching for common research areas
    if (topicLower.includes('machine learning') || topicLower.includes('ml')) {
      return {
        videoId: 'ukzFI9rgwmU',
        title: 'Machine Learning Fundamentals',
        channel: 'Google Developers',
        thumbnail: 'https://img.youtube.com/vi/ukzFI9rgwmU/mqdefault.jpg',
        relevancePercentage: 75,
        isFallback: true
      };
    }

    if (topicLower.includes('artificial intelligence') || topicLower.includes('ai')) {
      return {
        videoId: 'HXV3zeQKqGY',
        title: 'Introduction to Artificial Intelligence',
        channel: 'Khan Academy',
        thumbnail: 'https://img.youtube.com/vi/HXV3zeQKqGY/mqdefault.jpg',
        relevancePercentage: 70,
        isFallback: true
      };
    }

    if (topicLower.includes('deep learning') || topicLower.includes('neural')) {
      return {
        videoId: 'aircAruvnKk',
        title: 'Deep Learning Explained',
        channel: '3Blue1Brown',
        thumbnail: 'https://img.youtube.com/vi/aircAruvnKk/mqdefault.jpg',
        relevancePercentage: 80,
        isFallback: true
      };
    }

    // Default educational video
    return {
      videoId: 'HXV3zeQKqGY',
      title: 'Introduction to Research Methodology',
      channel: 'Khan Academy',
      thumbnail: 'https://img.youtube.com/vi/HXV3zeQKqGY/mqdefault.jpg',
      relevancePercentage: 60,
      isFallback: true
    };
  }, []);

  const analyze = useCallback(async (paper: ContentItem, allContent: ContentItem[]) => {
    setActivePaper(paper);
    setIsOpen(true);
    setAnalysis(null);
    setError(null);
    setYoutubeVideos([]);

    // 7 pipeline stages
    const stages: PipelineStage[] = [
      'searching', 'ranking', 'extracting', 'contradictions',
      'devils_advocate', 'confidence', 'report'
    ];

    const relatedPapers = allContent
      .filter(item =>
        item.id !== paper.id &&
        (item.content_type === 'paper' || item.tags.some(t => paper.tags.includes(t)))
      )
      .slice(0, 8);

    let currentStageIndex = 0;
    const advanceStage = () => {
      if (currentStageIndex < stages.length) {
        setStage(stages[currentStageIndex]);
        currentStageIndex++;
      }
    };

    advanceStage();
    const stageInterval = setInterval(advanceStage, 2000);

    try {
      // Start YouTube search in parallel
      fetchYouTubeVideo(paper.title, paper.tags, paper.summary);

      const { data, error: fnError } = await supabase.functions.invoke('research-mind', {
        body: {
          paper: {
            id: paper.id,
            title: paper.title,
            summary: paper.summary,
            tags: paper.tags,
            author: paper.author,
            source: paper.source,
            arxiv_id: paper.arxiv_id,
            published_at: paper.published_at,
            url: paper.url,
          },
          relatedPapers: relatedPapers.map(p => ({
            id: p.id,
            title: p.title,
            summary: p.summary,
            tags: p.tags,
            author: p.author,
            source: p.source,
            published_at: p.published_at,
            url: p.url,
          })),
        },
      });

      clearInterval(stageInterval);

      if (fnError) {
        setStage('error');
        setError(fnError.message || 'Analysis failed');
        return;
      }

      if (data?.error) {
        setStage('error');
        setError(data.error);
        return;
      }

      setAnalysis(data.data);
      setStage('done');
    } catch (err) {
      clearInterval(stageInterval);
      setStage('error');
      setError(err instanceof Error ? err.message : 'Unexpected error');
    }
  }, [fetchYouTubeVideo]);

  const close = useCallback(() => {
    setIsOpen(false);
    setTimeout(() => {
      setStage('idle');
      setAnalysis(null);
      setError(null);
      setActivePaper(null);
      setYoutubeVideos([]);
    }, 300);
  }, []);

  return {
    isOpen, stage, analysis, error, activePaper,
    youtubeVideos, youtubeLoading,
    analyze, close,
  };
}
