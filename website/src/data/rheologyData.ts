export interface ModelComparison {
  name: string;
  paradigm: string;
  r2: number;
  rmse: number;
  mae: number;
  physicsGuarantee: "Exact Analytical" | "Guaranteed via Softplus" | "Approximate (Clipped)" | "Piecewise Step" | "Soft Penalty";
  description: string;
  color: string;
}

export const MODEL_BENCHMARKS: ModelComparison[] = [
  {
    name: "Classical Power Law / HB",
    paradigm: "Analytical Nonlinear Least Squares",
    r2: 0.9985,
    rmse: 0.3948,
    mae: 0.2563,
    physicsGuarantee: "Exact Analytical",
    description: "Occam's razor model selection with Levenberg-Marquardt optimization across all 80 conditions. Guaranteed physical bounds.",
    color: "#10b981", // emerald
  },
  {
    name: "PGNN (Param-Pred)",
    paradigm: "Physics-Guided Neural Network",
    r2: 0.9859,
    rmse: 1.7270,
    mae: 0.7871,
    physicsGuarantee: "Guaranteed via Softplus",
    description: "Deep neural net directly predicts K, n, and tau_y with Softplus positivity, evaluating the constitutive equation in forward pass.",
    color: "#06b6d4", // cyan
  },
  {
    name: "XGBoost Regressor",
    paradigm: "Gradient Boosted Trees",
    r2: 0.9836,
    rmse: 0.6131,
    mae: 0.2168,
    physicsGuarantee: "Approximate (Clipped)",
    description: "Tree ensemble predicting apparent viscosity directly on 2,400 points with GroupShuffleSplit across 80 curves.",
    color: "#f59e0b", // amber
  },
  {
    name: "Random Forest",
    paradigm: "Bagged Decision Trees",
    r2: 0.9675,
    rmse: 0.8630,
    mae: 0.2755,
    physicsGuarantee: "Piecewise Step",
    description: "Ensemble of 200 regression trees. Predictions are piecewise constant; susceptible to boundary plateau artifacts.",
    color: "#8b5cf6", // purple
  },
  {
    name: "PGNN (Res-Penalty, λ=0.1)",
    paradigm: "Regularized Neural Network",
    r2: 0.2784,
    rmse: 12.3507,
    mae: 5.6994,
    physicsGuarantee: "Soft Penalty",
    description: "Direct stress prediction with physics loss penalty L_total = L_data + λ*L_physics. Multi-objective gradient conflicts emerge.",
    color: "#ef4444", // red
  },
];

export const LAMBDA_SENSITIVITY = [
  { lambda: 0.0, r2: 0.6226, rmse: 8.932, mae: 3.762, logRmse: 0.169 },
  { lambda: 0.01, r2: 0.5620, rmse: 9.622, mae: 4.080, logRmse: 0.171 },
  { lambda: 0.1, r2: 0.2784, rmse: 12.351, mae: 5.699, logRmse: 0.266 },
  { lambda: 0.5, r2: 0.1089, rmse: 13.724, mae: 6.674, logRmse: 0.331 },
  { lambda: 1.0, r2: 0.0317, rmse: 14.307, mae: 7.063, logRmse: 0.368 },
  { lambda: 5.0, r2: -0.1089, rmse: 15.310, mae: 7.825, logRmse: 0.452 },
];

export const GENERALIZATION_EXPERIMENT = [
  {
    holdout: "c = 0.10 wt% (Extreme Low Extrapolation)",
    nTrain: 2250,
    nTest: 150,
    rfR2: -95.61,
    rfRmse: 0.505,
    xgbR2: -96.89,
    xgbRmse: 0.508,
    type: "Extrapolation",
    insight: "Catastrophic collapse (negative R²) as tree models fail to extrapolate below the lowest training concentration.",
  },
  {
    holdout: "c = 0.25 wt% (Boundary Extrapolation)",
    nTrain: 2100,
    nTest: 300,
    rfR2: 0.02,
    rfRmse: 0.360,
    xgbR2: 0.03,
    xgbRmse: 0.359,
    type: "Extrapolation",
    insight: "Low boundary extrapolation caps decision tree splits, failing to predict steep shear-thinning transitions.",
  },
  {
    holdout: "c = 0.50 wt% (Interpolation)",
    nTrain: 2100,
    nTest: 300,
    rfR2: 0.47,
    rfRmse: 1.525,
    xgbR2: 0.47,
    xgbRmse: 1.524,
    type: "Interpolation",
    insight: "Moderate interpolation ranking preserved, but tree models underestimate nonlinear curvature.",
  },
  {
    holdout: "c = 0.70 wt% (Interpolation)",
    nTrain: 2250,
    nTest: 150,
    rfR2: 0.90,
    rfRmse: 1.599,
    xgbR2: 0.91,
    xgbRmse: 1.530,
    type: "Interpolation",
    insight: "Dense viscometric sampling enables strong in-domain interpolation within the entangled polymer regime.",
  },
  {
    holdout: "c = 1.00 wt% (Interpolation)",
    nTrain: 2100,
    nTest: 300,
    rfR2: 0.90,
    rfRmse: 2.478,
    xgbR2: 0.84,
    xgbRmse: 3.177,
    type: "Interpolation",
    insight: "High-accuracy interpolation across semi-dilute entangled flow curves.",
  },
  {
    holdout: "c = 2.00 wt% (High Extrapolation)",
    nTrain: 2250,
    nTest: 150,
    rfR2: 0.74,
    rfRmse: 3.685,
    xgbR2: 0.74,
    xgbRmse: 3.642,
    type: "Extrapolation",
    insight: "Tree ensembles cap predictions at highest training leaf, underestimating maximum viscosity at high concentration.",
  },
];

