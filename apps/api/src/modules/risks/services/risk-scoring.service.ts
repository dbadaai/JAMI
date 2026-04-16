import { Injectable } from '@nestjs/common';
import { RiskBand } from '@prisma/client';

export interface RiskScoreResult {
  inherentRiskScore: number;
  inherentBand: RiskBand;
  residualRiskScore: number | null;
  residualBand: RiskBand | null;
}

@Injectable()
export class RiskScoringService {
  calculateScores(
    likelihood: number,
    impact: number,
    resLikelihood?: number,
    resImpact?: number,
  ): RiskScoreResult {
    // Validate inputs
    const lScore = this.clamp(likelihood, 1, 5);
    const iScore = this.clamp(impact, 1, 5);

    const inherentRiskScore = lScore * iScore;
    const inherentBand = this.mapBand(inherentRiskScore);

    let residualRiskScore: number | null = null;
    let residualBand: RiskBand | null = null;

    if (resLikelihood && resImpact) {
      const rlScore = this.clamp(resLikelihood, 1, 5);
      const riScore = this.clamp(resImpact, 1, 5);
      residualRiskScore = rlScore * riScore;
      residualBand = this.mapBand(residualRiskScore);
    }

    return {
      inherentRiskScore,
      inherentBand,
      residualRiskScore,
      residualBand,
    };
  }

  private clamp(val: number, min: number, max: number): number {
    if (val < min) return min;
    if (val > max) return max;
    return val;
  }

  /*
   * map score bands:
   * 1-4 => LOW
   * 5-9 => MODERATE
   * 10-16 => HIGH
   * 17-25 => CRITICAL
   */
  private mapBand(score: number): RiskBand {
    if (score >= 17) return 'CRITICAL';
    if (score >= 10) return 'HIGH';
    if (score >= 5) return 'MODERATE';
    return 'LOW';
  }
}
