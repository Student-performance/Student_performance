"""S4-ST-01: independent ST check of the held-out (test) evaluation.

Recomputes confusion counts, accuracy, precision, recall, F1 and ROC AUC from
AI's saved row-level outputs (ml/artifacts/heldout_predictions.json), using the
standard library only (no scikit-learn), and compares them with
ml/artifacts/heldout_evaluation.json rounded to 4 decimal places.
It also checks that the evaluated model and threshold match the S3 freeze record.
It never loads the model and never changes any result file.
"""
import csv
import hashlib
import json
import math
from pathlib import Path

DECIMALS = 4


def same(a, b):
    return round(a, DECIMALS) == round(b, DECIMALS)


def roc_auc(labels, scores):
    # Mann-Whitney U with average ranks for tied scores
    order = sorted(range(len(scores)), key=lambda i: scores[i])
    ranks = [0.0] * len(scores)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and scores[order[j + 1]] == scores[order[i]]:
            j += 1
        for k in range(i, j + 1):
            ranks[order[k]] = (i + j) / 2 + 1
        i = j + 1
    n_pos = sum(labels)
    n_neg = len(labels) - n_pos
    rank_sum = sum(r for r, y in zip(ranks, labels) if y == 1)
    return (rank_sum - n_pos * (n_pos + 1) / 2) / (n_pos * n_neg)


def verify():
    rows = json.loads(Path('ml/artifacts/heldout_predictions.json').read_text(encoding='utf-8'))
    claimed = json.loads(Path('ml/artifacts/heldout_evaluation.json').read_text(encoding='utf-8'))
    split = json.loads(Path('ml/artifacts/split_manifest.json').read_text(encoding='utf-8'))
    meta = json.loads(Path('ml/models/model_metadata.json').read_text(encoding='utf-8'))
    val_rf = json.loads(Path('ml/artifacts/val_metrics_rf.json').read_text(encoding='utf-8'))

    # 1) the evaluated model and threshold are the frozen ones (S3-ST-01 freeze record)
    model_sha = hashlib.sha256(Path('ml/models/student_risk_v1.pkl').read_bytes()).hexdigest()
    assert model_sha == meta['artifact_sha256'], 'model file is not the frozen artifact'
    assert meta['model'] == 'RandomForestClassifier' and meta['threshold'] == 0.5
    assert claimed['threshold'] == 0.5 and claimed['model_version'] == meta['model_version']
    assert claimed['validation_reference']['winning_model'] == 'RandomForestClassifier'

    # 2) rows: exactly the 60 test IDs, in manifest order, labels = int(G3 < 10)
    ids = [r['row_id'] for r in rows]
    assert len(rows) == len(set(ids)) == 60, 'expected 60 unique held-out rows'
    assert ids == split['test_ids'], 'row IDs/order differ from split_manifest test_ids'
    g3 = {r['row_id']: int(r['G3']) for r in csv.DictReader(Path('data/test.csv').open(encoding='utf-8'))}
    labels, scores = [], []
    for r in rows:
        y, p, s = r['true_label'], r['pred'], r['prob']
        assert y == int(g3[r['row_id']] < 10), 'true_label is not int(G3 < 10) for ' + r['row_id']
        assert math.isfinite(s) and 0 <= s <= 1, 'invalid probability for ' + r['row_id']
        assert p == int(s >= 0.5), 'pred does not follow threshold 0.5 for ' + r['row_id']
        labels.append(y)
        scores.append(s)

    # 3) confusion counts and metrics, recomputed by hand
    preds = [r['pred'] for r in rows]
    tp = sum(y == 1 and p == 1 for y, p in zip(labels, preds))
    fp = sum(y == 0 and p == 1 for y, p in zip(labels, preds))
    fn = sum(y == 1 and p == 0 for y, p in zip(labels, preds))
    tn = sum(y == 0 and p == 0 for y, p in zip(labels, preds))
    n = len(rows)
    assert tp + fp + fn + tn == n == 60, 'confusion counts do not sum to the test size'
    undefined = []
    precision = tp / (tp + fp) if tp + fp else (undefined.append('precision') or 0.0)
    recall = tp / (tp + fn) if tp + fn else (undefined.append('recall') or 0.0)
    f1 = 2 * tp / (2 * tp + fp + fn) if 2 * tp + fp + fn else (undefined.append('f1') or 0.0)
    mine = dict(sample_size=n, positive_cases=tp + fn, negative_cases=tn + fp,
                confusion_matrix=dict(tp=tp, fp=fp, fn=fn, tn=tn),
                accuracy=(tp + tn) / n, precision=precision, recall=recall, f1_score=f1,
                roc_auc=roc_auc(labels, scores), undefined_denominators=undefined)

    # 4) compare with AI's reported JSON at 4 decimal places
    held = claimed['held_out']
    for key in ['sample_size', 'positive_cases', 'negative_cases', 'confusion_matrix']:
        assert mine[key] == held[key], key + ' mismatch'
    for key in ['accuracy', 'precision', 'recall', 'f1_score', 'roc_auc']:
        assert same(mine[key], held[key]), f'{key}: mine {mine[key]:.4f} vs reported {held[key]:.4f}'
    ref = claimed['validation_reference']
    for key in ['accuracy', 'precision', 'recall', 'f1']:
        assert same(ref[key], val_rf[key]), 'validation_reference.' + key + ' differs from val_metrics_rf.json'

    report = dict(model=meta['model'], model_version=meta['model_version'], threshold=0.5,
                  model_sha256_matches_freeze=True,
                  held_out={k: (round(v, DECIMALS) if isinstance(v, float) else v) for k, v in mine.items()},
                  validation_f1=val_rf['f1'], change_in_f1=round(mine['f1_score'] - val_rf['f1'], DECIMALS))
    print(json.dumps(report, indent=2))
    print('Held-out metrics verified: counts sum to 60 and all reported values match to 4 decimals. '
          'Positive class = at risk (G3 < 10). No model was loaded or retrained.')


if __name__ == '__main__':
    verify()