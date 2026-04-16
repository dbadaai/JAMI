import { Injectable } from '@nestjs/common';
import { CompetencyLevel, GapStatus } from '@prisma/client';

export interface GapCalculationResult {
  numericGap: number;
  gapStatus: GapStatus;
  recommendedAction: string;
}

/**
 * Service specifically tasked with converting declarative Competency Levels 
 * into measurable numerical gaps for organizational assessment tracking.
 * 
 * MVP NOTE: Ordinal map strictly bounds AWARENESS (1) through EXPERT (4).
 * If new levels are introduced, this map must be heavily refactored.
 */
@Injectable()
export class CompetencyGapService {
  
  // Ordinal mapping for difference calculations
  private readonly levelWeights: Record<CompetencyLevel, number> = {
    AWARENESS: 1,
    KNOWLEDGE: 2,
    SKILLED: 3,
    EXPERT: 4
  };

  /**
   * Calculates the differential gap between a person's current performance
   * and the expected baseline.
   */
  public calculateGap(current: CompetencyLevel | null | undefined, required: CompetencyLevel): GapCalculationResult {
    if (!current) {
      return {
        numericGap: -this.levelWeights[required],
        gapStatus: GapStatus.NOT_ASSESSED,
        recommendedAction: 'Requires immediate baseline assessment.'
      };
    }

    const currentWeight = this.levelWeights[current];
    const requiredWeight = this.levelWeights[required];
    const gap = currentWeight - requiredWeight;

    if (gap >= 0) {
      return {
        numericGap: gap,
        gapStatus: GapStatus.NO_GAP,
        recommendedAction: gap > 0 ? 'Exceeds expectations. Consider for mentoring roles.' : 'Meets expectations.'
      };
    }

    if (gap === -1) {
      return {
        numericGap: gap,
        gapStatus: GapStatus.MINOR_GAP,
        recommendedAction: 'Requires targeted upskilling or on-the-job coaching.'
      };
    }

    // gap <= -2
    return {
      numericGap: gap,
      gapStatus: GapStatus.MAJOR_GAP,
      recommendedAction: 'Requires formal training intervention immediately.'
    };
  }
}
