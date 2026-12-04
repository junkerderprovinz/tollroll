package api

import "testing"

func TestTheComponentsNameYggdrasilAndAgeWithTheirLicences(t *testing.T) {
	code, out := newEnv(t).do("GET", "/api/components", "")
	if code != 200 {
		t.Fatalf("code %d", code)
	}
	got := map[string]map[string]any{}
	for _, c := range out["components"].([]any) {
		c := c.(map[string]any)
		got[c["name"].(string)] = c
	}
	for _, name := range []string{"Yggdrasil", "age"} {
		c := got[name]
		if c == nil {
			t.Fatalf("%s is missing from %v", name, out)
		}
		for _, k := range []string{"version", "repoUrl", "license", "licenseUrl"} {
			if c[k] == "" || c[k] == nil {
				t.Errorf("%s has no %s: %v", name, k, c)
			}
		}
	}
	if got["age"]["version"] != "v1.4.0" {
		t.Errorf("age = %v, want the version go.mod pins", got["age"]["version"])
	}
}
