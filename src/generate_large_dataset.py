"""
Generate a larger (~2,400 row) SYNTHETIC rheology dataset for XG and CMC.

Same schema as ``generate_synthetic_dataset`` in data_processing.py, so the
rest of the pipeline works unchanged.  Differences:

* 8 concentrations x 5 temperatures per fluid (instead of 3 x 2)
* K, n, tau_y vary smoothly with concentration and temperature.  The curves
  pass through the same anchor parameters as the original 300-row dataset.
* Each flow curve gets its own small batch-to-batch variation of K, n and
  tau_y, plus 3 % multiplicative measurement noise, so the data is not
  perfectly deterministic.

THIS IS STILL SYNTHETIC DATA (data_source = "synthetic").  Say so in your
report.  Replace it with measured data when you have any.

Usage (from project root):
    python -m src.generate_large_dataset
"""

from __future__ import annotations

import numpy as np
import pandas as pd
from scipy.interpolate import interp1d

from src.config import RANDOM_SEED, RAW_DATA_DIR

# --- anchor parameters taken from the original dataset (25 degC) -----------
CMC_C = np.array([0.5, 1.0, 1.5])
CMC_K25 = np.array([0.15, 0.85, 3.20])
CMC_N25 = np.array([0.75, 0.60, 0.48])

XG_C = np.array([0.25, 0.50, 1.00])
XG_TY25 = np.array([0.05, 0.30, 1.20])
XG_K25 = np.array([0.50, 2.50, 8.00])
XG_N25 = np.array([0.42, 0.35, 0.28])


def _loglog(x_anchor, y_anchor):
    """Log-log interpolation / linear extrapolation through anchor points."""
    f = interp1d(np.log(x_anchor), np.log(y_anchor), fill_value="extrapolate")
    return lambda x: float(np.exp(f(np.log(x))))


def _lin(x_anchor, y_anchor):
    f = interp1d(x_anchor, y_anchor, fill_value="extrapolate")
    return lambda x: float(f(x))


cmc_K = _loglog(CMC_C, CMC_K25)
cmc_n = _lin(CMC_C, CMC_N25)
xg_K = _loglog(XG_C, XG_K25)
xg_ty = _loglog(XG_C, XG_TY25)
xg_n = _lin(XG_C, XG_N25)

# temperature effect (matches the 25 -> 40 degC change in the original data)
K_T_RATE = np.log(0.65) / 15.0      # K falls ~35 % per 15 degC
TY_T_RATE = np.log(0.65) / 15.0
N_T_RATE = 0.04 / 15.0              # n rises ~0.04 per 15 degC


def generate(seed: int = RANDOM_SEED) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    shear_rates = np.logspace(-1, 3, 30)
    temps = [25, 30, 35, 40, 45]
    cmc_conc = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0]
    xg_conc = [0.1, 0.25, 0.4, 0.5, 0.6, 0.7, 0.85, 1.0]

    rows = []
    for fluid, concs in (("CMC", cmc_conc), ("XG", xg_conc)):
        for c in concs:
            for T in temps:
                dT = T - 25
                if fluid == "CMC":
                    K = cmc_K(c) * np.exp(K_T_RATE * dT)
                    n = cmc_n(c) + N_T_RATE * dT
                    ty = 0.0
                    basis = "Power Law"
                else:
                    K = xg_K(c) * np.exp(K_T_RATE * dT)
                    n = xg_n(c) + N_T_RATE * dT
                    ty = xg_ty(c) * np.exp(TY_T_RATE * dT)
                    basis = "Herschel-Bulkley"

                # batch-to-batch variation (one draw per flow curve)
                K *= rng.normal(1.0, 0.03)
                n = float(np.clip(n + rng.normal(0, 0.01), 0.15, 0.95))
                if ty > 0:
                    ty *= rng.normal(1.0, 0.05)

                for sr in shear_rates:
                    tau = ty + K * sr ** n
                    tau_noisy = max(tau * rng.normal(1.0, 0.03), 1e-6)
                    rows.append({
                        "fluid_type": fluid,
                        "concentration": c,
                        "temperature": T,
                        "shear_rate": round(sr, 6),
                        "shear_stress": round(tau_noisy, 6),
                        "apparent_viscosity": round(tau_noisy / sr, 6),
                        "data_source": "synthetic",
                        "model_basis": basis,
                        "true_K": round(K, 6),
                        "true_n": round(n, 6),
                        "true_tau_y": round(ty, 6),
                    })
    return pd.DataFrame(rows)


if __name__ == "__main__":
    df = generate()
    out = RAW_DATA_DIR / "synthetic_rheology_data_large.csv"
    df.to_csv(out, index=False)
    print(f"Saved {len(df)} rows, {df.groupby(['fluid_type','concentration','temperature']).ngroups} "
          f"flow curves -> {out}")
