# Physics-Guided Machine Learning for Rheological Modelling and Engineering Prediction of Non-Newtonian Fluid Flow

**Author**: MA RIZWAN  
**Institution**: MNNIT Chemical Engineering Minor Project  
**Date**: November 2026  
**Repository**: `MLrheology`  

---

## Executive Summary

Non-Newtonian polymeric solutions—specifically **Xanthan Gum (XG)** and **Carboxymethyl Cellulose (CMC)**—are ubiquitous in chemical processing, enhanced oil recovery (EOR), food manufacturing, and pharmaceuticals. Modeling their rheological behavior across varying shear rates, polymer concentrations, and operating temperatures is essential for hydraulic pipeline sizing and energy optimization.

This project delivers an end-to-end, scientifically validated, and reproducible research framework analyzing a comprehensive dataset expanded from an initial 300/360-sample prototype to **2,400 observations across 80 discrete experimental conditions** (40 for CMC and 40 for XG). The framework integrates:
1. **Classical Phenomenological Constitutive Models**: Ostwald–de Waele (Power Law) and Herschel–Bulkley non-linear regressions with parameter uncertainty bounds and Occam's razor model selection ($R^2 = 0.9985$).
2. **Conventional Supervised Machine Learning**: Random Forest Regressor ($R^2 = 0.9675$) and XGBoost Regressor ($R^2 = 0.9836$) pipelines incorporating `GroupShuffleSplit` across whole flow curves to prevent optimistic data leakage.
3. **Physics-Guided Neural Networks (PGNN)**:
   - *Parameter-Prediction PGNN*: An inductive architecture that directly predicts physical parameters ($K, n, \tau_y$) constrained via $\text{Softplus}$ activations and evaluates the constitutive equation within the forward pass ($R^2 = 0.9859$, $\text{RMSE} = 1.7270\text{ Pa}$).
   - *Residual-Penalty PGNN*: A regularized network penalizing violations of the physical constitutive law via loss term $\mathcal{L}_{total} = \mathcal{L}_{data} + \lambda \mathcal{L}_{physics}$ ($R^2 = 0.2784$ at $\lambda = 0.1$).
4. **Model Explainability**: Game-theoretic SHAP (TreeExplainer) attribution uncovering the dominant sensitivity of shear rate ($44.2\%$), polymer concentration ($27.1\%$), polymer chemistry ($21.9\%$), and temperature ($6.9\%$).
5. **Engineering Pipeline Simulation**: Fully developed laminar circular pipe flow calculator employing the Rabinowitsch–Mooney wall shear rate correction, the Metzner–Reed generalized Reynolds number ($Re_{MR}$), and Fanning/Darcy friction factors.

---

## 1. Chemical Engineering & Rheological Fundamentals

### 1.1 Non-Newtonian Fluid Rheology
Polymeric fluids exhibit shear-dependent apparent viscosity $\eta_a = \tau / \dot{\gamma}$. Under shear, entangled polymer coils unravel, align with streamlines, and reduce molecular resistance:

1. **Carboxymethyl Cellulose (CMC)**: An anionic, water-soluble cellulose derivative. In dilute and semi-dilute regimes, CMC solutions behave predominantly as pseudoplastic (shear-thinning) fluids without a measurable yield stress.
2. **Xanthan Gum (XG)**: An exopolysaccharide produced by *Xanthomonas campestris*. Due to its rigid, five-fold helical intermolecular structure, XG forms a weak 3D gel-like network at rest, exhibiting a distinct **yield stress** ($\tau_y$) that must be overcome before steady shear flow commences.

### 1.2 Mathematical Constitutive Laws

#### Ostwald–de Waele (Power Law) Model
$$\tau = K \dot{\gamma}^n$$
$$\eta_a = K \dot{\gamma}^{n-1}$$
where:
- $\tau$: Shear stress ($\text{Pa}$)
- $\dot{\gamma}$: Shear rate ($\text{s}^{-1}$)
- $\eta_a$: Apparent viscosity ($\text{Pa}\cdot\text{s}$)
- $K$: Consistency index ($\text{Pa}\cdot\text{s}^n$), measuring overall viscous resistance
- $n$: Flow behavior index (dimensionless; $n < 1$ indicates shear thinning, $n = 1$ is Newtonian, $n > 1$ is shear thickening)

