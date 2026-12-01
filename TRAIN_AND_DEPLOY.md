# Retrain on the 2,400-row dataset and update the website

The website is static. Retraining does NOT change it by itself: numbers live in
`website/src/data/rheologyData.ts` and images in `website/public/figures/`.

## 1. Train (Google Colab, nothing to install locally)
1. colab.research.google.com -> New notebook.
2. Left sidebar -> Files -> upload this project zip, then run:
```
!unzip -q MLrheology-main*.zip -d /content
%cd /content/MLrheology-main
!pip install -q xgboost shap
!python -m src.generate_large_dataset          # recreates data/raw/synthetic_rheology_data_large.csv
!python -m src.main --data data/raw/synthetic_rheology_data_large.csv   # ~2-3 min
!python -m pytest tests -q
```
3. Download `results/tables/*.csv` and `results/figures/*.png`
   (`!zip -r out.zip results` then download out.zip).

## 2. Put results on the website
- Copy the PNGs into `website/public/figures/` (same file names, overwrite).
- Update the numbers in `website/src/data/rheologyData.ts` from the CSVs:
  `model_comparison.csv`, `lambda_sensitivity.csv`, `generalization_results.csv`,
  `classical_model_fits.csv`. Also search `website/src` for hardcoded "0.984", "-95.6".
- PGNN results vary slightly run to run, so your numbers may differ in the 3rd decimal.

## 3. Push (Vercel redeploys automatically)
```
git add .
git commit -m "Retrain on 2400-point dataset, update site"
git push
```
Vercel > project > Settings > General: Root Directory must be `website`.
