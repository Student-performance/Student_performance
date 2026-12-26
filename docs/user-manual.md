# Setup Rehearsal Evidence

## 1. Environment Requirements

| Requirement | Required Version | Observed Version | Result |
|---|---|---|---|
| PowerShell | 7.4 or newer | 7.7.1 | Passed |
| Node.js | 24.x | 24.13.0 | Passed |
| Python | 3.12.x | 3.14.2 | Not met |

Python 3.14.2 does not meet the project's Python 3.12 requirement.

## 2. Initial Environment Inspection

The following files and directories were checked from the repository root:

| Item | Observed Result |
|---|---|
| `package-lock.json` | Present |
| `node_modules/` | Present |
| `.env.example` | Present |
| `.env` | Not present |
| `requirements.txt` | Present |
| `.venv/Scripts/python.exe` | Not present |

## 3. Setup and Verification Evidence

The README setup and verification commands were reviewed.

| Check | Result |
|---|---|
| Node.js version | Verified: 24.13.0 |
| Python version | Verified: 3.14.2; required 3.12.x |
| Dependency installation (`npm ci`) | Not run |
| Python virtual environment and package installation | Not run |
| Database migrations | Not run |
| Database seeding | Not run |
| Node test suite (`npm test`) | Not run |
| Frozen prediction CLI | Not run |
| Application startup (`npm start`) | Not run |
| Authentication and security check | Not run |
| Manual browser verification | Not run |

## 4. Limitations and Outstanding Verification

The local environment does not meet the required Python version. The project-specific Python virtual environment is also absent.

Dependency installation and application execution were not attempted during this rehearsal. Consequently, migration, seeding, automated tests, prediction CLI, application startup, and browser verification remain unverified.

A complete clean-environment rehearsal using Node.js 24 and Python 3.12 is still required.

## 5. Evidence Status

This document records the environment checks actually performed and identifies the setup and runtime checks that remain outstanding. No unperformed checks are marked as successful.


# Student Performance Early Warning System: User Manual

## 1. Getting Started

- Navigate to `http://localhost:3000/login`.
- Register a new educator account or sign in using existing credentials.
- After signing in, access your datasets from the datasets page.

## 2. Uploading a Student Dataset

- Select **Upload New Dataset**.
- Choose a valid student-performance CSV file, such as `student-mat.csv`.
- The original UCI Mathematics dataset contains 33 columns.
- During ingestion, the application extracts 31 canonical features and excludes `G2` and `G3`.
- The system validates the CSV headers, data types, and values.
- If validation errors occur, review the reported row and column information and correct the CSV before uploading again.

## 3. Viewing Student Information

- Open an uploaded dataset from the datasets page.
- Review the student records and descriptive statistics.
- The dataset view provides G1 summary statistics and paginated student records.
- Use the available pagination controls to navigate through the records.

## 4. Running Risk Predictions

- Open an uploaded dataset.
- Select **Run Risk Prediction**.
- The application sends the student features to the frozen prediction model, `student_risk_v1`.
- A prediction run is saved and can be opened from its results page.

## 5. Understanding Risk Scores

- Risk scores are probabilities between 0.00 and 1.00.
- They represent the model's estimated likelihood that a student's final grade will be below 10/20.
- The classification threshold is 0.50.
- Students meeting or exceeding this threshold are classified as **At-Risk**.
- These predictions are supportive indicators and must not replace professional educator judgement.

## 6. Evaluation Transparency

- Navigate to the Evaluation page to review the model's evaluation results.
- Review the reported accuracy, precision, recall, F1 score, and ROC AUC.
- The page distinguishes validation results from final held-out test results.
- The held-out test results provide an independent assessment of model performance.
- These aggregate metrics describe model performance; they do not guarantee an individual student's outcome.

## 7. Help and Guidance

- Open the Help page for additional application guidance and explanations of model terminology.
- Use the evaluation information to understand the model's limitations before interpreting prediction results.



## 8. Interface Layout Reference

The following layouts illustrate the main application screens. They are documentation examples, not screenshots or actual records.

### 8.1 Registration and Login Forms

**Registration**

| Field | Purpose |
|---|---|
| Username | Account identification |
| Email | Account contact information |
| Password | Account security |
| Confirm Password | Verify password entry |
| Register | Submit registration |

**Login**

| Field | Purpose |
|---|---|
| Email / Username | Identify the registered account |
| Password | Authenticate the user |
| Login | Submit login credentials |

### 8.2 Dataset Upload Form

| Form Element | Description |
|---|---|
| File selector | Choose a student-performance CSV file |
| Upload button | Submit the selected dataset |
| Validation feedback | Display upload errors when present |

### 8.3 Dataset Statistics and Student Records

| Information | Description |
|---|---|
| Dataset name | Uploaded CSV filename |
| Student records | Paginated dataset entries |
| G1 summary statistics | Descriptive information about prior grades |

### 8.4 Example Prediction Results Layout

The following is an illustrative layout. The student records and values are placeholders.

