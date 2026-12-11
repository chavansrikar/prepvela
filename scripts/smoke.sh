#!/usr/bin/env bash
# End-to-end smoke test against a running PrepVela instance.
# Usage: BASE_URL=http://localhost:3000 npm run test:smoke
set -euo pipefail
BASE="${BASE_URL:-http://localhost:3000}"
fail() { echo "FAIL: $1" >&2; exit 1; }
code() { curl -s -o /tmp/pv_body -w '%{http_code}' "$@"; }

echo "Checking $BASE"
[ "$(code "$BASE/api/health")" = "200" ] || fail "health endpoint"
[ "$(code "$BASE/")" = "200" ] || fail "landing page"
[ "$(code "$BASE/dashboard")" = "200" ] || fail "dashboard"
[ "$(code "$BASE/practice")" = "200" ] || fail "practice"
[ "$(code "$BASE/courses")" = "200" ] || fail "courses"
[ "$(code "$BASE/pricing")" = "200" ] || fail "pricing"
[ "$(code "$BASE/papers")" = "200" ] || fail "past papers"
[ "$(code "$BASE/api/questions?limit=5")" = "200" ] || fail "questions"

echo "Creating mock session"
curl -s -X POST "$BASE/api/sessions" -H 'Content-Type: application/json' -d '{}' > /tmp/pv_session
python3 - <<'PY'
import json
s=json.load(open('/tmp/pv_session'))['data']
correct={'q_sample_phy_001':'c','q_sample_phy_002':'a','q_sample_chem_001':'b','q_sample_bot_001':'c','q_sample_zoo_001':'b','q_sample_phy_003':'10'}
answers={q:{'selectedOptionIds':[correct[q]],'timeSpentMs':1500,'visited':True,'markedForReview':False} for q in s['questionIds'] if q in correct}
json.dump({'syncVersion':1,'answers':answers},open('/tmp/pv_sync','w'))
open('/tmp/pv_sid','w').write(s['sessionId'])
PY
SID=$(cat /tmp/pv_sid)
[ "$(code -X POST "$BASE/api/sessions/$SID/sync" -H 'Content-Type: application/json' --data-binary @/tmp/pv_sync)" = "200" ] || fail "sync"
[ "$(code -X POST "$BASE/api/sessions/$SID/submit" -H 'Content-Type: application/json' -H "Idempotency-Key: $SID" -d '{}')" = "200" ] || fail "submit"
[ "$(code -X POST "$BASE/api/sessions/$SID/submit" -H 'Content-Type: application/json' -d '{}')" = "409" ] || fail "duplicate submit must be rejected"
[ "$(code "$BASE/api/stats")" = "200" ] || fail "stats"

echo "Security checks"
BAD=$(code -X POST "$BASE/api/admin/papers" -H 'Content-Type: application/json' -d '{}')
[ "$BAD" = "400" ] || [ "$BAD" = "422" ] || [ "$BAD" = "403" ] || fail "invalid paper should be rejected (got $BAD)"
echo "All smoke checks passed."
