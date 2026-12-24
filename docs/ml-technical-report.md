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

## Final implementation review
- Reviewed source/model commit: e574e12 (main, 2026-12-21); frozen model and metadata last changed in 8e6577e (S3-AI-02, 2026-11-27), held-out evaluation in 3507157 (S4-AI-01, PR #39).
- Feature contract: 31 features, G2/G3 excluded.
- Preprocessing/training configuration: scikit-learn Pipeline fitted on data/train.csv only (276 rows): ColumnTransformer with StandardScaler on the 14 numeric features and OneHotEncoder(handle_unknown='ignore') on the 17 categorical features, followed by RandomForestClassifier(n_estimators=100, max_depth=5, min_samples_leaf=5, max_features='sqrt', bootstrap=True, class_weight='balanced', random_state=42), as saved in ml/artifacts/rf_settings.json before training (ml/train_forest.py). Candidates compared on validation: DummyClassifier(most_frequent) and LogisticRegression(class_weight='balanced', max_iter=1000) (ml/train_candidates.py). Fixed decision threshold 0.5; no refit on validation or test.
- Model/source/split checksum verification: `.venv\Scripts\python.exe ml\verify_provenance.py` → exit 0, SHA-256 of ml/models/student_risk_v1.pkl matches model_metadata.json (60c722187a583b2c4bb4b084015014d452a04842100f9e76c349eb1f4d9a1ee2); source and split hashes were checked by ml/evaluate_heldout.py before the single held-out run (see ml/provenance.md). Frozen inference fixture: `$f = Get-Content ml/examples/valid_two_rows_envelope.json -Raw; $f | .venv\Scripts\python.exe ml\predict.py --model ml/models/student_risk_v1.pkl --threshold 0.5` → exit 0, output identical to ml/examples/expected_output_v1.json (ROW-001 risk_score 0.2122, risk_flag false; ROW-002 risk_score 0.7460, risk_flag true).
- Reproduction environment: Windows, Python 3.12.10, numpy 1.26.2, pandas 2.1.4, scikit-learn 1.3.2, joblib 1.3.2, scipy 1.16.3 (pinned in requirements.txt).

## Presentation rehearsal notes
- Explain why the measured validation F1 and preregistered tie rule selected the winner.
- Explain the fixed 0.5 threshold and unrounded probability contract.
- Explain observed test limitations without claiming causation.
- Rehearsal date/participants: talking points shared in writing via WhatsApp on 2026-12-21 by Carla Susana López Puma (AI); acknowledged by Ulugbek Norbutaev (W1) on 2026-12-22.