```text
+-----------------------------------------------------------------------+
| Prediction Results: student-mat.csv                 Run ID: EXAMPLE   |
| Model: student_risk_v1 | Threshold: 0.50                              |
+-----------------------------------------------------------------------+
| Row ID   | G1 Grade | Risk Score | Status                              |
|----------|----------|------------|-------------------------------------|
| ROW-001  | 5 / 20   | 0.74       | [ At-Risk ]                         |
| ROW-002  | 14 / 20  | 0.18       | [ Clear ]                           |
+-----------------------------------------------------------------------+
```

### 8.5 Evaluation Metrics

| Metric | Meaning |
|---|---|
| Accuracy | Share of correctly classified records |
| Precision | Share of flagged students who are truly at risk |
| Recall | Share of truly at-risk students correctly flagged |
| F1 Score | Balance between precision and recall |
| ROC AUC | Ability to rank at-risk students above other students |

### 8.6 Common Errors and Guidance

| Error or Situation | Recommended Action |
|---|---|
| Invalid CSV headers | Check that the CSV contains the required columns |
| Invalid data values | Correct the reported row and column values |
| Missing dataset | Upload a valid dataset before requesting predictions |
| Prediction unavailable | Check that the frozen model artifacts and Python environment are available |
| Evaluation results unavailable | Check whether the held-out evaluation artifact has been supplied |
| Login failure | Verify the account credentials or register an account |
| Connection refused | Ensure the application server is running |

These layouts provide a readable reference for the main user workflows without depending on screenshots or fixed screen dimensions.


## 9. Final Verification Walkthrough

### 9.1 Demonstration Data and Privacy

Use synthetic demonstration accounts, CSV records, and placeholder identifiers when presenting the application.

- Do not display real passwords, session secrets, or private credentials.
- Do not expose real student names or identifying information.
- Example identifiers such as `ROW-001` are illustrative only.

### 9.2 Registration and Login

Demonstration flow:

1. Open the registration page.
2. Create a disposable demonstration account.
3. Log in using the newly registered credentials.
4. Navigate to the authenticated dataset area.
5. Confirm that the authenticated session remains active while navigating.

**Verification status:** Joint clean-environment verification pending.

### 9.3 Dataset Upload

1. Open the dataset upload page.
2. Select a synthetic or approved demonstration CSV.
3. Submit the file.
4. Review the upload result and any validation feedback.
5. Open the uploaded dataset and inspect its descriptive statistics.

**Verification status:** Joint upload verification pending.

### 9.4 Prediction and Saved Results

1. Open the uploaded dataset.
2. Trigger a prediction run.
3. Review the saved prediction results.
4. Inspect the risk probability values and classification badges.

Illustrative result:

| Row ID | Risk Score | Status |
|---|---:|---|
| ROW-001 | 0.74 | At-Risk |
| ROW-002 | 0.18 | Clear |

The values above are synthetic examples, not observed prediction results.

**Verification status:** Prediction execution time, saved-result persistence, and badge rendering require joint verification.

### 9.5 Unavailable Evaluation Results

If the held-out evaluation artifact is unavailable, the evaluation page may report that evaluation results cannot currently be displayed.

Users should not interpret missing evaluation data as evidence of good or poor model performance.

### 9.6 Failed or Unavailable Model Behavior

If the frozen prediction model, Python executable, or required dependencies are unavailable, prediction execution may fail.

The user should receive an appropriate error message rather than being shown fabricated prediction results.

A failed prediction must not be presented as a successful run.

### 9.7 Joint Verification Record

| Verification Item | Observed Outcome |
|---|---|
| Clean database initialization | Pending W3 verification |
| User registration and session persistence | Pending joint verification |
| CSV upload | Pending joint verification |
| Prediction execution under 2 seconds | Not measured |
| Saved results and risk badges | Pending joint verification |
| Evaluation unavailable state | Documented; runtime verification pending |
| Failed model behavior | Documented; runtime verification pending |

**Overall status:** Joint W2/W3 demonstration rehearsal has not yet been completed. No zero-blocker or successful verification claim is made until the checks have actually been performed.


## 10. UI Defense Speaking Notes

### Two-Minute Application Walkthrough

**1. Dashboard and Navigation**

"Here we see the educator dashboard, designed with the project's Donezo design tokens for a consistent and accessible interface."

**2. Dataset Upload**

"When an educator uploads a student cohort, the system validates the required 31 canonical features before saving the dataset."

**3. Prediction Results**

"After prediction, the application presents student risk probabilities alongside clear status badges, so results are not communicated through colour alone."

**4. Evaluation Transparency**

"The evaluation page presents aggregate model performance, distinguishing validation results from the independent held-out test results."

**5. Closing**

"These tools support educators in reviewing student performance and identifying potential risks. They are decision-support indicators, not replacements for professional judgement."

### Release Candidate Acceptance Record

| Item | Status |
|---|---|
| Release candidate commit | Pending team confirmation |
| Short acceptance journey | Pending execution |
| UI walkthrough | Speaking notes prepared |
| Final acceptance outcome | Pending verification |