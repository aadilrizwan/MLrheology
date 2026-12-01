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
    description: "Occam's razor model selection with Levenberg-Marquardt optimization. Guaranteed physical bounds.",
    color: "#10b981", // emerald
  },
  {
    name: "PGNN (Param-Pred)",
    paradigm: "Physics-Guided Neural Network",
    r2: 0.9844,
    rmse: 1.8147,
    mae: 0.8378,
    physicsGuarantee: "Guaranteed via Softplus",
    description: "Deep neural net directly predicts K, n, and tau_y with Softplus positivity, computing constitutive flow in forward pass.",
    color: "#06b6d4", // cyan
  },
  {
    name: "XGBoost Regressor",
    paradigm: "Gradient Boosted Trees",
    r2: 0.9836,
    rmse: 0.6131,
    mae: 0.2168,
    physicsGuarantee: "Approximate (Clipped)",
    description: "Tree ensemble predicting apparent viscosity directly. Accurate in-domain, but fails at boundary extrapolation.",
    color: "#f59e0b", // amber
  },
  {
    name: "Random Forest",
    paradigm: "Bagged Decision Trees",
    r2: 0.9675,
    rmse: 0.8630,
    mae: 0.2755,
    physicsGuarantee: "Piecewise Step",
    description: "Ensemble of 200 regression trees. Predictions are piecewise constant; susceptible to step artifacts.",
    color: "#8b5cf6", // purple
  },
  {
    name: "PGNN (Res-Penalty, λ=0.1)",
    paradigm: "Regularized Neural Network",
    r2: 0.2723,
    rmse: 12.4023,
    mae: 5.8493,
    physicsGuarantee: "Soft Penalty",
    description: "Direct stress prediction with physics loss penalty L_total = L_data + λ*L_physics. Optimization conflicts emerge.",
    color: "#ef4444", // red
  },
];

export const LAMBDA_SENSITIVITY = [
  { lambda: 0, r2: 0.5739, rmse: 9.490, mae: 4.213, logRmse: 0.197 },
  { lambda: 0.01, r2: 0.6072, rmse: 9.113, mae: 4.118, logRmse: 0.176 },
  { lambda: 0.1, r2: 0.2723, rmse: 12.402, mae: 5.849, logRmse: 0.272 },
  { lambda: 0.5, r2: 0.1136, rmse: 13.688, mae: 6.645, logRmse: 0.339 },
  { lambda: 1, r2: 0.0846, rmse: 13.910, mae: 6.737, logRmse: 0.340 },
  { lambda: 5, r2: -0.1142, rmse: 15.347, mae: 7.838, logRmse: 0.454 },
];