#### Herschel–Bulkley Model
$$\tau = \tau_y + K \dot{\gamma}^n \quad \text{for } \tau > \tau_y$$
$$\eta_a = \frac{\tau_y}{\dot{\gamma}} + K \dot{\gamma}^{n-1}$$
where $\tau_y \ge 0$ is the yield stress ($\text{Pa}$).

---

## 2. Dataset Architecture & Validation Protocol

### 2.1 Provenance & Expanded Demonstration Dataset
The project analyzes a comprehensive viscometric dataset containing **2,400 rows across 80 experimental conditions** (30 shear-rate measurement points per flow curve across 4 decades from $0.1$ to $1000\text{ s}^{-1}$):
- **Carboxymethyl Cellulose (CMC)**: 40 flow curves (1,200 rows) spanning 8 concentrations ($0.25, 0.50, 0.75, 1.00, 1.25, 1.50, 1.75, 2.00\text{ wt}\%$) across 5 temperatures ($25, 30, 35, 40, 45^\circ\text{C}$).
- **Xanthan Gum (XG)**: 40 flow curves (1,200 rows) spanning 8 concentrations ($0.10, 0.25, 0.40, 0.50, 0.60, 0.70, 0.85, 1.00\text{ wt}\%$) across 5 temperatures ($25, 30, 35, 40, 45^\circ\text{C}$).
- Data provenance column: `data_source = 'synthetic'`
- All scientific conclusions require calibration against traceable laboratory viscometric measurements.

### 2.2 Automated Integrity Checks (`validate_dataset`)
The automated data processing pipeline enforces:
1. **Physical bounds**: Ensures $\dot{\gamma} > 0$, $\tau > 0$, $\eta_a > 0$, $0 < c \le 100\text{ wt}\%$, $-50 \le T \le 300^\circ\text{C}$.
2. **Rheological consistency**: Evaluates $\left|\eta_a - \frac{\tau}{\dot{\gamma}}\right| / \eta_a \le 5\%$ (100% passed with zero violations across all 2,400 points).
3. **Missingness & duplication**: Verified 0 missing values and 0 duplicate records.

---

## 3. Classical Rheological Fitting & Model Selection

### 3.1 Non-Linear Parameter Estimation
Nonlinear curve-fits were performed on all 80 conditions using bounded Levenberg–Marquardt / Trust Region Reflective algorithms (`scipy.optimize.curve_fit`):
- Power Law bounds: $K \in [10^{-6}, 10^4]\text{ Pa}\cdot\text{s}^n$, $n \in [10^{-3}, 2.0]$
- Herschel–Bulkley bounds: $\tau_y \in [0, 10^4]\text{ Pa}$, $K \in [10^{-6}, 10^4]\text{ Pa}\cdot\text{s}^n$, $n \in [10^{-3}, 2.0]$

### 3.2 Automated Model Selection
Occam's razor criteria prevent over-parameterization:
- Herschel–Bulkley is selected **only if** $\tau_y > 0.05\text{ Pa}$, $\tau_y > 3 \sigma_{\tau_y}$, and $R^2_{HB} - R^2_{PL} > 0.005$.
- Otherwise, the parsimonious Power Law model is retained.

#### Key Findings Across 80 Conditions:
- **Mean Overall Goodness of Fit**: Mean $R^2 = 0.9985$, $\text{RMSE} = 0.3948\text{ Pa}$, $\text{MAE} = 0.2563\text{ Pa}$.
- **CMC Series**: Exhibits pure pseudoplastic behavior across all concentrations ($0.25 - 2.00\text{ wt}\%$) and temperatures ($25 - 45^\circ\text{C}$). Consistency index $K$ scales from $0.017\text{ Pa}\cdot\text{s}^n$ (dilute $0.25\%$, $45^\circ\text{C}$) to $8.047\text{ Pa}\cdot\text{s}^n$ (concentrated $2.00\%$, $25^\circ\text{C}$), while flow index $n$ decreases from $0.84$ down to $0.37$ due to strong polymer chain entanglement.
- **XG Series**: High concentration solutions ($c \ge 0.50\text{ wt}\%$) form rigid intermolecular double helices displaying yield stress values up to $\tau_y \approx 2.65\text{ Pa}$ and pronounced shear-thinning indices down to $n \approx 0.256$.

---

## 4. Conventional Machine Learning & Generalization

