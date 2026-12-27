\# Evidence review

Madina Khaimuldina · Statistic Lead (ST) · Sprint 5 (11.12.2026 – 08.01.2027) · Card S5-ST-01



\## Sprint 5 achievements (observed results)

\- Research report (docs/research-report.md): added the research question, data citation, validation comparison, frozen choice, held-out findings, an abstract, ethical guidelines, a causal-claims audit, pending professor decisions, a demo explanation and one future improvement.

\- Compliance checklist (docs/compliance.md): 5 of 8 items verified with evidence; 3 left open and explained: 20 of 25 summaries (Sprint 5 still due), no separate sprint review record with demo feedback, and docs/acceptance-walkthrough.md still a template without observed results. Hosting and local-demo approval remain unconfirmed.

\- Presentation script (docs/presentation-script.md): 10-minute outline, 2 minutes per member.

\- Reviews: approved AI's S5-AI-01 work (frozen model SHA-256 matches the metadata, ml/verify\_provenance.py exit 0, training description matches the code); checked W2's updated evaluation page against heldout\_evaluation.json (values and definitions correct).



\## Metrics used (source: generated artifacts, not examples)

\- Validation comparison (ml/artifacts/val\_metrics\_\*.json, 59 rows): Random Forest F1 0.85, Logistic Regression 0.7442, Dummy 0.0 → Random Forest selected by the precommitted rule.

\- Held-out test (ml/artifacts/heldout\_evaluation.json, 60 rows, 20 at risk): TP 12, FP 8, FN 8, TN 32; accuracy 0.7333, precision 0.6000, recall 0.6000, F1 0.6000, ROC AUC 0.8475.



\## Reviewed commit references

| Sprint | My card | My evidence | AI work I reviewed |

|---|---|---|---|

| 1 | S1-ST-01 evaluation protocol | docs/evaluation-protocol.md, PR #3 | data audit (S1-AI-01) |

| 2 | S2-ST-01 independent metric check | docs/reports/sprint-02-metrics-check.md, commit 85b1194 | S2-AI-01 |

| 3 | S3-ST-01 comparison and freeze | docs/reports/sprint-03-metrics-check.md, commit c1747e2, PR #20 | S3-AI-01, commit 39555e8 (PR #19) |

| 4 | S4-ST-01 final metrics and limitations | docs/final-evaluation-report.md, ml/verify\_metrics.py, PR #40 | S4-AI-01, commit 3507157 (PR #39) |

| 5 | S5-ST-01 results report and checklist | docs/research-report.md, docs/compliance.md, docs/presentation-script.md (branch st/s5-st-01) | S5-AI-01 |



\## Measured hours

| Sprint | Planned (card) | Actual |

|---|---|---|

| 1 | 5–8 h | 7 h |

| 2 | 5-8 h | 7 h |

| 3 | 4–7 h | 5 h |

| 4 | 5–8 h | 6 h |

| 5 | 4–7 h | 5 h |

| \*\*Total\*\* | | \*\*30 h\*\* |



\## Statistical reflections

\- Writing the rules before training (positive class, split, selection by validation F1, fixed threshold) is what made the final result trustworthy: when the test F1 came out at 0.60 instead of 0.85, nothing could be "fixed" by tuning.

\- Part of the drop is expected: the validation set was used to choose the model, so the winner's validation score is optimistic.

\- With about 20 at-risk students per evaluation set, single scores are imprecise; the next step would be confidence intervals, not more tuning.

\- Recomputing metrics from row-level outputs, not from summary files, caught nothing wrong this time, but it is the only way to know that.

