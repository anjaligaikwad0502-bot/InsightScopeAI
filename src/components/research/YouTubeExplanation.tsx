import type { YouTubeResult } from './types';

interface YouTubeExplanationProps {
  videos: YouTubeResult[];
  isLoading: boolean;
  researchTopic?: string;
}

export function YouTubeExplanation(_: YouTubeExplanationProps) {
  // Video explanations removed per user request.
  return null;
}
