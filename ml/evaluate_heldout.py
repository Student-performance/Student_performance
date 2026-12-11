import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
import joblib
import pandas as pd
from sklearn.metrics import confusion_matrix, accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
from contract import FEATURES

def load_manifest():
    for candidate in ('ml/models/model_metadata.json', 'ml/models/model_manifest.json'):
        path = Path(candidate)
        if path.exists():
            return path, json.loads(path.read_text(encoding='utf-8'))
    raise FileNotFoundError('Missing ml/models/model_metadata.json (or model_manifest.json)')

def load_validation_reference(manifest, winning_model):
    comp = manifest.get('comparison_metrics')
    if isinstance(comp, dict) and all(k in comp for k in ('accuracy', 'precision', 'recall')):
        f1_val = comp['f1'] if 'f1' in comp else comp['f1_score']
        return dict(sample_size=59, winning_model=winning_model,
                    accuracy=float(comp['accuracy']), precision=float(comp['precision']),
                    recall=float(comp['recall']), f1=float(f1_val))
    val_file = Path('ml/artifacts/val_metrics_rf.json') if 'Forest' in winning_model else Path('ml/artifacts/val_metrics_lr.json')
    vm = json.loads(val_file.read_text(encoding='utf-8'))
    f1_val = vm['f1'] if 'f1' in vm else vm['f1_score']
    return dict(sample_size=int(vm.get('val_n', vm.get('sample_size', 59))), winning_model=winning_model,
                accuracy=float(vm['accuracy']), precision=float(vm['precision']),
                recall=float(vm['recall']), f1=float(f1_val))

def sha256_text_matches(path, expected):
    raw = path.read_bytes()
    lf = raw.replace(b'\r\n', b'\n')
    crlf = lf.replace(b'\n', b'\r\n')
    return expected in (hashlib.sha256(raw).hexdigest(), hashlib.sha256(lf).hexdigest(), hashlib.sha256(crlf).hexdigest())

def evaluate():
    output = Path('ml/artifacts/heldout_evaluation.json')
    if output.exists():
        raise ValueError('Held-out evaluation already exists; record any authorized rerun separately, never tune on test')
    meta_path, manifest = load_manifest()
    model_path = Path('ml/models/student_risk_v1.pkl')
    model_sha = manifest.get('artifact_sha256') or manifest['sha256']
    split_sha = manifest.get('split_manifest_sha256') or manifest['split_sha256']
    winning_model = manifest.get('winning_model') or manifest['model']
    feature_cols = manifest.get('features') or FEATURES
    assert hashlib.sha256(model_path.read_bytes()).hexdigest() == model_sha
    split_path = Path('ml/artifacts/split_manifest.json')
    assert sha256_text_matches(split_path, split_sha), 'split_manifest.json checksum mismatch'
    split = json.loads(split_path.read_text(encoding='utf-8'))
    assert sha256_text_matches(Path('data/test.csv'), split['test_sha256']), 'data/test.csv checksum mismatch'
    data = pd.read_csv('data/test.csv')
    assert len(data) == 60 and data.row_id.tolist() == split['test_ids']
    labels = (data.G3 < 10).astype(int)
    model = joblib.load(model_path)
    pos_idx = list(model.classes_).index(1)
    probabilities = model.predict_proba(data[feature_cols])[:, pos_idx]
    predictions = (probabilities >= 0.5).astype(int)
    tn, fp, fn, tp = confusion_matrix(labels, predictions, labels=[0, 1]).ravel()
    records = [dict(row_id=str(data.row_id.iloc[i]), true_label=int(labels.iloc[i]),
                    prob=float(probabilities[i]), pred=int(predictions[i])) for i in range(len(data))]
    Path('ml/artifacts/heldout_predictions.json').write_text(json.dumps(records, indent=2), encoding='utf-8')
    held = dict(sample_size=60, positive_cases=int(tp + fn), negative_cases=int(tn + fp),
                confusion_matrix=dict(tp=int(tp), fp=int(fp), fn=int(fn), tn=int(tn)),
                accuracy=float(accuracy_score(labels, predictions)), precision=float(precision_score(labels, predictions, zero_division=0)),
                recall=float(recall_score(labels, predictions, zero_division=0)), f1_score=float(f1_score(labels, predictions, zero_division=0)),
                roc_auc=float(roc_auc_score(labels, probabilities)), roc_auc_note='Computed from unrounded held-out probabilities')
    val_ref = load_validation_reference(manifest, winning_model)
    result = dict(model_version=manifest['model_version'], schema_version=manifest['schema_version'], threshold=0.5,
                  evaluated_at=datetime.now(timezone.utc).isoformat(), held_out=held,
                  validation_reference=val_ref)
    output.write_text(json.dumps(result, indent=2), encoding='utf-8')
    text = ('# Measured educational experiment\n\n'
        '## Intended use and target\nRetrospective course demonstration only. Positive label is final grade G3 < 10. '
        'No automated grading, tracking, penalties or consequential student decisions.\n\n'
        '## Data and methodology\nUCI Student Performance mathematics sample: 395 observations from two Portuguese schools. '
        'Exactly 31 features: the 30 school/demographic attributes and G1. G2/G3 never enter the pipeline. '
        'Stratified seed-42 split: 276 train, 59 validation, 60 held-out test. Fit preprocessing on train only. '
        'Select the approved candidate by validation F1; within 0.001 favor Logistic Regression. Threshold remains 0.5.\n\n'
        '## Measured results\n```json\n' + json.dumps(result, indent=2) + '\n```\n\n'
        '## Provenance and reproduction\nModel SHA-256: ' + model_sha + '\n\n'
        'Source SHA-256: ' + split['source_sha256'] + '\n\n'
        'See README, requirements.txt, split_manifest.json and ' + meta_path.name + ' for commands, versions and IDs. '
        'The manifest is checksum-bound, not cryptographically signed.\n\n'
        '## Limitations and interpretation\nSmall retrospective sample and limited geography; uncertainty and domain shift limit generalization. '
        'Validation/test differences must be reported, not repaired by tuning on test. Association is not causation; '
        'no intervention efficacy or reliable first-period availability of every historical attribute is established. '
        'Do not interpret a score as an individual guarantee.\n\n'
        '## Rerun policy\nThe evaluator refuses to overwrite an existing result. Record authorized reproduction in a separate clean checkout; '
        'do not erase unfavorable results or change the frozen model after inspecting test performance.\n')
    Path('docs').mkdir(parents=True, exist_ok=True)
    for filename in ['model-card.md', 'final-evaluation-report.md', 'ml-technical-report.md', 'research-report.md']:
        Path('docs', filename).write_text(text, encoding='utf-8')
    return result

if __name__ == '__main__':
    print(json.dumps(evaluate(), indent=2))