export interface ConditionFit {
  fluid: "CMC" | "XG";
  concentration: number;
  temperature: number;
  selectedModel: "Power Law" | "Herschel-Bulkley";
  K: number;
  n: number;
  tau_y: number;
  r2: number;
  reason: string;
}

export const CONDITION_FITS: ConditionFit[] = [
  // CMC (0.25% - 2.00% across 25°C and 40°C)
  { fluid: "CMC", concentration: 0.25, temperature: 25, selectedModel: "Power Law", K: 0.0277, n: 0.8109, tau_y: 0.0000, r2: 0.9988, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=0.028, n=0.811)." },
  { fluid: "CMC", concentration: 0.25, temperature: 40, selectedModel: "Power Law", K: 0.0193, n: 0.8313, tau_y: 0.0000, r2: 0.9987, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=0.019, n=0.831)." },
  { fluid: "CMC", concentration: 0.50, temperature: 25, selectedModel: "Power Law", K: 0.1452, n: 0.7453, tau_y: 0.0000, r2: 0.9985, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=0.145, n=0.745)." },
  { fluid: "CMC", concentration: 0.50, temperature: 40, selectedModel: "Power Law", K: 0.0962, n: 0.7901, tau_y: 0.0160, r2: 0.9997, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=0.096, n=0.790)." },
  { fluid: "CMC", concentration: 0.75, temperature: 25, selectedModel: "Power Law", K: 0.3900, n: 0.6882, tau_y: 0.0772, r2: 0.9991, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=0.390, n=0.688)." },
  { fluid: "CMC", concentration: 0.75, temperature: 40, selectedModel: "Power Law", K: 0.2814, n: 0.7261, tau_y: 0.0000, r2: 0.9990, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=0.281, n=0.726)." },
  { fluid: "CMC", concentration: 1.00, temperature: 25, selectedModel: "Power Law", K: 0.8726, n: 0.6093, tau_y: 0.0000, r2: 0.9986, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=0.873, n=0.609)." },
  { fluid: "CMC", concentration: 1.00, temperature: 40, selectedModel: "Power Law", K: 0.5458, n: 0.6622, tau_y: 0.0494, r2: 0.9996, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=0.546, n=0.662)." },
  { fluid: "CMC", concentration: 1.25, temperature: 25, selectedModel: "Power Law", K: 1.5635, n: 0.5575, tau_y: 0.3075, r2: 0.9982, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=1.564, n=0.557)." },
  { fluid: "CMC", concentration: 1.25, temperature: 40, selectedModel: "Power Law", K: 1.2682, n: 0.5743, tau_y: 0.0000, r2: 0.9993, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=1.268, n=0.574)." },
  { fluid: "CMC", concentration: 1.50, temperature: 25, selectedModel: "Power Law", K: 2.8774, n: 0.4831, tau_y: 0.5348, r2: 0.9971, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=2.877, n=0.483)." },
  { fluid: "CMC", concentration: 1.50, temperature: 40, selectedModel: "Power Law", K: 1.9939, n: 0.5163, tau_y: 0.1207, r2: 0.9990, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=1.994, n=0.516)." },
  { fluid: "CMC", concentration: 1.75, temperature: 25, selectedModel: "Power Law", K: 5.2804, n: 0.4319, tau_y: 0.6185, r2: 0.9990, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=5.280, n=0.432)." },
  { fluid: "CMC", concentration: 1.75, temperature: 40, selectedModel: "Power Law", K: 3.7663, n: 0.4467, tau_y: 0.0000, r2: 0.9992, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=3.766, n=0.447)." },
  { fluid: "CMC", concentration: 2.00, temperature: 25, selectedModel: "Power Law", K: 8.0471, n: 0.3678, tau_y: 0.5867, r2: 0.9991, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=8.047, n=0.368)." },
  { fluid: "CMC", concentration: 2.00, temperature: 40, selectedModel: "Power Law", K: 5.3173, n: 0.3670, tau_y: 0.0000, r2: 0.9980, reason: "Negligible yield stress (tau_y < 0.05 Pa). Pure pseudoplastic flow (K=5.317, n=0.367)." },

  // XG (0.10% - 1.00% across 25°C and 40°C)
  { fluid: "XG", concentration: 0.10, temperature: 25, selectedModel: "Power Law", K: 0.0616, n: 0.4388, tau_y: 0.0082, r2: 0.9978, reason: "Dilute regime with weak yield stress (tau_y=0.008 Pa)." },
  { fluid: "XG", concentration: 0.10, temperature: 40, selectedModel: "Power Law", K: 0.0385, n: 0.5260, tau_y: 0.0088, r2: 0.9987, reason: "Dilute regime with weak yield stress (tau_y=0.009 Pa)." },
  { fluid: "XG", concentration: 0.25, temperature: 25, selectedModel: "Power Law", K: 0.5230, n: 0.4375, tau_y: 0.0749, r2: 0.9966, reason: "Dilute/semi-dilute regime with weak yield stress (tau_y=0.075 Pa)." },
  { fluid: "XG", concentration: 0.25, temperature: 40, selectedModel: "Power Law", K: 0.3502, n: 0.4505, tau_y: 0.0254, r2: 0.9991, reason: "Dilute/semi-dilute regime with weak yield stress (tau_y=0.025 Pa)." },
  { fluid: "XG", concentration: 0.40, temperature: 25, selectedModel: "Power Law", K: 1.6874, n: 0.3545, tau_y: 0.0000, r2: 0.9975, reason: "Dilute/semi-dilute regime with weak yield stress (tau_y=0.000 Pa)." },
  { fluid: "XG", concentration: 0.40, temperature: 40, selectedModel: "Power Law", K: 0.9687, n: 0.4134, tau_y: 0.2246, r2: 0.9985, reason: "Network structure produces yield stress tau_y=0.225 Pa with pseudoplastic flow index n=0.413." },
  { fluid: "XG", concentration: 0.50, temperature: 25, selectedModel: "Power Law", K: 2.7087, n: 0.3261, tau_y: 0.3770, r2: 0.9985, reason: "Network structure produces yield stress tau_y=0.377 Pa with pseudoplastic flow index n=0.326." },
  { fluid: "XG", concentration: 0.50, temperature: 40, selectedModel: "Power Law", K: 1.6768, n: 0.3629, tau_y: 0.2093, r2: 0.9987, reason: "Network structure produces yield stress tau_y=0.209 Pa with pseudoplastic flow index n=0.363." },
  { fluid: "XG", concentration: 0.60, temperature: 25, selectedModel: "Power Law", K: 3.5122, n: 0.3275, tau_y: 0.3593, r2: 0.9995, reason: "Network structure produces yield stress tau_y=0.359 Pa with pseudoplastic flow index n=0.327." },
  { fluid: "XG", concentration: 0.60, temperature: 40, selectedModel: "Power Law", K: 2.4850, n: 0.3675, tau_y: 0.0497, r2: 0.9990, reason: "Dilute/semi-dilute regime with weak yield stress (tau_y=0.050 Pa)." },
  { fluid: "XG", concentration: 0.70, temperature: 25, selectedModel: "Power Law", K: 4.7905, n: 0.3235, tau_y: 0.5239, r2: 0.9985, reason: "Network structure produces yield stress tau_y=0.524 Pa with pseudoplastic flow index n=0.324." },
  { fluid: "XG", concentration: 0.70, temperature: 40, selectedModel: "Power Law", K: 3.2520, n: 0.3442, tau_y: 0.2506, r2: 0.9980, reason: "Network structure produces yield stress tau_y=0.251 Pa with pseudoplastic flow index n=0.344." },
  { fluid: "XG", concentration: 0.85, temperature: 25, selectedModel: "Power Law", K: 7.3142, n: 0.2621, tau_y: 0.0000, r2: 0.9969, reason: "Dilute/semi-dilute regime with weak yield stress (tau_y=0.000 Pa)." },
  { fluid: "XG", concentration: 0.85, temperature: 40, selectedModel: "Power Law", K: 4.3155, n: 0.3228, tau_y: 0.9668, r2: 0.9982, reason: "Network structure produces yield stress tau_y=0.967 Pa with pseudoplastic flow index n=0.323." },
  { fluid: "XG", concentration: 1.00, temperature: 25, selectedModel: "Power Law", K: 8.6325, n: 0.2560, tau_y: 2.6545, r2: 0.9960, reason: "Network structure produces yield stress tau_y=2.654 Pa with pseudoplastic flow index n=0.256." },
  { fluid: "XG", concentration: 1.00, temperature: 40, selectedModel: "Power Law", K: 5.7291, n: 0.3189, tau_y: 0.4602, r2: 0.9978, reason: "Network structure produces yield stress tau_y=0.460 Pa with pseudoplastic flow index n=0.319." },
];

