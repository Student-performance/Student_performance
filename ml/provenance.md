# Evaluation execution record

- Execution date/time: 2026-12-11 01:26 local time (cmd `echo %DATE% %TIME%` showed 11/12/2026 1:26:44); `evaluated_at` recorded by the script: 2026-12-11T00:27:05.864382+00:00 (UTC)
- Frozen model SHA-256: 60c722187a583b2c4bb4b084015014d452a04842100f9e76c349eb1f4d9a1ee2 (`ml/models/student_risk_v1.pkl`, checked against `ml/models/model_metadata.json` before the run: match = True)
- Source and split hashes:
  - Source (`student-mat.csv`): e47f9ee225e1ee6e69b7564e6dac7123e80b8486677fe111f351964cef5dec80
  - Split manifest (`ml/artifacts/split_manifest.json`): f51c80b2f7d16886751f4dc3159bad0208621ee8f8112d57cca3e3c5527a1900
  - Test split (`data/test.csv`): 61e5e4aac60f2284619ae1d9bccdd64d2742e5dd2e2314aa89084704be436daa
- Held-out size: 60 (20 positive, 40 negative); confusion matrix TP 12, FP 8, FN 8, TN 32 (sum 60)
- Evaluation command and exit: `.venv\Scripts\python.exe ml\evaluate_heldout.py` → exit code 0; checksum assertions passed, outputs written to `ml/artifacts/heldout_evaluation.json` and `ml/artifacts/heldout_predictions.json`
- Verification command and exit:
  - `.venv\Scripts\python.exe -m json.tool ml\artifacts\heldout_evaluation.json` → exit code 0 (valid JSON, same values)
  - `.venv\Scripts\python.exe ml\predict.py --model ml/models/student_risk_v1.pkl --threshold 0.5 < ml\examples\valid_two_rows_envelope.json` → exit code 0; output identical to `ml/examples/expected_output_v1.json` (ROW-001 risk_flag false, ROW-002 risk_flag true)
- Reruns: none
- Test-informed model or threshold changes: none permitted, none made. The held-out F1 (0.60) is lower than the validation F1 (0.85); this difference is reported as measured and was not corrected by tuning on test.
