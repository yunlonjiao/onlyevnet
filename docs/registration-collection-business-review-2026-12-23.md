# Registration and collection business review (2026-12-23)

Scope: static review of `cloud/src/forms/signup.js`, `forms/collect.js`,
`forms/submissions.js`, `forms/questions.js`, plus the local cloud API suite.
No field policy, admission rule, waitlist rule, or withdrawal policy was changed.

## Data/version model found

- signup config fields carry permanent `key` values; edits generate a fresh key
  for a new question instead of reusing a deleted field's key.
- each signup stores `data_json` with answer snapshots `{fieldId,label,value}`
  and `fields` `{id,label}` at submission time, plus `waitlisted`.
- submissions send the rendered `revision`; both the initial public read and
  the guarded INSERT reject a stale revision with `FORM_CHANGED`.
- admission approval is guarded by `admissionLimit`; pending entries are
  waitlisted when allowed and the capacity is already full.
- collection entries store a free-form object (name/type/intro/contact/logo/
  products) with a separate 300-entry limit; review is pending/approved/rejected.

## D01–D15 coverage map

| # | Review scenario | Evidence / result |
|---|---|---|
| D01 | delete a field used by old submissions | answer/fields snapshot is stored on entries; **partial explicit test gap** for deleting after submissions then reading old entries/export |
| D02 | rename a field | label is snapshotted per answer; stable key contract covers; **no dedicated rename+CSV assertion found** |
| D03 | reorder fields | field keys, not array positions, link answers; existing field-id edit test covers key stability |
| D04 | change field type | current schema has label/required/long only; no richer type field to review. **No new type policy added** |
| D05 | delete then add same-name field | new question gets a fresh key; `replacing a signup question never gives the new answer a deleted field ID` |
| D06 | edit form while visitor fills | revision checked on info, submit, and guarded insert; `sign-up field ids survive edits and a stale page cannot submit into new questions` |
| D07 | simultaneous submissions for last slot | `two submissions compete for one remaining signup slot`; `submission writes apply each existing limit independently by project` |
| D08 | waitlist vs normal pending | `waitlisted signups are distinguishable on the stored entry`; waitlist gated by allowWaitlist and admission limit |
| D09 | old page submits after close | public submit checks open and stale revision; **no dedicated close-while-page-open test identified** |
| D10 | historical multi-version CSV export | answer snapshots retain per-entry labels; **CSV export behavior was not verified in this review** |
| D11 | adopted collect/upload image | `published snapshot and collect entry references are indexed and retired independently`; `abandoned collect uploads are released after the grace period but submitted ones are kept` |
| D12 | original submission withdrawn after adoption | **no dedicated test found**; media retain/release tests exist for collect entries, but not full approved→withdrawn policy |
| D13 | project delete with historical submissions | **no dedicated signup/collection retention test found**; general project trash/purge tests exist |
| D14 | restore project's forms and entries | **no dedicated form/entry restore test found**; general trash→restore media test exists |
| D15 | network failure message accuracy | **frontend/end-to-end network failure coverage not verified** |

## Review notes

- Existing tests give strong coverage of field-key stability, stale revision
  protection, admission capacity/waitlist concurrency, and media references.
- Gaps D01/D02/D09/D10/D12/D13/D14/D15 should not be read as confirmed bugs;
  they are scenarios without dedicated regression evidence in this review.
- Policy decisions (withdrawal permissions, waitlist ordering, retention of
  deleted-project submissions, CSV format) remain for product/owner approval;
  no new automatic deletion or blocking rule was added.
