import { Injectable, Logger } from '@nestjs/common';
import { OpenAiProvider } from './providers/openai.provider';
import { Sentiment, GapStatus } from '@prisma/client';

export interface FeedbackAnalysisResult {
  aiSummary: string;
  aiCategory: string;
  sentiment: Sentiment;
}

export interface KpiInsightResult {
  aiInsight: string;
  aiInsightSummary: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private readonly provider: OpenAiProvider) {}

  /**
   * Deterministic inference extracting sentiment and taxonomy from raw feedback context.
   */
  async generateFeedbackAnalysis(title: string, description: string | null): Promise<FeedbackAnalysisResult | null> {
    try {
      const systemPrompt = `You are an internal enterprise categorization system.
Extract the core concern, propose a 1-word taxonomy category, and define sentiment strictly as POSITIVE, NEGATIVE, MIXED, or NEUTRAL.
Respond ONLY with raw strictly-valid JSON using this exact format:
{"aiSummary": "1 sentence brief summary", "aiCategory": "CategoryName", "sentiment": "SENTIMENT_ENUM"}`;
      
      const userPrompt = `Title: ${title}\nDescription: ${description || 'N/A'}`;

      const res = await this.provider.generateCompletion({ systemPrompt, userPrompt });
      
      // Parse deterministic JSON
      const parsed = JSON.parse(res.content);
      
      // Enforce schema limitations
      const validSentiments = ['POSITIVE', 'NEGATIVE', 'MIXED', 'NEUTRAL'];
      const mappedSentiment = validSentiments.includes(parsed.sentiment) ? parsed.sentiment : 'NEUTRAL';

      return {
        aiSummary: parsed.aiSummary || 'Summary unavailable',
        aiCategory: parsed.aiCategory || 'Uncategorized',
        sentiment: mappedSentiment as Sentiment,
      };
    } catch (err) {
      this.logger.error(`Feedback AI Analysis failed: ${(err as Error).message}`);
      return null; // Return null so the main thread safely skips modification
    }
  }

  /**
   * Explain variances in numeric KPIs textually.
   */
  async generateKpiInsight(
    kpiName: string,
    actualValue: number,
    targetValue: number,
    variancePercent: number,
    directionType: string
  ): Promise<KpiInsightResult | null> {
    try {
      const systemPrompt = `You are an enterprise data analyzer explaining KPI performance variance.
The user will provide metrics. Write a brief executive explanation and a 3-word summary of the trend.
Respond ONLY with strictly-valid JSON using this exact format:
{"aiInsight": "1-2 sentence explanation", "aiInsightSummary": "Short 3-5 word label"}`;

      const userPrompt = `KPI: ${kpiName}\nActual: ${actualValue}\nTarget: ${targetValue}\nVariance: ${variancePercent}%\nDirection rules: ${directionType} (HIGHER_IS_BETTER or LOWER_IS_BETTER)`;

      const res = await this.provider.generateCompletion({ systemPrompt, userPrompt });
      const parsed = JSON.parse(res.content);

      return {
        aiInsight: parsed.aiInsight || 'Performance aligned with standard deviations.',
        aiInsightSummary: parsed.aiInsightSummary || 'Standard Tracking',
      };
    } catch (err) {
      this.logger.error(`KPI Insight Analysis failed: ${(err as Error).message}`);
      return null;
    }
  }

  /**
   * Evaluates competency deficits and recommends organizational remediation.
   */
  async generateCompetencyRecommendation(
    competencyTitle: string,
    requiredLevel: string,
    assessedLevel: string,
    gapStatus: GapStatus
  ): Promise<string | null> {
    try {
      const systemPrompt = `You are an internal HR assistant logic module.
The user is facing a competency gap. Given the current vs required level, suggest training or coaching actions in a single concise professional sentence.
Do NOT use JSON. Return only the raw text sentence.`;

      const userPrompt = `Competency: ${competencyTitle}\nRequired: ${requiredLevel}\nAssessed: ${assessedLevel}\nComputed Gap: ${gapStatus}`;

      const res = await this.provider.generateCompletion({ systemPrompt, userPrompt });
      
      return res.content.trim();
    } catch (err) {
      this.logger.error(`Competency Recommendation failed: ${(err as Error).message}`);
      return null;
    }
  }
}
