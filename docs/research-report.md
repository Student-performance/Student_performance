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

## Course research discussion
- Research question: retrospective classification of G3 < 10 using the approved 31 features.
- Data citation: UCI Student Performance, Cortez and Silva (2008), https://archive.ics.uci.edu/dataset/320/student+performance
- Selected candidate and validation evidence: three candidates were compared on the same 59 validation rows (ml/artifacts/val_metrics_baseline.json, val_metrics_lr.json, val_metrics_rf.json; independently recomputed in docs/reports/sprint-03-metrics-check.md). Random Forest had the highest validation F1 for class 1, so it was selected by the precommitted rule and frozen with threshold 0.5 before the test set was opened.

| Candidate | TP/FP/FN/TN | Accuracy | Precision | Recall | F1 |
|---|---|---|---|---|---|
| Dummy most-frequent (reference only) | 0/0/19/40 | 0.6780 | 0.0 (undefined) | 0.0 | 0.0 |
| Logistic Regression | 16/8/3/32 | 0.8136 | 0.6667 | 0.8421 | 0.7442 |
| Random Forest (selected) | 17/4/2/36 | 0.8983 | 0.8095 | 0.8947 | 0.8500 |

- Held-out findings: the frozen Random Forest was evaluated once on the 60 test records (20 at risk / 40 not at risk): TP 12, FP 8, FN 8, TN 32; accuracy 0.7333, precision 0.6000, recall 0.6000, F1 0.6000, ROC AUC 0.8475 (ml/artifacts/heldout_evaluation.json, independently verified in docs/final-evaluation-report.md). F1 fell from 0.85 on validation to 0.60 on test. This was reported, not corrected: the model and threshold were not changed after seeing test results. With only about 20 positive cases per set, the scores are imprecise, and no confidence intervals were calculated.
- Team interpretation and conclusion: on this sample, a model using the first-period grade and the school/demographic attributes ranks at-risk students better than chance (ROC AUC 0.85) and finds 12 of the 20 at-risk test students, with 8 false alarms. These are retrospective associations from one subject at two Portuguese schools in 2005–2006, not causes. The results do not show that the model would work as a real-time early-warning tool or that any intervention would help, and the scores must not be used for decisions about real students.

### Abstract
We built a small retrospective experiment on the UCI Student Performance Mathematics data (395 students) to classify whether a student's final grade falls below 10/20, using the first-period grade and 30 school and demographic attributes. Three candidates were compared on a fixed validation set; Random Forest was selected (validation F1 0.85) and frozen before testing. On the held-out test set it reached F1 0.60, accuracy 0.73 and ROC AUC 0.85. The gap between validation and test, the small sample and the single data source limit how far these results can be generalised.

### Methodology (summary)
One stratified split with seed 42 (276 train / 59 validation / 60 test); preprocessing fitted on training data only; candidates Dummy, Logistic Regression and one fixed Random Forest; selection by validation F1 for class 1 with a tie rule favouring Logistic Regression; fixed threshold 0.5; one held-out evaluation after the freeze. Full details: "Data and methodology" above and docs/ml-technical-report.md.

### Results (summary)
Validation: Random Forest F1 0.85 vs Logistic Regression 0.7442 (Dummy 0.0). Test (frozen Random Forest): F1 0.60, accuracy 0.7333, ROC AUC 0.8475. Full values: "Measured results" above.

### Limitations (summary)
Small sample (about 20 positives per evaluation set), one subject from two schools, data from 2005–2006, no uncertainty intervals, unverified collection time of non-grade features such as absences, and association rather than causation. See "Limitations and interpretation" above.

## Ethical Guidelines for Deployment
- Scores indicate historical statistical probability, not student aptitude or worth.
- Use only for retrospective classroom discussion; no consequential decisions or demonstrated intervention effects.

### Causal-claims audit (ST, 27.12.2026)
- All conclusions in this report were checked for causal wording ("causes", "leads to", "due to", "improves", "effect"). The only matches are negations ("not causes", "Association is not causation"). The report states statistical associations only; no causal or intervention claim is made.

### Pending professor decisions
- Approved: the broad topic; the professor also asked about login/registration, which the app includes.
- Not confirmed: the reduced scope, whether a local demonstration is sufficient or hosting is required, and the use of the Mathematics dataset. No written answer has been recorded (see docs/compliance.md). Until it is, the demonstration is local only.

### Demo explanation
The demonstration runs the team's application locally. A user registers, uploads a CSV in the agreed format, and the frozen Random Forest (student_risk_v1, threshold 0.5) returns a risk score and an at-risk flag for each row. The evaluation page shows how that model performed once on 60 held-out students (F1 0.60, ROC AUC 0.85) next to its validation result (F1 0.85). The demo shows a working, reproducible pipeline; it does not show that the scores are reliable for individual students or useful for real decisions.

### One justified future improvement (not implemented)
- Report uncertainty for the held-out results, for example bootstrap confidence intervals for F1, precision, recall and ROC AUC computed from the 60 saved test predictions.
- Why: with only 20 at-risk students in the test set, one or two students change the scores noticeably, and the large gap between validation (F1 0.85) and test (F1 0.60) cannot be judged without an uncertainty range. This can be done from the saved predictions alone, without retraining the model or opening new data.