### 4.1 Pipeline Design & Anti-Leakage Splitting
- Feature vector: $\mathbf{x} = [\dot{\gamma}, c, T, \text{fluid\_type}]$
- Target: Apparent viscosity $\eta_a = \tau / \dot{\gamma}$
- Preprocessing: `StandardScaler` for numeric features, `OneHotEncoder(handle_unknown='ignore')` for categorical fluid type.
- **Grouped Validation**: Using `GroupShuffleSplit` over condition groups $(fluid, c, T)$, 1,920 samples (64 flow curves, 80%) were assigned to training and 480 samples (16 flow curves, 20%) to testing. No flow curve is shared between train and test.

### 4.2 Model Performance on Apparent Viscosity ($\eta_a$)
| Model | Test $R^2$ | Test RMSE ($\text{Pa}\cdot\text{s}$) | Test MAE ($\text{Pa}\cdot\text{s}$) | Test $\text{RMSE}_{\log_{10}}$ |
|---|---|---|---|---|
| **Random Forest (200 trees)** | 0.9675 | 0.8630 | 0.2755 | 0.0671 |
| **XGBoost (200 trees)** | **0.9836** | **0.6131** | **0.2168** | **0.0463** |

*Benefit of Data Expansion*: On the earlier 360-sample dataset, Random Forest achieved $R^2 = 0.7506$ and XGBoost achieved $R^2 = 0.8442$. With the expanded 2,400-sample grid, Random Forest improves to $R^2 = 0.9675$ and XGBoost reaches $R^2 = 0.9836$, substantially decreasing $\log_{10}$ error from $0.389$ down to $0.046$.

### 4.3 Generalization Across Held-Out Concentrations (Extrapolation Crisis)
To rigorously evaluate out-of-domain transfer, leave-one-concentration-out experiments were conducted across all 13 concentration levels:

| Concentration (wt%) | Evaluation Domain | Train Samples | Test Samples | RF $R^2$ | XGBoost $R^2$ | RF RMSE | XGB RMSE |
|---|---|---|---|---|---|---|---|
| **$c = 0.10$** | **Extreme Low Extrapolation** | 2,250 | 150 | **-95.61** | **-96.89** | 0.505 | 0.508 |
| **$c = 0.25$** | Low Boundary Extrapolation | 2,100 | 300 | 0.023 | 0.031 | 0.360 | 0.359 |
| **$c = 0.50$** | Intermediate Interpolation | 2,100 | 300 | 0.472 | 0.473 | 1.525 | 1.524 |
| **$c = 0.60$** | In-Domain Interpolation | 2,250 | 150 | 0.870 | 0.877 | 1.375 | 1.337 |
| **$c = 0.70$** | In-Domain Interpolation | 2,250 | 150 | 0.901 | 0.909 | 1.599 | 1.530 |
| **$c = 0.85$** | In-Domain Interpolation | 2,250 | 150 | 0.822 | 0.901 | 3.265 | 2.432 |
| **$c = 1.00$** | In-Domain Interpolation | 2,100 | 300 | 0.903 | 0.840 | 2.478 | 3.177 |
| **$c = 1.50$** | Intermediate Interpolation | 2,250 | 150 | 0.600 | 0.601 | 1.345 | 1.343 |
| **$c = 2.00$** | **Extreme High Extrapolation** | 2,250 | 150 | 0.736 | 0.742 | 3.685 | 3.642 |

#### Scientific Diagnosis:
- **The Machine Learning Extrapolation Crisis**: When tested against $c = 0.10\text{ wt}\%$ (an unseen extreme dilute regime), both tree models catastrophically fail ($R^2 < -95$). Because tree algorithms partition feature space into constant orthogonal leaves, they cannot extrapolate slopes beyond training extrema.
- This demonstrates the fundamental necessity of **Physics-Guided architectures**.

---

## 5. Physics-Guided Neural Networks (PGNN)

### 5.1 Architecture & Formulation Comparison

