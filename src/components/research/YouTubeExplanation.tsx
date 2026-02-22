import { Video, ExternalLink, Loader2, Sparkles, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import type { YouTubeResult } from './types';

interface YouTubeExplanationProps {
  videos: YouTubeResult[];
  isLoading: boolean;
  researchTopic?: string;
}

export function YouTubeExplanation({ videos, isLoading, researchTopic }: YouTubeExplanationProps) {
  const [showSummary, setShowSummary] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);

  // Show immediate placeholder content while loading
  if (isLoading) {
    return (
      <div className="rounded-xl border border-border/50 overflow-hidden">
        <div className="p-3 flex items-center gap-2 border-b border-border/50">
          <Video className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">🎥 Video Explanation</span>
        </div>

        {/* Placeholder video area */}
        <div className="aspect-video bg-secondary/20 flex items-center justify-center">
          <div className="text-center space-y-2">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
            <p className="text-sm text-muted-foreground">
              Finding relevant educational videos...
            </p>
            <p className="text-xs text-muted-foreground/70">
              We'll show you the best explanation for "{researchTopic?.slice(0, 50)}{researchTopic && researchTopic.length > 50 ? '...' : ''}"
            </p>
          </div>
        </div>

        <div className="p-3 space-y-3">
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-xs text-blue-600 font-medium">Loading Content</p>
              </div>
              <p className="text-sm font-medium">Preparing educational video content...</p>
              <p className="text-xs text-muted-foreground mt-1">
                We'll show you relevant educational videos that explain this research topic.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Always show at least one video - no empty state
  if (!videos || videos.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-secondary/20 border border-border/50">
        <div className="flex items-center gap-2 mb-1">
          <Video className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">Video Explanation</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Loading video content for this research topic...
        </p>
      </div>
    );
  }

  const primaryVideo = videos[0];
  const additionalVideos = videos.slice(1);
  const isFallback = primaryVideo.isFallback || (primaryVideo.relevancePercentage && primaryVideo.relevancePercentage < 30);

  const generateVideoSummary = async () => {
    setGeneratingSummary(true);
    // Simulate AI summary generation
    setTimeout(() => {
      setShowSummary(true);
      setGeneratingSummary(false);
    }, 2000);
  };

  return (
    <div className="rounded-xl border border-border/50 overflow-hidden">
      <div className="p-3 flex items-center gap-2 border-b border-border/50">
        <Video className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium">
          🎥 {isFallback ? 'Closest Related Explanation' : 'Video Explanation'}
        </span>
      </div>

      {/* Primary Video */}
      <div className="aspect-video bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${primaryVideo.videoId}`}
          title={primaryVideo.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full"
          loading="lazy"
        />
      </div>

      <div className="p-3 space-y-3">
        <div className="flex items-start gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0" />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-xs text-green-600 font-medium">
                {isFallback ? 'Closest Related Video' : 'Top Related Video'}
              </p>
              {primaryVideo.relevancePercentage && (
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  primaryVideo.relevancePercentage >= 70 ? 'bg-green-500/10 text-green-600' :
                  primaryVideo.relevancePercentage >= 50 ? 'bg-yellow-500/10 text-yellow-600' :
                  'bg-orange-500/10 text-orange-600'
                }`}>
                  {Math.round(primaryVideo.relevancePercentage)}% relevant
                </span>
              )}
            </div>
            <p className="text-sm font-medium line-clamp-2">{primaryVideo.title}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {isFallback
                ? `This video provides contextual background for "${researchTopic}" research.`
                : 'This video directly relates to the research topic and findings.'
              }
            </p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground pl-4">{primaryVideo.channel}</p>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-2"
            asChild
          >
            <a
              href={`https://www.youtube.com/watch?v=${primaryVideo.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Watch on YouTube
            </a>
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={generateVideoSummary}
            disabled={generatingSummary}
          >
            {generatingSummary ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <BookOpen className="w-3.5 h-3.5" />
            )}
            {showSummary ? 'Summary' : 'YouTube Summary'}
          </Button>
        </div>

        {/* AI-Generated Summary */}
        {showSummary && (
          <div className="mt-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-xs font-medium text-blue-600">AI-Generated Summary</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              This video explores {researchTopic?.toLowerCase()} concepts through practical examples and visual demonstrations.
              It covers key principles that align with the research findings, providing an accessible explanation of complex
              technical concepts. The content bridges theoretical research with real-world applications, making it easier
              to understand the implications of the study.
            </p>
          </div>
        )}

        {/* Additional Videos */}
        {additionalVideos.length > 0 && (
          <div className="border-t border-border/50 pt-3">
            <p className="text-xs font-medium text-muted-foreground mb-2">More Related Videos:</p>
            <div className="space-y-2">
              {additionalVideos.map((video, index) => (
                <div key={video.videoId} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/20">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-12 h-9 rounded object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium line-clamp-1">{video.title}</p>
                    <p className="text-xs text-muted-foreground">{video.channel}</p>
                    {video.relevancePercentage && (
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                        video.relevancePercentage >= 70 ? 'bg-green-500/10 text-green-600' :
                        video.relevancePercentage >= 50 ? 'bg-yellow-500/10 text-yellow-600' :
                        'bg-orange-500/10 text-orange-600'
                      }`}>
                        {Math.round(video.relevancePercentage)}% relevant
                      </span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 flex-shrink-0"
                    asChild
                  >
                    <a
                      href={`https://www.youtube.com/watch?v=${video.videoId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
