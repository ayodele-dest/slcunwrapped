#!/usr/bin/env python3
"""Dependency-free structural check for the draft content. Not a factual approval tool."""
import json
from pathlib import Path
from datetime import date
import sys

ROOT = Path(__file__).resolve().parents[1]
C = json.loads((ROOT / "content/2026.json").read_text(encoding="utf-8"))
Q = json.loads((ROOT / "content/questions.json").read_text(encoding="utf-8"))
errors = []
def check(ok, message):
    if not ok:
        errors.append(message)

statuses = {"confirmed", "provisional", "likely_cancelled", "cancelled", "upcoming", "pending"}
def valid_record(r, label):
    check(r.get("status") in statuses, f"{label}: invalid status")
    check(isinstance(r.get("approved"), bool), f"{label}: missing boolean approval")
    check(not r.get("approved") or r.get("status") == "confirmed", f"{label}: approved but not confirmed")

def unique(records,label):
    ids=[r.get("id") for r in records]
    check(all(isinstance(x,str) and x for x in ids),f"{label}: empty id")
    check(len(set(ids))==len(ids),f"{label}: duplicate ids")
    return set(ids)

check(C["contentVersion"] == Q["contentVersion"], "Content version mismatch")
check(C["schemaVersion"] == Q["schemaVersion"] == 1, "Unexpected schema version")
check(sum(C["scoring"]["weights"].values()) == 100, "Score weights do not sum to 100")
check(all(v > 0 for v in C["scoring"]["weights"].values()), "Non-positive category weight")
check(sorted(t["month"] for t in C["themes"]) == list(range(1,13)), "Expected exactly twelve theme months")
check(not next(t for t in C["themes"] if t["month"]==12)["scoreEligible"],"December must be unscored")
for field in ["annualTheme","mission","vision","tagline"]:
    valid_record(C[field],field)
expr_ids=unique(C["expressions"],"expressions")
event_ids=unique(C["events"],"events")
theme_ids=unique(C["themes"],"themes")
milestone_ids=unique(C["otherMilestones"],"milestones")
identity_ids=unique(C.get("identityFacts",[]),"identity facts")
question_ids=unique(Q["questions"],"questions")
refs={"annualTheme":C["annualTheme"],"tagline":C["tagline"],"mission":C["mission"],"vision":C["vision"]}
for records in (C["expressions"], C["events"], C["themes"], C["otherMilestones"], C.get("identityFacts",[])):
    for r in records:
        valid_record(r,r["id"])
        check(r["id"] not in refs, f"Duplicate source ID: {r['id']}")
        refs[r["id"]]=r
for e in C["events"]:
    if e.get("expressionId") is not None:
        check(e["expressionId"] in expr_ids,f"{e['id']}: unknown expression")
    if e.get("scoreEligible"):
        check(e.get("scope")=="global" and e.get("audience")=="general",
              f"{e['id']}: non-global or restricted scoring candidate")
    if e.get("actualDate"):
        try:
            d=date.fromisoformat(e["actualDate"])
            check(d.year==C["year"],f"{e['id']}: actual date outside year")
            check(e.get("actualMonth")==d.month,f"{e['id']}: actual month mismatch")
        except ValueError:
            errors.append(f"{e['id']}: invalid actual date")
    if e.get("actualMonth") is not None:
        check(1<=e["actualMonth"]<=12,f"{e['id']}: invalid month")
    theme = e.get("theme")
    if isinstance(theme, dict):
        valid_record(theme,e["id"]+".theme")
        refs[e["id"]+".theme"]=theme
    elif theme is not None:
        # A display-only event theme is not an independently approved quiz source.
        check(isinstance(theme, str) and bool(theme.strip()), f"{e['id']}: invalid theme")
for q in Q["questions"]:
    qid=q["id"]
    valid_record(q,qid)
    check(q["category"] in C["scoring"]["weights"], f"{qid}: invalid category")
    check(q["maxScore"]>0,f"{qid}: non-positive max score")
    options=q.get("options",[])
    opt_ids=unique(options,qid+" options")
    if q["format"]=="single_choice":
        check(len(options)>=2, f"{qid}: insufficient options")
        check(len({o["label"] for o in options})==len(options),f"{qid}: duplicate option labels")
        if q["category"] in {"themes","identity","trivia"}:
            check(q.get("correctOptionId") in opt_ids,f"{qid}: unknown correct choice")
        else:
            check(all(0<=o.get("rawScore",-1)<=q["maxScore"] for o in options),f"{qid}: raw score out of bounds")
    if q["format"]=="fill_in" and q["approved"]:
        check(bool(q.get("prompt") and q.get("acceptedAnswers")), f"{qid}: missing approved fill-in")
    for ref in q.get("eligibility",{}).get("sourceIds",[]):
        check(ref in refs,f"{qid}: unknown reference {ref}")
        if q["approved"] and ref in refs:
            check(refs[ref].get("status")=="confirmed" and refs[ref].get("approved"),f"{qid}: source not approved {ref}")
    if q["category"]=="themes":
        check(q.get("eligibility",{}).get("month") in range(1,12),f"{qid}: invalid scored theme month")
    if q["approved"]:
        check(bool(q.get("prompt")),f"{qid}: missing prompt")
if errors:
    for e in errors: print("ERROR:",e,file=sys.stderr)
    sys.exit(1)
print(f"Content structure valid: {len(C['themes'])} themes, {len(C['events'])} programme records, {len(Q['questions'])} question drafts.")
print(f"Approved questions: {sum(q['approved'] for q in Q['questions'])}. Structural validation does not constitute editorial approval.")
