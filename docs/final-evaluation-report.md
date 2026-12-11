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
- Reviewer decision/date: Approved by AI (Carla Susana Lopez Puma), 11.12.2026

### Step 3 — Comparison with the reported JSON and validation/test delta
- Compared my recomputed values with ml/artifacts/heldout_evaluation.json at the stated rounding (4 decimal places): sample size, class counts, confusion counts, accuracy, precision, recall, F1 and ROC AUC all match. validation_reference also matches ml/artifacts/val_metrics_rf.json.
- Result: no mismatches, so no correction of the JSON is required. heldout_evaluation.json is the approved aggregate for the frontend.
- Validation → test delta (frozen Random Forest, threshold 0.5): accuracy 0.8983 → 0.7333 (−0.1650); precision 0.8095 → 0.6000 (−0.2095); recall 0.8947 → 0.6000 (−0.2947); F1 0.8500 → 0.6000 (−0.2500).
- Stability: ml/verify_metrics.py reads saved outputs only, so rerunning it gives the same values. The delta does not authorise retraining or changing the threshold; the frozen model stays as it is.
- Frontend check: views/evaluation/index.ejs — no demo/fixture text or placeholders found (checked 11.12.2026). OK

## Independent statistical review
- Reviewer: Madina Khaimuldina (ST)
- Verified artifact commit: 3507157 (S4-AI-01, PR #39)
- Independent check command/exit: & .venv/Scripts/python.exe ml/verify_metrics.py → exit 0 ("Held-out metrics verified: counts sum to 60 and all reported values match to 4 decimals")
- Validation/test differences: F1 0.85 (validation, N=59) → 0.60 (test, N=60), a drop of 0.25; recall 0.8947 → 0.60, precision 0.8095 → 0.60, accuracy 0.8983 → 0.7333. Part of the drop is expected, because the validation set was also used to choose the model, which makes the winner's validation score optimistic. The test result is the final estimate; nothing was tuned on test.
- Small-sample/domain limitations: test N = 60 with 20 at risk / 40 not at risk; validation N = 59 with 19 / 40. With 20 positives, one student moving between TP and FN changes recall by 0.05, so the scores are imprecise point estimates. No confidence intervals, bootstrap or significance tests were calculated. The data are one subject (Mathematics) from two Portuguese schools in 2005–2006, so results do not automatically transfer to other schools, subjects, countries or years.

## Interpretation boundaries
**Historical association is not causation. Do not make student decisions or intervention-effect claims from this demonstration.**
- The sample covers two Portuguese schools, and validation/test differences must be reported (see above).
- A feature that raises the risk score (for example low G1 or past failures) is not shown to cause a low final grade, and changing it is not shown to change the outcome.
- Evaluation scores (accuracy, precision, recall, F1, ROC AUC) describe the model's performance on the group of 60 test records. A per-record risk_score is the model's output for one student: it is not a calibrated probability or a guarantee, and a group score does not say how reliable one individual's score is.
- Unresolved feature-timing caveat: the intended prediction point is after the first period (when G1 exists), but the dataset does not state when the other 30 attributes were collected. In particular, `absences` may count the whole school year, i.e. information from after the prediction point. This is not verified, so all results are retrospective and do not show that the model would work as a real-time early warning.

## Frontend handoff
Precision is the proportion of flagged cases with a positive label; recall is the proportion of positive cases flagged; F1 is their harmonic mean; ROC-AUC summarizes probability ranking. W2 must read measured values from heldout_evaluation.json rather than copying an example.
- Evaluation page check (11.12.2026): views/evaluation/index.ejs states that predictions must never be used for consequential decisions about real students. OK
- Positive label = at risk (G3 < 10). Accuracy = share of all records classified correctly. Test set = 60 records never used for training or model choice.
- Approved aggregate: ml/artifacts/heldout_evaluation.json (verified by ST, see above). Sent to W2 on 11.12.2026; receipt confirmed: 11.12.2026