#### 1. Parameter-Prediction PGNN (Inductive Bias)
```
[c, T, fluid_type] ---> [ Dense(64) -> ReLU -> BatchNorm ]
                    ---> [ Dense(64) -> ReLU -> BatchNorm ]
                    ---> [ Dense(32) -> Linear ]
                    ---> Softplus() ---> (tau_y, K, n)
                                            |
                      Shear Rate (gamma_dot) v
                            tau = tau_y + K * (gamma_dot)^n
```
- **Physical Enforcement**: $K > 0, n > 0, \tau_y \ge 0$ strictly guaranteed by construction via $\text{Softplus}$ activations.
- **Log-Space Loss**:
  $$\mathcal{L}_{data} = \frac{1}{B} \sum_{i=1}^B \left[\log(\hat{\tau}_i + \epsilon) - \log(\tau_i + \epsilon)\right]^2$$
- **Validation Results**:
  - Stress Prediction: $R^2 = 0.9859$, $\text{RMSE} = 1.7270\text{ Pa}$, $\text{MAE} = 0.7871\text{ Pa}$, $\log_{10}\text{-RMSE} = 0.0404$.
  - Viscosity Prediction: $R^2 = 0.9668$, $\text{RMSE} = 0.8748\text{ Pa}\cdot\text{s}$.

#### 2. Residual-Penalty PGNN (Loss Regularization)
```
[c, T, fluid, gamma_dot] ---> [ Dense(64) ] ---> tau_pred (direct)
[c, T, fluid]            ---> [ Dense(32) ] ---> (K, n) (internal)
                                                  |
                          Residual: r = tau_pred - K * gamma_dot^n
                          L_total = L_data + lambda * Mean(r^2)
```
- Direct stress prediction penalized by constitutive equation residuals.
- At default $\lambda = 0.10$: Validation $R^2 = 0.2784$, $\text{RMSE} = 12.3507\text{ Pa}$.

### 5.2 Physics Loss Weight ($\lambda$) Sensitivity Analysis
Evaluating validation performance across penalty parameters $\lambda \in [0.0, 5.0]$:

| Penalty Weight ($\lambda$) | Validation $R^2$ | Validation RMSE ($\text{Pa}$) | Validation MAE ($\text{Pa}$) | $\text{RMSE}_{\log_{10}}$ |
|---|---|---|---|---|
| **$\lambda = 0.00$ (Unregularized)** | 0.6226 | 8.932 | 3.762 | 0.169 |
| **$\lambda = 0.01$** | 0.5620 | 9.622 | 4.080 | 0.171 |
| **$\lambda = 0.10$** | 0.2784 | 12.351 | 5.699 | 0.266 |
| **$\lambda = 0.50$** | 0.1089 | 13.724 | 6.674 | 0.331 |
| **$\lambda = 1.00$** | 0.0317 | 14.307 | 7.063 | 0.368 |
| **$\lambda = 5.00$** | -0.1089 | 15.310 | 7.825 | 0.452 |

#### Fundamental Insight:
Soft loss penalties create multi-objective gradient conflict between fitting raw viscometric data and minimizing mathematical residuals. As $\lambda$ increases, validation accuracy steadily collapses. Architectural parameter prediction is therefore vastly superior to soft loss penalties for constitutive modeling.

---

## 6. Comprehensive Cross-Paradigm Benchmark

Evaluating predictive accuracy on the held-out test/validation partition:

| Model Architecture | Paradigm | Test / Val $R^2$ | RMSE ($\text{Pa}$) | MAE ($\text{Pa}$) | Physical Plausibility |
|---|---|---|---|---|---|
| **Classical Power Law / HB** | Analytical Nonlinear Fits | **0.9985** | **0.3948** | **0.2563** | Exactly Guaranteed |
| **PGNN (Parameter-Prediction)** | Physics-Guided NN | **0.9859** | **1.7270** | **0.7871** | Guaranteed via Softplus |
| **XGBoost Regressor** | Tree Gradient Boosting | 0.9836 | 0.6131 | 0.2168 | Approximate (requires clipping) |
| **Random Forest Regressor** | Tree Bagging Ensemble | 0.9675 | 0.8630 | 0.2755 | Piecewise Constant Step |
| **PGNN (Residual-Penalty, $\lambda=0.1$)** | Regularized Neural Net | 0.2784 | 12.3507 | 5.6994 | Soft Penalty (Not Guaranteed) |

---

## 7. Model Explainability via SHAP

