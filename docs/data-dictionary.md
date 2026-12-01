# Data dictionary and validation policy

## Source
- Student Performance dataset, UCI Machine Learning Repository: https://archive.ics.uci.edu/dataset/320/student+performance
- Citation: Cortez, P. (2008). Student Performance [Dataset]. https://doi.org/10.24432/C5TG7T
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
- Original paper: P. Cortez and A. Silva (2008), "Using data mining to predict secondary school student performance", Proceedings of the 5th Annual Future Business Technology Conference.
- Source audit (checksum, measured checks, ethical notice): [data-audit.md](data-audit.md)
- The "Meaning" column follows the dataset description published by UCI.

## The 31 input features
Accepted values and ranges are those enforced by `src/validators/studentSchema.js`. Header names are case-sensitive.

| Feature | Type | Accepted values | Meaning |
|---|---|---|---|
| `school` | category | GP, MS | Student's school: GP Gabriel Pereira, MS Mousinho da Silveira |
| `sex` | category | F, M | Student's sex |
| `age` | integer | 15 to 22 | Age in years |
| `address` | category | U, R | Urban or rural home |
| `famsize` | category | LE3, GT3 | Family size: up to 3, or more than 3 |
| `Pstatus` | category | T, A | Parents living together or apart |
| `Medu` | integer | 0 to 4 | Mother's education: 0 none, 1 primary (4th grade), 2 5th to 9th grade, 3 secondary, 4 higher |
| `Fedu` | integer | 0 to 4 | Father's education: 0 none, 1 primary (4th grade), 2 5th to 9th grade, 3 secondary, 4 higher |
| `Mjob` | category | teacher, health, services, at_home, other | Mother's job: health = health care related, services = civil services (e.g. administrative or police) |
| `Fjob` | category | teacher, health, services, at_home, other | Father's job: health = health care related, services = civil services (e.g. administrative or police) |
| `reason` | category | home, reputation, course, other | Reason for choosing the school: close to home, school reputation, course preference, other |
| `guardian` | category | mother, father, other | Student's guardian |
| `traveltime` | integer | 1 to 4 | Home to school travel time: 1 under 15 min, 2 15 to 30 min, 3 30 min to 1 hour, 4 over 1 hour |
| `studytime` | integer | 1 to 4 | Weekly study time: 1 under 2 hours, 2 2 to 5 hours, 3 5 to 10 hours, 4 over 10 hours |
| `failures` | integer | 0 to 4 | Number of past class failures, coded by UCI as n if 1 <= n < 3, else 4 |
| `schoolsup` | category | yes, no | Extra educational support from the school |
| `famsup` | category | yes, no | Educational support from the family |
| `paid` | category | yes, no | Extra paid classes within the course subject (Math for student-mat.csv) |
| `activities` | category | yes, no | Extra-curricular activities |
| `nursery` | category | yes, no | Attended nursery school |
| `higher` | category | yes, no | Wants to take higher education |
| `internet` | category | yes, no | Internet access at home |
| `romantic` | category | yes, no | In a romantic relationship |
| `famrel` | integer | 1 to 5 | Quality of family relationships (1 very bad to 5 excellent) |
| `freetime` | integer | 1 to 5 | Free time after school (1 very low to 5 very high) |
| `goout` | integer | 1 to 5 | Going out with friends (1 very low to 5 very high) |
| `Dalc` | integer | 1 to 5 | Workday alcohol consumption (1 very low to 5 very high) |
| `Walc` | integer | 1 to 5 | Weekend alcohol consumption (1 very low to 5 very high) |
| `health` | integer | 1 to 5 | Current health status (1 very bad to 5 very good) |
| `absences` | integer | 0 to 93 | Number of school absences |
| `G1` | integer | 0 to 20 | First period grade |

## Not stored or not used as input
- `G2` and `G3` (later grades) are accepted in an uploaded file only to be discarded. They are never stored and never used as features, to prevent target leakage.
- `row_identifier` / `student_row_id` are optional synthetic labels (letters, digits, `_` or `-`, 1 to 64 characters). Without them the import creates ROW-001, ROW-002, and so on. They are not personal identifiers.

## Validation policy
Full contract: [import-contract.md](import-contract.md).
- File: name ends in `.csv`, valid UTF-8, at most 1 MiB, comma or semicolon separated (RFC 4180 quoting), 1 to 500 rows, unique non-empty header names.
- Columns: all 31 features are mandatory and matched by exact header name, in any order. Unknown columns reject the file.
- Values: every numeric feature must be an integer inside its range and every category one of its listed values. Empty values are rejected.
- Row labels: must match the pattern above and be unique within the file.
- Errors: at most 50 messages are reported.
- Validate before writing: any problem rejects the whole file and nothing is saved. A valid file is saved in a single transaction (dataset and all rows, or nothing). The raw upload is never kept.
