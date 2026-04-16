import { Injectable } from '@nestjs/common';
import { DirectionType, StatusColor } from '@prisma/client';

export interface KpiCalculationResult {
  varianceValue: number;
  variancePercent: number;
  statusColor: StatusColor;
}

@Injectable()
export class KpiCalculationService {
  /**
   * Calculates KPI performance based on actual vs target values and directionality.
   * Logic mapping:
   * - HIGHER_IS_BETTER: 
   *   - actual >= target -> GREEN
   *   - actual < target AND actual >= warning -> AMBER
   *   - actual < warning -> RED
   * - LOWER_IS_BETTER: 
   *   - actual <= target -> GREEN
   *   - actual > target AND actual <= warning -> AMBER
   *   - actual > warning -> RED
   * - EXACT_MATCH: 
   *   - actual == target -> GREEN
   *   - actual != target -> RED
   */
  calculatePerformance(
    actual: number,
    target: number,
    direction: DirectionType,
    warningThreshold?: number | null,
    criticalThreshold?: number | null,
  ): KpiCalculationResult {
    const varianceValue = actual - target;
    const variancePercent = target === 0 ? 0 : (varianceValue / Math.abs(target)) * 100;

    let statusColor: StatusColor = StatusColor.GRAY;

    switch (direction) {
      case DirectionType.HIGHER_IS_BETTER:
        if (actual >= target) {
          statusColor = StatusColor.GREEN;
        } else if (warningThreshold !== undefined && warningThreshold !== null && actual >= warningThreshold) {
          statusColor = StatusColor.AMBER;
        } else {
          statusColor = StatusColor.RED;
        }
        break;

      case DirectionType.LOWER_IS_BETTER:
        if (actual <= target) {
          statusColor = StatusColor.GREEN;
        } else if (warningThreshold !== undefined && warningThreshold !== null && actual <= warningThreshold) {
          statusColor = StatusColor.AMBER;
        } else {
          statusColor = StatusColor.RED;
        }
        break;

      case DirectionType.EXACT_MATCH:
        // Strict binary matching as per decision #2
        statusColor = actual === target ? StatusColor.GREEN : StatusColor.RED;
        break;

      case DirectionType.RANGE_BASED:
        // Placeholder for advanced range logic if needed later
        // For MVP, we treat it like EXACT_MATCH or handle with thresholds
        if (criticalThreshold !== undefined && criticalThreshold !== null && warningThreshold !== undefined && warningThreshold !== null) {
          if (actual >= warningThreshold && actual <= criticalThreshold) {
            statusColor = StatusColor.GREEN;
          } else {
            statusColor = StatusColor.RED;
          }
        } else {
          statusColor = StatusColor.GRAY;
        }
        break;

      default:
        statusColor = StatusColor.GRAY;
        break;
    }

    return {
      varianceValue,
      variancePercent,
      statusColor,
    };
  }
}