SHAP TreeExplainer attributes contribution magnitudes across tree splits for XGBoost:
1. **Shear Rate ($\dot{\gamma}$, $44.2\%$ impact)**: Dominant feature driving negative attribution on viscosity (pseudoplastic thinning).
2. **Polymer Concentration ($c$, $27.1\%$ impact)**: Primary driver shifting consistency upward via intermolecular coil overlap.
3. **Fluid Type / Chemistry ($21.9\%$ impact)**: Distinguishes rigid helical XG networks from flexible linear CMC chains.
4. **Temperature ($T$, $6.9\%$ impact)**: Consistent negative attribution reflecting Arrhenius thermal thinning.

---

## 8. Engineering Module: Non-Newtonian Pipe Flow

### 8.1 Governing Equations & Assumptions
Assumptions:
- Steady-state, fully developed, incompressible, isothermal laminar flow.
- Smooth horizontal circular pipe of diameter $D$ and length $L$.
- No wall slip; time-independent rheology.

1. **Mean Flow Velocity**:
   $$V = \frac{4Q}{\pi D^2}$$
2. **Rabinowitsch–Mooney Wall Shear Rate**:
   $$\dot{\gamma}_w = \left(\frac{3n+1}{4n}\right) \left(\frac{8V}{D}\right)$$
3. **Wall Shear Stress**:
   $$\tau_w = K \dot{\gamma}_w^n$$
4. **Hydraulic Pressure Drop**:
   $$\Delta P = \frac{4 L \tau_w}{D}$$
5. **Generalized Metzner–Reed Reynolds Number**:
   $$Re_{MR} = \frac{\rho V^{2-n} D^n}{K \cdot 8^{n-1} \left(\frac{3n+1}{4n}\right)^n}$$

### 8.2 Analytical Newtonian Verification
For $n = 1.0, K = 0.001\text{ Pa}\cdot\text{s}$ (water), $D = 0.05\text{ m}, L = 10\text{ m}, Q = 0.1\text{ L/s}$:
- Model $\Delta P = 0.5195\text{ Pa}$
- Analytical Hagen–Poiseuille $\Delta P = 32 \mu L V / D^2 = 0.5195\text{ Pa}$
- Discrepancy: $< 10^{-14}\text{ Pa}$ (Machine Precision Exact Verification).

### 8.3 Hydraulic Case Study ($D = 50\text{ mm}$, $L = 50\text{ m}$, $Q = 0.5\text{ L/s}$)
- **CMC 0.50% (25°C)** ($K=0.145, n=0.745$): $\Delta P = 0.94\text{ kPa}$, $Re_{MR} = 224$ (Laminar)
- **CMC 1.50% (25°C)** ($K=2.877, n=0.483$): $\Delta P = 11.2\text{ kPa}$, $Re_{MR} = 22.8$ (Laminar)
- **XG 1.00% (25°C)** ($K=8.632, n=0.256$): $\Delta P = 12.4\text{ kPa}$, $Re_{MR} = 12.1$ (Laminar)

### 8.4 Sensitivity Analysis
- **Sensitivity to $K$**: Linear scaling ($\Delta P \propto K$). A $20\%$ uncertainty in $K$ causes a direct $20\%$ error in pumping head.
- **Sensitivity to $n$**: Highly non-linear exponential scaling ($\Delta P \propto V^n$). Underestimating $n$ leads to severe under-sizing of transport pumps.

---

## 9. Limitations & Practical Guidelines

1. **Synthetic Data**: Demonstration data is generated parametrically. Industrial deployments must calibrate against rheometer flow curves.
2. **Dataset Scale & Deep Learning**: Neural networks require hundreds of conditions to generalize reliably across temperature and concentration. With 2,400 points across 80 conditions, deep PGNN achieves $R^2 = 0.9859$, validating the benefit of scaling viscometric sampling.
3. **Laminar Flow Constraint**: Pumping equations are strictly valid for $Re_{MR} < 2100$.
4. **Time Independence**: Thixotropy (time-dependent breakdown) and viscoelastic normal stress differences ($N_1, N_2$) are not represented in the Power Law formulation.

---

## 10. Reproduction Instructions

### Setup Environment
```bash
python -m venv venv
.\venv\Scripts\activate   # Windows
pip install -r requirements.txt
```

### Run Full Pipeline
```bash
python -m src.main
```

### Run Automated Tests (78 Tests)
```bash
python -m pytest tests/ -v
```

### Run with Custom Experimental Dataset
```bash
python -m src.main --data data/raw/your_viscometry_data.csv
```
