# Data appendix: Student Performance dataset

This appendix describes the data used by the project: where it comes from, which columns the application accepts, what is stored, and what its limits are. The migrations and the tests are the source of truth for the implemented database; this document explains them.

## 1. Source and citation
- Dataset: Student Performance, UCI Machine Learning Repository. Subject used: Mathematics, file `student-mat.csv` (a copy is kept at `data/student-mat.csv`).
- Page: https://archive.ics.uci.edu/dataset/320/student+performance
- Download: https://archive.ics.uci.edu/static/public/320/student+performance.zip
- SHA-256 of `student-mat.csv`: `e47f9ee225e1ee6e69b7564e6dac7123e80b8486677fe111f351964cef5dec80` (recorded in `docs/data-audit.md`).
- Citation: Cortez, P. (2008). Student Performance [Dataset]. UCI Machine Learning Repository. https://doi.org/10.24432/C5TG7T
- Original paper: P. Cortez and A. Silva (2008), "Using data mining to predict secondary school student performance", Proceedings of the 5th Annual Future Business Technology Conference.
- License: Creative Commons Attribution 4.0 (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/
- Audit details: [data-audit.md](data-audit.md). Column meanings and validation rules: [data-dictionary.md](data-dictionary.md). Import rules: [import-contract.md](import-contract.md).

## 2. What the file contains
The audit measured, on `student-mat.csv`: 395 rows, 33 columns, separator `;`, 0 missing cells, 0 invalid cells and 0 exact duplicate rows. The data come from two Portuguese schools (GP and MS) and were collected from school reports and questionnaires.

## 3. The 33 attributes
"Input" tells whether the column is one of the 31 canonical model inputs accepted by the application. Ranges and values are those enforced by `src/validators/studentSchema.js`.

| # | Attribute | Type | Accepted values | Input | Meaning |
|---|---|---|---|---|---|
| 1 | `school` | category | GP, MS | yes | Student's school: GP Gabriel Pereira, MS Mousinho da Silveira |
| 2 | `sex` | category | F, M | yes | Student's sex |
| 3 | `age` | integer | 15 to 22 | yes | Age in years |
| 4 | `address` | category | U, R | yes | Urban or rural home |
| 5 | `famsize` | category | LE3, GT3 | yes | Family size: up to 3, or more than 3 |
| 6 | `Pstatus` | category | T, A | yes | Parents living together or apart |
| 7 | `Medu` | integer | 0 to 4 | yes | Mother's education: 0 none, 1 primary (4th grade), 2 5th to 9th grade, 3 secondary, 4 higher |
| 8 | `Fedu` | integer | 0 to 4 | yes | Father's education, same scale as `Medu` |
| 9 | `Mjob` | category | teacher, health, services, at_home, other | yes | Mother's job |
| 10 | `Fjob` | category | teacher, health, services, at_home, other | yes | Father's job |
| 11 | `reason` | category | home, reputation, course, other | yes | Reason for choosing the school |
| 12 | `guardian` | category | mother, father, other | yes | Student's guardian |
| 13 | `traveltime` | integer | 1 to 4 | yes | Travel time to school: 1 under 15 min, 2 15 to 30 min, 3 30 min to 1 hour, 4 over 1 hour |
| 14 | `studytime` | integer | 1 to 4 | yes | Weekly study time: 1 under 2 hours, 2 2 to 5 hours, 3 5 to 10 hours, 4 over 10 hours |
| 15 | `failures` | integer | 0 to 4 | yes | Past class failures, coded by UCI as n if 1 <= n < 3, else 4. In this file only 0 to 3 appear |
| 16 | `schoolsup` | category | yes, no | yes | Extra educational support from the school |
| 17 | `famsup` | category | yes, no | yes | Educational support from the family |
| 18 | `paid` | category | yes, no | yes | Extra paid classes in the course subject (Mathematics) |
| 19 | `activities` | category | yes, no | yes | Extra-curricular activities |
| 20 | `nursery` | category | yes, no | yes | Attended nursery school |
| 21 | `higher` | category | yes, no | yes | Wants to take higher education |
| 22 | `internet` | category | yes, no | yes | Internet access at home |
| 23 | `romantic` | category | yes, no | yes | In a romantic relationship |
| 24 | `famrel` | integer | 1 to 5 | yes | Quality of family relationships (1 very bad to 5 excellent) |
| 25 | `freetime` | integer | 1 to 5 | yes | Free time after school (1 very low to 5 very high) |
| 26 | `goout` | integer | 1 to 5 | yes | Going out with friends (1 very low to 5 very high) |
| 27 | `Dalc` | integer | 1 to 5 | yes | Workday alcohol consumption (1 very low to 5 very high) |
| 28 | `Walc` | integer | 1 to 5 | yes | Weekend alcohol consumption (1 very low to 5 very high) |
| 29 | `health` | integer | 1 to 5 | yes | Current health status (1 very bad to 5 very good) |
| 30 | `absences` | integer | 0 to 93 | yes | Number of school absences |
| 31 | `G1` | integer | 0 to 20 | yes | First period grade |
| 32 | `G2` | integer | 0 to 20 | no | Second period grade. Accepted in an upload only to be discarded |
| 33 | `G3` | integer | 0 to 20 | no | Final grade, the offline target. Accepted in an upload only to be discarded |

## 4. Missing values
The source file has no missing values. The application does not impute anything: an uploaded file with a missing column or an empty value is rejected as a whole and nothing is saved.

## 5. Target and approved columns
- Approved model inputs: the 31 columns marked "yes" above. `G2` and `G3` are excluded to prevent target leakage.
- Offline target (evaluation only): class 1 if `G3` is below 10, otherwise class 0. Rows with `G3` = 0 are kept (see [evaluation-protocol.md](evaluation-protocol.md)). The application never stores `G3`.
- In the application, a prediction is flagged as at risk when its risk score is at least the threshold of the run (0.5 for the frozen model).

## 6. Retention
- The uploaded file is read in memory and discarded. It is never written to disk.
- Stored per dataset: the file name, the number of rows and the G1 statistics (count, mean, minimum, maximum).
- Stored per row: a synthetic row identifier (ROW-001, ROW-002, ...), its position, the 31 approved features and G1. No other identifier is stored.
- Stored per run: model version, schema version, threshold, creation time, record counts, and one risk score and flag per row.
- Login sessions are kept in the same database file.
- Data stays in the database file until the file is deleted. The demo reset removes all of it.

## 7. Disposable seed and demo handling
- Local database file: `data/app.sqlite` (Docker: `/app/data/app.db`). Both are ignored by Git.
- Create a fresh database with `npm run migrate` and `npm run seed`. The seed creates one synthetic demo account (`admin` / `password123`), for demonstration only. The Docker image runs the seed at every start (`npm run seed && npm start`), so a deployed container always has this account.
- The demo reset is a deliberate manual recreation of a disposable database. Full steps and what is lost: [database-setup.md](database-setup.md).
- Use only the public UCI file or the synthetic examples (`data/examples/student_two_rows.csv`). Never load data about real students into the demo.

## 8. Known limits
- The data come from two Portuguese schools and one subject (Mathematics, 395 records). Results do not transfer automatically to other students.
- Several columns (study time, free time, alcohol use) are self-reported in questionnaires.
- Only `G1` is known to exist after the first grading period. When the other features were collected is unverified, so results are retrospective and make no claim about real early warning.
- The validation and test sets are small (about 60 records and about 20 positive cases each), so scores are imprecise.
- Predictions are statistical risk estimates, not decisions about students. They must not be used for academic tracking or penalties without human review.
- Import limits: valid UTF-8, at most 1 MiB and 500 rows, exact column names, all 31 columns present, at most 50 error messages reported.
- Database limits: a single local SQLite file, no backup or restore procedure, and integrity triggers that cover inserts only, not later updates.
- The demo credentials are public (`admin` / `password123`). Anyone who can reach a deployed instance can sign in with them, so load only the public UCI file or the synthetic examples.
- This is a course prototype. Its evidence does not establish production readiness.
