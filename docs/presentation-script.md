\# Final Presentation Script (10 Minutes)

Draft by ST, 27.12.2026. Each member checks and adjusts the bullet points of their own part before the presentation. The demonstration runs locally; hosting has not been confirmed by the instructor (see docs/compliance.md).



\- 00:00 - 02:00: W1 — Ulugbek Norbutaev (Architecture, Express server, subprocess safety adapter)

&#x20; - Project idea in one sentence and the smallest complete journey: register → upload CSV → run prediction → read results → evaluation page → sign out.

&#x20; - One Express app with server-rendered pages, SQLite storage and a bounded Python subprocess for predictions.

&#x20; - Live: register and sign in on the local release.

\- 02:00 - 04:00: W3 — Carla Otero Veiga (SQLite relational schema, atomic transactions, cascade deletion)

&#x20; - Database schema: users, datasets, rows, prediction runs and results; each user sees only their own data.

&#x20; - The whole CSV is checked first and saved in one transaction, so an invalid file saves nothing.

&#x20; - Live: upload the 395-row CSV and show the saved dataset.

\- 04:00 - 06:00: AI — Carla Susana López Puma (Feature contract, model training, checksum-verified freeze)

&#x20; - 31 approved features (30 attributes + G1); G2/G3 never used. Target: at risk = G3 < 10.

&#x20; - Fixed split 276 / 59 / 60 (seed 42); Dummy, Logistic Regression and one fixed Random Forest trained on the training set only.

&#x20; - The chosen model is frozen and its SHA-256 is checked before every prediction.

&#x20; - Live: run a prediction on the uploaded dataset.

\- 06:00 - 08:00: ST — Madina Khaimuldina (Candidate comparison, single held-out evaluation, limitations)

&#x20; - The rules were written before training: positive class, split, selection by validation F1, threshold 0.5.

&#x20; - Validation comparison on the same 59 rows: Random Forest F1 0.85, Logistic Regression 0.74, Dummy 0.0 → Random Forest selected and frozen before the test set was opened.

&#x20; - One test evaluation, independently recomputed: N = 60 (20 at risk), F1 0.60, accuracy 0.73, ROC AUC 0.85. The drop from 0.85 to 0.60 was reported, not "fixed".

&#x20; - Limits: small sample, one subject from two schools (2005–2006), association not causation, not for decisions about real students.

\- 08:00 - 10:00: W2 — Emmanuel Omotobora (Results UI, Donezo tokens, Help glossary, walkthrough)

&#x20; - Results page: risk score and flag per row, with model version and threshold.

&#x20; - Evaluation page reads the verified results file; Help page explains each metric in plain words.

&#x20; - Live: open the evaluation and Help pages, then sign out and show another account cannot see the data.