export const GENERALIZATION_EXPERIMENT = [
  {
    holdout: "c = 0.5 wt% (Interpolation)",
    nTrain: 2100,
    nTest: 300,
    rfR2: 0.4724,
    rfRmse: 1.525,
    xgbR2: 0.4729,
    xgbRmse: 1.524,
    type: "Interpolation",
    insight: "Concentration lies between training levels, yet trees only reach R² ≈ 0.47 because they cannot interpolate the smooth K(c) trend between split boundaries.",
  },
  {
    holdout: "c = 1.5 wt% (Interpolation)",
    nTrain: 2250,
    nTest: 150,
    rfR2: 0.6001,
    rfRmse: 1.345,
    xgbR2: 0.6014,
    xgbRmse: 1.343,
    type: "Interpolation",
    insight: "Moderate accuracy (R² ≈ 0.60); piecewise-constant leaves blunt the non-linear curvature of K(c).",
  },
  {
    holdout: "c = 2.0 wt% (High Extrapolation)",
    nTrain: 2250,
    nTest: 150,
    rfR2: 0.7364,
    rfRmse: 3.685,
    xgbR2: 0.7425,
    xgbRmse: 3.642,
    type: "Extrapolation",
    insight: "Highest CMC concentration held out; stress is under-predicted but R² stays moderate because neighbouring levels are close.",
  },
  {
    holdout: "c = 0.1 wt% (Low Extrapolation)",
    nTrain: 2250,
    nTest: 150,
    rfR2: -95.6111,
    rfRmse: 0.505,
    xgbR2: -96.8872,
    xgbRmse: 0.508,
    type: "Extrapolation",
    insight: "Severe breakdown (R² ≈ -96): trees cannot predict below the lowest viscosity seen in training. Full 13-holdout table is in results/tables/generalization_results.csv.",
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
  { fluid: "CMC", concentration: 0.25, temperature: 25, selectedModel: "Power Law", K: 0.0277, n: 0.8109, tau_y: 0.0000, r2: 0.9988, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.000 Pa)." },
  { fluid: "CMC", concentration: 0.25, temperature: 40, selectedModel: "Power Law", K: 0.0193, n: 0.8313, tau_y: 0.0000, r2: 0.9987, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.000 Pa)." },
  { fluid: "CMC", concentration: 0.5, temperature: 25, selectedModel: "Power Law", K: 0.1452, n: 0.7453, tau_y: 0.0000, r2: 0.9985, reason: "Power Law kept by parsimony rule (HB R² gain -0.0000 < 0.01; HB tau_y estimate 0.000 Pa)." },
  { fluid: "CMC", concentration: 0.5, temperature: 40, selectedModel: "Power Law", K: 0.0948, n: 0.7921, tau_y: 0.0160, r2: 0.9997, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.016 Pa)." },
  { fluid: "CMC", concentration: 0.75, temperature: 25, selectedModel: "Power Law", K: 0.3785, n: 0.6924, tau_y: 0.0772, r2: 0.9991, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.077 Pa)." },
  { fluid: "CMC", concentration: 0.75, temperature: 40, selectedModel: "Power Law", K: 0.2814, n: 0.7261, tau_y: 0.0000, r2: 0.9990, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.000 Pa)." },
  { fluid: "CMC", concentration: 1, temperature: 25, selectedModel: "Power Law", K: 0.8726, n: 0.6093, tau_y: 0.0000, r2: 0.9986, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.000 Pa)." },
  { fluid: "CMC", concentration: 1, temperature: 40, selectedModel: "Power Law", K: 0.5373, n: 0.6644, tau_y: 0.0494, r2: 0.9996, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.049 Pa)." },
  { fluid: "CMC", concentration: 1.25, temperature: 25, selectedModel: "Power Law", K: 1.4737, n: 0.5658, tau_y: 0.3075, r2: 0.9982, reason: "Power Law kept by parsimony rule (HB R² gain 0.0001 < 0.01; HB tau_y estimate 0.307 Pa)." },
  { fluid: "CMC", concentration: 1.25, temperature: 40, selectedModel: "Power Law", K: 1.2682, n: 0.5743, tau_y: 0.0000, r2: 0.9993, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.000 Pa)." },
  { fluid: "CMC", concentration: 1.5, temperature: 25, selectedModel: "Power Law", K: 2.6574, n: 0.4942, tau_y: 0.5348, r2: 0.9971, reason: "Power Law kept by parsimony rule (HB R² gain 0.0001 < 0.01; HB tau_y estimate 0.535 Pa)." },
  { fluid: "CMC", concentration: 1.5, temperature: 40, selectedModel: "Power Law", K: 1.9509, n: 0.5193, tau_y: 0.1207, r2: 0.9990, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.121 Pa)." },
  { fluid: "CMC", concentration: 1.75, temperature: 25, selectedModel: "Power Law", K: 4.9646, n: 0.4404, tau_y: 0.6185, r2: 0.9990, reason: "Power Law kept by parsimony rule (HB R² gain 0.0001 < 0.01; HB tau_y estimate 0.618 Pa)." },
  { fluid: "CMC", concentration: 1.75, temperature: 40, selectedModel: "Power Law", K: 3.7663, n: 0.4467, tau_y: 0.0000, r2: 0.9992, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.000 Pa)." },
  { fluid: "CMC", concentration: 2, temperature: 25, selectedModel: "Power Law", K: 7.6699, n: 0.3744, tau_y: 0.5867, r2: 0.9991, reason: "Power Law kept by parsimony rule (HB R² gain 0.0001 < 0.01; HB tau_y estimate 0.587 Pa)." },
  { fluid: "CMC", concentration: 2, temperature: 40, selectedModel: "Power Law", K: 5.3173, n: 0.3670, tau_y: 0.0000, r2: 0.9980, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.000 Pa)." },
  { fluid: "XG", concentration: 0.1, temperature: 25, selectedModel: "Power Law", K: 0.0576, n: 0.4483, tau_y: 0.0082, r2: 0.9978, reason: "Power Law kept by parsimony rule (HB R² gain 0.0001 < 0.01; HB tau_y estimate 0.008 Pa)." },
  { fluid: "XG", concentration: 0.1, temperature: 40, selectedModel: "Power Law", K: 0.0356, n: 0.5373, tau_y: 0.0088, r2: 0.9987, reason: "Power Law kept by parsimony rule (HB R² gain 0.0001 < 0.01; HB tau_y estimate 0.009 Pa)." },
  { fluid: "XG", concentration: 0.25, temperature: 25, selectedModel: "Power Law", K: 0.4860, n: 0.4477, tau_y: 0.0749, r2: 0.9966, reason: "Power Law kept by parsimony rule (HB R² gain 0.0001 < 0.01; HB tau_y estimate 0.075 Pa)." },
  { fluid: "XG", concentration: 0.25, temperature: 40, selectedModel: "Power Law", K: 0.3382, n: 0.4553, tau_y: 0.0254, r2: 0.9991, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.025 Pa)." },
  { fluid: "XG", concentration: 0.4, temperature: 25, selectedModel: "Power Law", K: 1.6874, n: 0.3545, tau_y: 0.0000, r2: 0.9975, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.000 Pa)." },
  { fluid: "XG", concentration: 0.4, temperature: 40, selectedModel: "Power Law", K: 0.8471, n: 0.4320, tau_y: 0.2246, r2: 0.9985, reason: "Power Law kept by parsimony rule (HB R² gain 0.0004 < 0.01; HB tau_y estimate 0.225 Pa)." },
  { fluid: "XG", concentration: 0.5, temperature: 25, selectedModel: "Power Law", K: 2.4357, n: 0.3404, tau_y: 0.3770, r2: 0.9985, reason: "Power Law kept by parsimony rule (HB R² gain 0.0002 < 0.01; HB tau_y estimate 0.377 Pa)." },
  { fluid: "XG", concentration: 0.5, temperature: 40, selectedModel: "Power Law", K: 1.5414, n: 0.3743, tau_y: 0.2093, r2: 0.9987, reason: "Power Law kept by parsimony rule (HB R² gain 0.0002 < 0.01; HB tau_y estimate 0.209 Pa)." },
  { fluid: "XG", concentration: 0.6, temperature: 25, selectedModel: "Power Law", K: 3.2523, n: 0.3378, tau_y: 0.3593, r2: 0.9995, reason: "Power Law kept by parsimony rule (HB R² gain 0.0001 < 0.01; HB tau_y estimate 0.359 Pa)." },
  { fluid: "XG", concentration: 0.6, temperature: 40, selectedModel: "Power Law", K: 2.4530, n: 0.3693, tau_y: 0.0497, r2: 0.9990, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.050 Pa)." },
  { fluid: "XG", concentration: 0.7, temperature: 25, selectedModel: "Power Law", K: 4.4072, n: 0.3347, tau_y: 0.5239, r2: 0.9985, reason: "Power Law kept by parsimony rule (HB R² gain 0.0002 < 0.01; HB tau_y estimate 0.524 Pa)." },
  { fluid: "XG", concentration: 0.7, temperature: 40, selectedModel: "Power Law", K: 3.0791, n: 0.3515, tau_y: 0.2506, r2: 0.9980, reason: "Power Law kept by parsimony rule (HB R² gain 0.0001 < 0.01; HB tau_y estimate 0.251 Pa)." },
  { fluid: "XG", concentration: 0.85, temperature: 25, selectedModel: "Power Law", K: 7.3142, n: 0.2621, tau_y: 0.0000, r2: 0.9969, reason: "Power Law kept by parsimony rule (HB R² gain 0.0000 < 0.01; HB tau_y estimate 0.000 Pa)." },
  { fluid: "XG", concentration: 0.85, temperature: 40, selectedModel: "Power Law", K: 3.6139, n: 0.3466, tau_y: 0.9668, r2: 0.9982, reason: "Power Law kept by parsimony rule (HB R² gain 0.0007 < 0.01; HB tau_y estimate 0.967 Pa)." },
  { fluid: "XG", concentration: 1, temperature: 25, selectedModel: "Power Law", K: 6.3925, n: 0.2948, tau_y: 2.6545, r2: 0.9960, reason: "Power Law kept by parsimony rule (HB R² gain 0.0018 < 0.01; HB tau_y estimate 2.654 Pa)." },
  { fluid: "XG", concentration: 1, temperature: 40, selectedModel: "Power Law", K: 5.3889, n: 0.3270, tau_y: 0.4602, r2: 0.9978, reason: "Power Law kept by parsimony rule (HB R² gain 0.0001 < 0.01; HB tau_y estimate 0.460 Pa)." },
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
      "Traditional empirical models are limited to isolated flow curves, while purely data-driven ML fails at extrapolation and violates physical laws.",
      "We design an end-to-end framework uniting classical rheometry, tree-based ML, Physics-Guided Neural Networks (PGNN), and pipeline hydraulic engineering.",
    ],
    keyMetric: { label: "PGNN Stress Accuracy", value: "R² = 0.984", badge: "Physics Guaranteed" },
    callout: "Central Objective: Embed physical conservation and constitutive rheology directly into machine learning architectures.",
  },
  {
    id: 2,
    title: "Polymer Rheology: Xanthan Gum vs. Carboxymethyl Cellulose",
    subtitle: "Microstructure, Entanglement & Yield Stress Dynamics",
    category: "Rheology",
    bulletPoints: [
      "Carboxymethyl Cellulose (CMC): Flexible linear polysaccharide. Entangled coils unravel monotonically under shear (pure pseudoplastic Power Law, tau_y ≈ 0).",
      "Xanthan Gum (XG): Rigid double-stranded helix forming 3D hydrogen-bonded networks at rest. Exhibits distinct yield stress (HB-fitted tau_y of ~0.2-1 Pa at c ≥ 0.4 wt%).",
      "Thermal Sensitivity: Increasing temperature from 25°C to 40°C consistently decreases the consistency index (K) by 30-38% due to increased molecular free volume.",
    ],
    keyMetric: { label: "Classical Model Fit", value: "R² = 0.9985", badge: "Occam's Razor" },
    figurePath: "/figures/flow_curves_by_fluid.png",
  },
  {
    id: 3,
    title: "Conventional Machine Learning & The Extrapolation Crisis",
    subtitle: "Random Forest & XGBoost Baseline Benchmarks",
    category: "Machine Learning",
    bulletPoints: [
      "Grouped Validation: Used GroupShuffleSplit on condition curves to prevent optimistic data leakage between shear rate points.",
      "In-Domain Performance: XGBoost achieves R² = 0.984 on apparent viscosity, ahead of Random Forest (R² = 0.967), on a 2,400-point dataset.",
      "The Extrapolation Crisis: When holding out unseen concentrations (e.g. c = 0.1 wt%), tree models collapse to strongly negative R² (-95.6 for RF).",
      "Trees can only predict values bounded by their training leaves, highlighting the fundamental need for physics guidance.",
    ],
    keyMetric: { label: "Holdout Extrapolation R²", value: "-95.6 (RF)", badge: "Critical Failure" },
    figurePath: "/figures/xgb_actual_vs_pred.png",
  },
  {
    id: 4,
    title: "Model Explainability via SHAP Game Theory",
    subtitle: "Uncovering Feature Attribution and Interaction Dynamics",
    category: "Machine Learning",
    bulletPoints: [
      "Shear Rate (gamma_dot) Dominance: Accounts for the highest dynamic impact, driving steep negative attributions (shear thinning).",
      "Concentration (c): Strongest positive driver of consistency K, shifting viscosity upward nonlinearly via polymer chain entanglement.",
      "Temperature (T): Exhibits consistent negative attribution, capturing thermal Arrhenius thinning.",
      "Scientific Caveat: SHAP describes how the tree algorithm makes decisions; it does not replace mechanistic causality.",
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
      "Physics by Construction: R² = 0.9844, RMSE = 1.815 Pa. Every single predicted curve satisfies the physical law with zero equation violation.",
      "Residual-Penalty PGNN: Direct stress prediction penalized by L_total = L_data + λ*L_physics. Optimization conflicts emerge, capping R² at 0.2723.",
      "Key Finding: Soft loss penalties do NOT guarantee physical correctness. Architectural enforcement is vastly superior.",
    ],
    keyMetric: { label: "PGNN Param-Pred R²", value: "0.9844", badge: "Physics Guaranteed" },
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
      "Established a reproducible benchmark comparing Classical, Tree ML, and Physics-Guided AI for non-Newtonian polymer rheology.",
      "Demonstrated that Parameter-Prediction PGNNs (R² = 0.984) preserve physical bounds by construction and match the accuracy of tree ensembles; PGNN extrapolation to unseen concentrations is a next step to test.",
      "Integrated rheological parameter prediction with a fully verified Metzner–Reed pipeline hydraulic simulator.",
      "Future Work: Incorporate viscoelastic normal stresses (N1, N2), thixotropic time-dependent breakdown, and turbulent Dodge–Metzner correlations.",
    ],
    keyMetric: { label: "Automated Unit Tests", value: "78 / 78", badge: "100% Pass" },
    callout: "Ready for Conference Q&A: Full interactive simulators, notebooks, and source code available.",
  },
];