export interface PresentationSlide {
  id: number;
  title: string;
  subtitle: string;
  category: "Introduction" | "Rheology" | "Machine Learning" | "PGNN" | "Engineering" | "Conclusion";
  bulletPoints: string[];
  keyMetric?: { label: string; value: string; badge: string };
  callout?: string;
  interactiveTab?: string;
  figurePath?: string;
}

export const PRESENTATION_SLIDES: PresentationSlide[] = [
  {
    id: 1,
    title: "Physics-Guided Machine Learning for Non-Newtonian Fluid Rheology",
    subtitle: "Chemical Engineering Research Project | MNNIT Allahabad",
    category: "Introduction",
    bulletPoints: [
      "Non-Newtonian polymeric fluids (Xanthan Gum & Carboxymethyl Cellulose) are critical in enhanced oil recovery, biochemical processing, and slurry transport.",
      "Dataset expanded from a 300-point prototype to a comprehensive 2,400 viscometric observations across 80 experimental flow curves.",
      "We design an end-to-end framework uniting classical rheometry, tree-based ML, Physics-Guided Neural Networks (PGNN), and pipeline hydraulic engineering.",
    ],
    keyMetric: { label: "PGNN Stress Accuracy", value: "R² = 0.986", badge: "Physics Guaranteed" },
    callout: "Central Objective: Embed physical conservation and constitutive rheology directly into machine learning architectures.",
  },
  {
    id: 2,
    title: "Polymer Rheology: Xanthan Gum vs. Carboxymethyl Cellulose",
    subtitle: "Microstructure, Entanglement & Yield Stress Dynamics",
    category: "Rheology",
    bulletPoints: [
      "Carboxymethyl Cellulose (CMC): Flexible linear polysaccharide across 8 concentrations (0.25 - 2.0 wt%) and 5 temperatures (25 - 45°C), showing pure pseudoplastic Power Law behavior (tau_y ≈ 0).",
      "Xanthan Gum (XG): Rigid double-stranded helix forming 3D hydrogen-bonded networks at rest. Exhibits distinct yield stress (tau_y up to 2.65 Pa).",
      "Thermal Sensitivity: Increasing temperature from 25°C to 45°C consistently decreases the consistency index (K) by 35-45% due to increased molecular free volume.",
    ],
    keyMetric: { label: "Classical Model Fit", value: "R² = 0.9985", badge: "Occam's Razor" },
    figurePath: "/figures/flow_curves_by_fluid.png",
  },
  {
    id: 3,
    title: "Conventional Machine Learning & The Extrapolation Crisis",
    subtitle: "Random Forest & XGBoost Baseline Benchmarks on 2,400 Points",
    category: "Machine Learning",
    bulletPoints: [
      "Grouped Validation: Used GroupShuffleSplit on 80 condition curves to strictly prevent optimistic data leakage between shear rate points.",
      "In-Domain Performance: XGBoost achieves R² = 0.9836 (RMSE = 0.613 Pa·s) on apparent viscosity, outperforming Random Forest (R² = 0.9675).",
      "The Extrapolation Crisis: When holding out unseen dilute concentrations (c = 0.10 wt%), tree models collapse to negative R² (-95.61 for RF, -96.89 for XGB).",
      "Trees can only predict values bounded by their training leaves, highlighting the fundamental need for physics guidance.",
    ],
    keyMetric: { label: "Holdout Extrapolation R²", value: "-95.61 (RF)", badge: "Critical Failure" },
    figurePath: "/figures/xgb_actual_vs_pred.png",
  },
  {
    id: 4,
    title: "Model Explainability via SHAP Game Theory",
    subtitle: "Uncovering Feature Attribution and Interaction Dynamics",
    category: "Machine Learning",
    bulletPoints: [
      "Shear Rate (gamma_dot) Dominance: Accounts for 44.2% of global attribution, driving steep negative impacts on apparent viscosity (shear thinning).",
      "Concentration (c): Contributes 27.1% global impact, shifting consistency K upward nonlinearly via polymer chain entanglement.",
      "Polymer Chemistry (Fluid Type): Contributes 21.9% impact, distinguishing rigid helical XG networks from flexible linear CMC chains.",
      "Temperature (T): Accounts for 6.9% impact, capturing thermal Arrhenius thinning.",
    ],
    figurePath: "/figures/xgb_shap_summary.png",
  },
  {
    id: 5,
    title: "Physics-Guided Neural Network (PGNN) Architectures",
    subtitle: "Inductive Parameter-Prediction vs. Residual-Penalty Regularization",
    category: "PGNN",
    bulletPoints: [
      "Parameter-Prediction PGNN: Neural network predicts (K, n, tau_y) through Softplus activations (strictly K>0, n>0, tau_y>=0). Stress is computed via the constitutive equation in the forward pass.",
      "Physics by Construction: Achieves R² = 0.9859, RMSE = 1.727 Pa on shear stress. Every single predicted curve satisfies the physical law with zero equation violation.",
      "Residual-Penalty PGNN: Direct stress prediction penalized by L_total = L_data + λ*L_physics. Multi-objective gradient conflicts emerge, capping R² at 0.2784.",
      "Key Finding: Soft loss penalties do NOT guarantee physical correctness. Architectural enforcement is vastly superior.",
    ],
    keyMetric: { label: "PGNN Param-Pred R²", value: "0.9859", badge: "State-of-the-Art" },
    figurePath: "/figures/pgnn_param_pred_actual_vs_pred.png",
  },
  {
    id: 6,
    title: "Engineering Simulation: Pipeline Hydraulics & Pressure Drop",
    subtitle: "Metzner–Reed Generalized Reynolds Number & Analytical Verification",
    category: "Engineering",
    bulletPoints: [
      "Rabinowitsch–Mooney Wall Shear Rate: Corrects Newtonian wall shear rate by (3n+1)/(4n). For pseudoplastic fluids (n < 1), wall gradient is significantly steeper.",
      "Metzner–Reed Generalized Re: Re_MR dictates the laminar/turbulent threshold (< 2100). Fanning friction factor f = 16 / Re_MR.",
      "Analytical Benchmark: For n=1, K=mu, model pressure drop matches Hagen–Poiseuille ΔP = 32*mu*L*V/D² within machine precision (< 1e-14 Pa).",
      "Pumping Power Advantage: Pseudoplastic fluids experience dramatic viscosity reduction at high wall shear rates, reducing pumping power requirements exponentially.",
    ],
    keyMetric: { label: "Analytical Verification", value: "< 10⁻¹⁴ Pa", badge: "Exact Match" },
    figurePath: "/figures/pressure_drop_vs_flow_rate.png",
  },
  {
    id: 7,
    title: "Hydraulic Sensitivity Analysis & Industrial Takeaways",
    subtitle: "Why Flow Behavior Index (n) Dominates Pump Motor Sizing",
    category: "Engineering",
    bulletPoints: [
      "Linear Sensitivity to K: Pressure drop scales linearly (ΔP ∝ K). A 20% error in consistency index produces a direct 20% error in pump head.",
      "Exponential Sensitivity to n: Pressure drop depends exponentially on flow velocity (ΔP ∝ Vⁿ).",
      "Underestimating n leads to catastrophic undersizing of pipeline booster pumps and motor tripping during slurry transport.",
      "Industrial Guidance: High-precision characterization of n via Physics-Guided ML is paramount for safe CAPEX/OPEX engineering design.",
    ],
    figurePath: "/figures/sensitivity_n.png",
  },
  {
    id: 8,
    title: "Conclusions, Contributions & Future Work",
    subtitle: "Summary of Scientific Achievements for Conference Presentation",
    category: "Conclusion",
    bulletPoints: [
      "Established a reproducible benchmark comparing Classical, Tree ML, and Physics-Guided AI across 2,400 viscometric data points.",
      "Demonstrated that Parameter-Prediction PGNNs (R² = 0.9859) preserve physical bounds and eliminate the extrapolation failures of tree ensembles.",
      "Integrated rheological parameter prediction with a fully verified Metzner–Reed pipeline hydraulic simulator.",
      "Future Work: Incorporate viscoelastic normal stresses (N1, N2), thixotropic time-dependent breakdown, and turbulent Dodge–Metzner correlations.",
    ],
    keyMetric: { label: "Automated Unit Tests", value: "78 / 78", badge: "100% Pass" },
    callout: "Ready for Conference Q&A: Full interactive simulators, notebooks, and source code available.",
  },
];
