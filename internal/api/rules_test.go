package api

import "testing"

func TestOwnRulesAreKeptAndABadListIsRefused(t *testing.T) {
	e := newEnv(t)
	if code, out := e.do("GET", "/api/rules", ""); code != 200 || len(out["rules"].([]any)) != 0 {
		t.Fatalf("%d %v", code, out)
	}
	if code, out := e.do("PUT", "/api/rules", `{"rules":[{"match":"GET /_matrix/*/sync","app":"containers","level":"quiet"}]}`); code != 200 || len(out["rules"].([]any)) != 1 {
		t.Fatalf("%d %v", code, out)
	}
	if _, out := e.do("GET", "/api/rules", ""); out["rules"].([]any)[0].(map[string]any)["level"] != "quiet" {
		t.Errorf("%v after saving", out)
	}
	if code, out := e.do("PUT", "/api/rules", `{"rules":[{"match":"x","level":"loud"}]}`); code != 400 || out["error"] != "invalid" {
		t.Errorf("%d %v", code, out)
	}
}
