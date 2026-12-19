import { GOVERNORATES, PROBLEMS, SECTORS, SOLUTIONS } from "../data/database";
import { SimulationInput, SimulationResult, YearlyPoint } from "../types/platform";

/**
 * Dynamic Future Development Simulation Engine.
 * Models:
 *  - Baseline score derived from selected governorate + sector metric
 *  - Diminishing returns from investment level via saturation curve: 1 - exp(-k * I)
 *  - Multi-solution synergy discount (overlapping interventions do not stack infinitely)
 *  - Logistic S-curve adoption trajectory across chosen duration (2026..2035)
 *
 * NOTE: All coefficients are illustrative modeling assumptions for educational comparison.
 */
export function runSimulation(input: SimulationInput): SimulationResult {
  const gov = GOVERNORATES.find((g) => g.id === input.governorateId) ?? GOVERNORATES[0];
  const sector = SECTORS.find((s) => s.id === input.sectorId) ?? SECTORS[0];
  const problem = PROBLEMS.find((p) => p.id === input.problemId) ?? PROBLEMS[0];

  const selectedSolutions = SOLUTIONS.filter((s) => input.solutionIds.includes(s.id));
  const activeSolutions =
    selectedSolutions.length > 0
      ? selectedSolutions
      : [SOLUTIONS.find((s) => s.sectorId === sector.id) ?? SOLUTIONS[0]];

  const baselineScore = gov.metrics[sector.metricKey];
  const investScale = Math.max(0.2, Math.min(2.0, input.investmentLevelPct / 100));
  const duration = Math.max(2, Math.min(10, Math.round(input.durationYears)));

  // Scale cost by governorate population relative to Ismailia pilot (~1.48M) softly
  const popFactor = Math.max(0.65, Math.min(2.2, Math.pow(gov.populationThousandsEst / 1480, 0.35)));

  // Sum base costs and apply slight economy-of-scale bundle discount (up to 10%)
  const rawBaseCost = activeSolutions.reduce((acc, s) => acc + s.baseCostMEgp, 0);
  const bundleEfficiency = activeSolutions.length > 1 ? Math.max(0.9, 1 - (activeSolutions.length - 1) * 0.04) : 1;
  const estimatedCostMEgp = Math.round(rawBaseCost * popFactor * investScale * bundleEfficiency);

  // Diminishing returns curve for investment intensity
  // At 100% investment (1.0), investmentFactor ~ 0.78; at 200%, ~ 0.96; at 20%, ~ 0.28
  const investmentFactor = 1 - Math.exp(-1.55 * investScale);

  // Problem severity creates higher headroom when baseline is low
  const headroom = Math.max(6, 97 - baselineScore);

  // Diminishing stacking for multiple solutions
  const combinedRawGain = activeSolutions
    .sort((a, b) => b.maxImpactPoints - a.maxImpactPoints)
    .reduce((acc, sol, idx) => acc + sol.maxImpactPoints * Math.pow(0.76, idx), 0);

  // Time readiness penalty if chosen horizon is shorter than average lag
  const avgLag =
    activeSolutions.reduce((acc, s) => acc + s.implementationLagYears, 0) / activeSolutions.length;
  const timeFactor = Math.min(1.06, Math.max(0.48, duration / (avgLag * 2.15)));

  // Problem match bonus when solutions specifically address selected problem
  const matchRatio =
    activeSolutions.filter((s) => s.problemIds.includes(problem.id)).length / activeSolutions.length;
  const alignmentFactor = 0.78 + matchRatio * 0.27;

  const rawDelta = combinedRawGain * investmentFactor * timeFactor * alignmentFactor;
  const deltaPoints = Math.min(headroom, Math.round(rawDelta * 10) / 10);
  const projectedScore = Math.min(97, Math.round((baselineScore + deltaPoints) * 10) / 10);
  const improvementPct = Math.round((deltaPoints / Math.max(1, baselineScore)) * 1000) / 10;

  // Water savings & emissions reduction (bounded realistically)
  const rawWaterSaved = activeSolutions.reduce((acc, s) => acc + s.waterSavedPct, 0);
  const waterSavedPct = Math.min(
    55,
    Math.round(rawWaterSaved * investmentFactor * (0.65 + timeFactor * 0.35) * 10) / 10
  );

  const rawEmissionsCut = activeSolutions.reduce((acc, s) => acc + s.emissionsCutPct, 0);
  const emissionsCutPct = Math.min(
    62,
    Math.round(rawEmissionsCut * investmentFactor * (0.62 + timeFactor * 0.38) * 10) / 10
  );

  // Jobs estimate scaled smoothly
  const rawJobs = activeSolutions.reduce((acc, s) => acc + s.jobsEstimateBase, 0);
  const estimatedJobs = Math.round(rawJobs * popFactor * Math.pow(investScale, 0.78));

  // Environmental, Economic, Social impact indices (0..100)
  const avgEnv = activeSolutions.reduce((a, s) => a + s.envWeight, 0) / activeSolutions.length;
  const avgEcon = activeSolutions.reduce((a, s) => a + s.econWeight, 0) / activeSolutions.length;
  const avgSoc = activeSolutions.reduce((a, s) => a + s.socWeight, 0) / activeSolutions.length;

  const intensityBase = 32 + deltaPoints * 1.45;
  const environmentalImpact = Math.min(98, Math.round(intensityBase * (0.72 + avgEnv * 0.42)));
  const economicImpact = Math.min(98, Math.round(intensityBase * (0.7 + avgEcon * 0.44)));
  const socialImpact = Math.min(98, Math.round(intensityBase * (0.7 + avgSoc * 0.44)));

  // Payback horizon heuristic (years)
  const annualBenefitValue = Math.max(12, deltaPoints * 11.5 * popFactor * (0.8 + avgEcon * 0.4));
  const estimatedPaybackYears = Math.round((estimatedCostMEgp / annualBenefitValue) * 10) / 10;

  const costEfficiencyRatio =
    estimatedCostMEgp > 0 ? Math.round((deltaPoints / (estimatedCostMEgp / 100)) * 10) / 10 : 0;

  // Build year-by-year trajectory from 2026 to 2035
  const startYear = 2026;
  const endYear = 2035;
  const trajectory: YearlyPoint[] = [];

  for (let year = startYear; year <= endYear; year++) {
    const t = year - startYear;
    // Slight baseline drift without intervention (minor stagnation / pressure)
    const baselineAtYear = Math.max(15, Math.min(95, baselineScore - t * 0.25 + (t * 0.12)));
    // Logistic S-curve adoption reaching ~100% by `duration` years
    const progressRatio = t === 0 ? 0 : Math.min(1, t / duration);
    const sCurve = 1 / (1 + Math.exp(-7.2 * (progressRatio - 0.46)));
    const normalizedS =
      t === 0 ? 0 : Math.max(0, (sCurve - 1 / (1 + Math.exp(7.2 * 0.46))) / (1 / (1 + Math.exp(-7.2 * 0.54)) - 1 / (1 + Math.exp(7.2 * 0.46))));

    const postImplementationGain =
      t <= duration ? deltaPoints * normalizedS : deltaPoints + (t - duration) * 0.35;

    const projectedAtYear = Math.min(98, Math.round((baselineAtYear + postImplementationGain) * 10) / 10);
    const cumulativeCost = Math.round(estimatedCostMEgp * Math.min(1, t / duration));

    const emissionsIndex = Math.max(
      32,
      Math.round((100 - emissionsCutPct * normalizedS) * 10) / 10
    );
    const waterDemandIndex = Math.max(
      38,
      Math.round((100 - waterSavedPct * normalizedS) * 10) / 10
    );

    trajectory.push({
      year,
      baseline: Math.round(baselineAtYear * 10) / 10,
      projected: projectedAtYear,
      cumulativeCost,
      emissionsIndex,
      waterDemandIndex,
    });
  }

  return {
    input,
    governorateName: gov.name,
    sectorName: sector.name,
    problemName: problem.title,
    solutionNames: activeSolutions.map((s) => s.title),
    baselineScore,
    projectedScore,
    deltaPoints,
    improvementPct,
    estimatedCostMEgp,
    estimatedPaybackYears,
    waterSavedPct,
    emissionsCutPct,
    estimatedJobs,
    environmentalImpact,
    economicImpact,
    socialImpact,
    costEfficiencyRatio,
    trajectory,
    assumptionsNote: {
      ar: `نموذج افتراضي لمنحنى تبني لوجستي خلال ${duration} سنوات بمستوى تمويل ${input.investmentLevelPct}%، مع تطبيق قانون تناقص العائد الحدي. الأرقام غير رسمية وتهدف للمقارنة بين السيناريوهات.`,
      en: `Illustrative logistic S-curve adoption over ${duration} years at ${input.investmentLevelPct}% funding intensity with diminishing marginal returns. Figures are non-official scenario comparisons.`,
    },
  };
}
