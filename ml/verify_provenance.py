import hashlib, json
from pathlib import Path

def verify_provenance():
    meta_path = Path('ml/models/model_metadata.json') if Path('ml/models/model_metadata.json').exists() else Path('ml/models/model_manifest.json')
    model_path = Path('ml/models/student_risk_v1.pkl')
    assert meta_path.exists(), 'Missing ml/models/model_metadata.json (or model_manifest.json)'
    assert model_path.exists(), 'Missing ml/models/student_risk_v1.pkl'

    manifest = json.loads(meta_path.read_text(encoding='utf-8'))
    expected_sha256 = manifest.get('artifact_sha256') or manifest['sha256']
    current_sha256 = hashlib.sha256(model_path.read_bytes()).hexdigest()
    assert current_sha256 == expected_sha256, f'Provenance violation: {current_sha256} != {expected_sha256}'
    print(f'Model provenance match verified against {meta_path.name}: SHA-256 matches exactly.')
    print(f'Model Version: {manifest.get("model_version", "student_risk_v1")}')
    print(f'Winning Candidate: {manifest.get("winning_model") or manifest.get("model")}')
    print(f'Threshold: {manifest["threshold"]}')

if __name__ == '__main__':
    verify_provenance()