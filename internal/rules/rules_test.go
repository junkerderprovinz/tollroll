package rules

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestTheFirstMatchingRuleGivesALineItsLevel(t *testing.T) {
	s := Open(filepath.Join(t.TempDir(), "rules.json"))
	if err := s.Set([]Rule{
		{Match: "GET /_matrix/*/sync", App: "containers", Level: Quiet},
		{Match: "smart?ctl", Level: Warn},
		{Match: "timeout", Level: Error},
	}); err != nil {
		t.Fatal(err)
	}
	for _, c := range []struct {
		app, text string
		level     string
		quiet, ok bool
	}{
		{"containers", "Matrix: - INFO - get /_matrix/client/v3/sync?timeout=30000", "info", true, true},
		{"unraid", "GET /_matrix/client/v3/sync?timeout=30000", "error", false, true},
		{"unraid", "SmartXctl says hello", "warn", false, true},
		{"unraid", "smartctl: all fine", "", false, false},
		{"unraid", "disk 3 spun down", "", false, false},
	} {
		level, quiet, ok := s.Level(c.app, c.text)
		if level != c.level || quiet != c.quiet || ok != c.ok {
			t.Errorf("Level(%q, %q) = %q, %v, %v, want %q, %v, %v", c.app, c.text, level, quiet, ok, c.level, c.quiet, c.ok)
		}
	}
}

func TestRulesOutliveARestart(t *testing.T) {
	path := filepath.Join(t.TempDir(), "rules.json")
	want := []Rule{{Match: "mover", Level: Info}}
	if err := Open(path).Set(want); err != nil {
		t.Fatal(err)
	}
	got := Open(path).Get()
	if len(got) != 1 || got[0] != want[0] {
		t.Fatalf("got %+v", got)
	}
	if _, _, ok := Open(path).Level("unraid", "mover: started"); !ok {
		t.Error("a reopened store forgot how to match")
	}
}

func TestABadListIsRefusedAndTheOldOneKept(t *testing.T) {
	s := Open(filepath.Join(t.TempDir(), "rules.json"))
	if err := s.Set([]Rule{{Match: "mover", Level: Info}}); err != nil {
		t.Fatal(err)
	}
	many := make([]Rule, maxRules+1)
	for i := range many {
		many[i] = Rule{Match: "x", Level: Info}
	}
	for name, bad := range map[string][]Rule{
		"no words":     {{Match: "  ", Level: Info}},
		"no level":     {{Match: "x", Level: "loud"}},
		"long words":   {{Match: strings.Repeat("x", maxMatch+1), Level: Info}},
		"long app":     {{Match: "x", App: strings.Repeat("a", maxApp+1), Level: Info}},
		"too many":     many,
		"only a joker": {{Match: "*", Level: Info}},
	} {
		if err := s.Set(bad); !errors.Is(err, ErrRules) {
			t.Errorf("%s: err = %v", name, err)
		}
	}
	if got := s.Get(); len(got) != 1 || got[0].Match != "mover" {
		t.Errorf("the old list is gone: %+v", got)
	}
}

func TestADamagedFileGivesNoRules(t *testing.T) {
	path := filepath.Join(t.TempDir(), "rules.json")
	if err := os.WriteFile(path, []byte("{nope"), 0o600); err != nil {
		t.Fatal(err)
	}
	if got := Open(path).Get(); len(got) != 0 {
		t.Errorf("got %+v", got)
	}
}

func TestWordsAroundARuleAreTrimmed(t *testing.T) {
	s := Open(filepath.Join(t.TempDir(), "rules.json"))
	if err := s.Set([]Rule{{Match: "  mover  ", App: " unraid ", Level: Info}}); err != nil {
		t.Fatal(err)
	}
	if got := s.Get()[0]; got.Match != "mover" || got.App != "unraid" {
		t.Errorf("got %+v", got)
	}
}
