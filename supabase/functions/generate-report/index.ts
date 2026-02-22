import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface ReportData {
  paperTitle: string;
  analysis: {
    claims: { text: string; type: string; strength: string }[];
    supporting_papers: { title: string; relation: string }[];
    conflicting_papers: { title: string; contradiction: string }[];
    contradictions: { description: string; severity: string }[];
    evidence_gaps: string[];
    devils_advocate: { challenge: string; target_claim: string }[];
    confidence_score: number;
    confidence_breakdown: {
      recency: number;
      relevance: number;
      agreement: number;
    };
    confidence_explanation: string;
    confidence_signals: {
      positive: string[];
      negative: string[];
      neutral: string[];
    };
    ranked_papers: {
      title: string;
      author: string;
      relevance_score: number;
      url?: string | null;
      published_at?: string | null;
    }[];
    reasoning_summary: string;
  };
  videos: {
    videoId: string;
    title: string;
    channel: string;
    thumbnail: string;
    relevancePercentage?: number;
  }[];
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { paperTitle, analysis, videos }: ReportData = await req.json();

    if (!analysis) {
      return new Response(
        JSON.stringify({ error: 'Analysis data is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Import jsPDF dynamically
    const { jsPDF } = await import('https://esm.sh/jspdf@2.5.1');

    const doc = new jsPDF();
    const margin = 15;
    let y = margin;
    const pageWidth = doc.internal.pageSize.width;
    const maxWidth = pageWidth - margin * 2;

    const addText = (text: string, fontSize: number, bold = false, color: [number, number, number] = [0, 0, 0]) => {
      doc.setFontSize(fontSize);
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, maxWidth);
      for (const line of lines) {
        if (y > 275) {
          doc.addPage();
          y = margin;
        }
        doc.text(line, margin, y);
        y += fontSize * 0.45;
      }
      y += 2;
    };

    const addSection = (title: string) => {
      y += 4;
      if (y > 260) {
        doc.addPage();
        y = margin;
      }
      addText(title, 13, true, [0, 120, 140]);
      doc.setDrawColor(0, 120, 140);
      doc.line(margin, y, pageWidth - margin, y);
      y += 4;
    };

    // Title
    addText('ResearchMind Analysis Report', 18, true, [0, 80, 100]);
    addText(paperTitle, 12, false, [80, 80, 80]);
    addText(`Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 9, false, [120, 120, 120]);
    y += 6;

    // Summary
    addSection('Executive Summary');
    addText(analysis.reasoning_summary, 10);

    // Top Papers
    if (analysis.ranked_papers?.length > 0) {
      addSection('Top 5 Ranked Papers');
      analysis.ranked_papers.slice(0, 5).forEach((p, i) => {
        addText(`${i + 1}. ${p.title}`, 10, true);
        addText(`   Author: ${p.author || 'N/A'} | Relevance: ${Math.round(p.relevance_score * 100)}%`, 9, false, [100, 100, 100]);
        if (p.url) {
          addText(`   URL: ${p.url}`, 9, false, [0, 100, 180]);
        }
        y += 2;
      });
    }

    // Claims
    if (analysis.claims?.length > 0) {
      addSection('Key Claims');
      analysis.claims.forEach((c, i) => {
        addText(`${i + 1}. [${c.strength.toUpperCase()}] ${c.text}`, 10);
        addText(`   Type: ${c.type}`, 9, false, [100, 100, 100]);
        y += 1;
      });
    }

    // Contradictions
    if (analysis.contradictions?.length > 0) {
      addSection('Contradictions');
      analysis.contradictions.forEach((c, i) => {
        addText(`${i + 1}. [${c.severity.toUpperCase()}] ${c.description}`, 10);
        y += 1;
      });
    }

    // Devil's Advocate
    if (analysis.devils_advocate?.length > 0) {
      addSection("Devil's Advocate Findings");
      analysis.devils_advocate.forEach((d, i) => {
        addText(`${i + 1}. ${d.challenge}`, 10);
        addText(`   Re: "${d.target_claim}"`, 9, false, [100, 100, 100]);
        y += 1;
      });
    }

    // Confidence Score Breakdown
    addSection('Confidence Score Breakdown');
    addText(`Overall Confidence: ${Math.round(analysis.confidence_score * 100)}%`, 12, true);
    if (analysis.confidence_breakdown) {
      const bd = analysis.confidence_breakdown;
      addText(`Recency: ${Math.round(bd.recency * 100)}% | Relevance: ${Math.round(bd.relevance * 100)}% | Agreement: ${Math.round(bd.agreement * 100)}%`, 10);
    }
    addText(analysis.confidence_explanation, 10, false, [80, 80, 80]);

    // Confidence Signals
    if (analysis.confidence_signals) {
      y += 2;
      const signals = analysis.confidence_signals;
      if (signals.positive?.length) {
        addText('✅ Positive Signals:', 10, true, [0, 140, 80]);
        signals.positive.forEach(s => addText(`  • ${s}`, 9));
      }
      if (signals.negative?.length) {
        addText('⚠️ Negative Signals:', 10, true, [200, 60, 60]);
        signals.negative.forEach(s => addText(`  • ${s}`, 9));
      }
      if (signals.neutral?.length) {
        addText('ℹ️ Neutral Observations:', 10, true, [100, 100, 100]);
        signals.neutral.forEach(s => addText(`  • ${s}`, 9));
      }
    }

    // YouTube Videos
    if (videos && videos.length > 0) {
      addSection('Related YouTube Videos');
      videos.forEach((video, index) => {
        addText(`${index + 1}. ${video.title}`, 10, true);
        addText(`   Channel: ${video.channel}`, 9, false, [100, 100, 100]);
        if (video.relevancePercentage) {
          addText(`   Relevance: ${Math.round(video.relevancePercentage)}%`, 9, false, [0, 150, 0]);
        }
        addText(`   Link: https://www.youtube.com/watch?v=${video.videoId}`, 9, false, [0, 100, 180]);
        y += 2;
      });
      addText(`Found ${videos.length} video(s) with at least 30% relevance to the research topic.`, 8, false, [120, 120, 120]);
    }

    // Generate PDF as base64
    const pdfOutput = doc.output('datauristring');

    return new Response(
      JSON.stringify({
        success: true,
        pdf: pdfOutput,
        filename: `ResearchMind_${paperTitle.slice(0, 40).replace(/[^a-zA-Z0-9]/g, '_')}.pdf`
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );

  } catch (error) {
    console.error('PDF generation error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate PDF report' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});</content>
<parameter name="filePath">c:\Users\anjali gaikwad\OneDrive\Documents\CodeLite\ai-trend-compass-main\supabase\functions\generate-report\index.ts