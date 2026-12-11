# Measured educational experiment

## Intended use and target
Retrospective course demonstration only. Positive label is final grade G3 < 10. No automated grading, tracking, penalties or consequential student decisions.

## Data and methodology
UCI Student Performance mathematics sample: 395 observations from two Portuguese schools. Exactly 31 features: the 30 school/demographic attributes and G1. G2/G3 never enter the pipeline. Stratified seed-42 split: 276 train, 59 validation, 60 held-out test. Fit preprocessing on train only. Select the approved candidate by validation F1; within 0.001 favor Logistic Regression. Threshold remains 0.5.

## Measured results
```json
{
  "model_version": "student_risk_v1",
  "schema_version": "schema-v1",
  "threshold": 0.5,
  "evaluated_at": "2026-12-11T00:27:05.864382+00:00",
  "held_out": {
    "sample_size": 60,
    "positive_cases": 20,
    "negative_cases": 40,
    "confusion_matrix": {
      "tp": 12,
      "fp": 8,
      "fn": 8,
      "tn": 32
    },
    "accuracy": 0.7333333333333333,
    "precision": 0.6,
    "recall": 0.6,
    "f1_score": 0.6,
    "roc_auc": 0.8474999999999999,
    "roc_auc_note": "Computed from unrounded held-out probabilities"
  },
  "validation_reference": {
    "sample_size": 59,
    "winning_model": "RandomForestClassifier",
    "accuracy": 0.8983,
    "precision": 0.8095,
    "recall": 0.8947,
    "f1": 0.85
  }
}
```

## Provenance and reproduction
Model SHA-256: 60c722187a583b2c4bb4b084015014d452a04842100f9e76c349eb1f4d9a1ee2

Source SHA-256: e47f9ee225e1ee6e69b7564e6dac7123e80b8486677fe111f351964cef5dec80

See README, requirements.txt, split_manifest.json and model_metadata.json for commands, versions and IDs. The manifest is checksum-bound, not cryptographically signed.

## Limitations and interpretation
Small retrospective sample and limited geography; uncertainty and domain shift limit generalization. Validation/test differences must be reported, not repaired by tuning on test. Association is not causation; no intervention efficacy or reliable first-period availability of every historical attribute is established. Do not interpret a score as an individual guarantee.

## Rerun policy
The evaluator refuses to overwrite an existing result. Record authorized reproduction in a separate clean checkout; do not erase unfavorable results or change the frozen model after inspecting test performance.

## ST independent verification (S4-ST-01)

### Step 2 — Held-out metrics recomputed independently
- Reviewed artifacts: ml/artifacts/heldout_predictions.json, ml/artifacts/heldout_evaluation.json (S4-AI-01), ml/artifacts/split_manifest.json, ml/models/model_metadata.json, data/test.csv
- Command and exit: .venv/Scripts/python.exe ml/verify_metrics.py (Exit code 0)
- Method: confusion counts and metrics recomputed by hand from the 60 saved row-level predictions (standard library only, no scikit-learn, model not loaded), then compared with heldout_evaluation.json rounded to 4 decimals.
- Checks passed:
  - The 60 row IDs are unique and equal the manifest's test_ids in the same order.
  - Positive class = 1 = at risk (G3 < 10); every true_label matches G3 in data/test.csv.
  - Every pred equals int(prob >= 0.5); all probabilities are finite and between 0 and 1.
  - The evaluated model file has the frozen SHA-256 (60c72218…) and threshold 0.5, i.e. the Random Forest from the S3-ST-01 freeze record.
- Measured values (held-out test, N=60: 20 at risk / 40 not at risk):

| TP | FP | FN | TN | Accuracy | Precision | Recall | F1 | ROC AUC |
|---|---|---|---|---|---|---|---|---|
| 12 | 8 | 8 | 32 | 0.7333 | 0.6000 | 0.6000 | 0.6000 | 0.8475 |

  TP+FP+FN+TN = 60. All values match the reported JSON to 4 decimals; no undefined denominators.
- Validation vs test: F1 fell from 0.85 (validation, N=59) to 0.60 (test, N=60). This difference is reported, not corrected: the test result is the final estimate for the frozen model, and the model was not retrained or re-tuned. Part of the drop is expected, because the validation set was also used to choose between candidates, which makes the winner's validation score optimistic. With only about 20 positive cases in each set, one or two students change F1 noticeably, so neither number is a precise estimate. No confidence intervals or significance tests were calculated.
- Reviewer decision/date: [pending until performed]