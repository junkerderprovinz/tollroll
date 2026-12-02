// Package rules keeps the user's own rules for the log: a line that matches
// one takes the level it names, whatever TollRoll would have guessed.
package rules

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
)

// The levels a rule can give. Quiet is info that folds away with the routine
// lines.
const (
	Error = "error"
	Warn  = "warn"
	Info  = "info"
	Quiet = "quiet"
)

const (
	maxRules = 100
	maxMatch = 200
	maxApp   = 60
)

// ErrRules refuses a list the settings page should not have sent.
var ErrRules = errors.New("rules: not a valid list")

// Rule gives every line that holds Match the level Level. In Match a * stands
// for any run of characters and a ? for one, case does not count, and App,
// when set, keeps the rule to the lines of that app.
type Rule struct {
	Match string `json:"match"`
	App   string `json:"app,omitempty"`
	Level string `json:"level"`
}

// Store holds the rules and writes every change to its file. It is safe for
// concurrent use.
type Store struct {
	path string

	mu    sync.Mutex
	rules []Rule
	match []*regexp.Regexp
}

// Open reads the rules from path. A missing or damaged file gives none.
func Open(path string) *Store {
	s := &Store{path: path}
	var r []Rule
	if b, err := os.ReadFile(path); err == nil && json.Unmarshal(b, &r) == nil {
		if r, err := tidy(r); err == nil {
			s.rules, s.match = r, compile(r)
		}
	}
	return s
}

// Get returns the rules in their order.
func (s *Store) Get() []Rule {
	s.mu.Lock()
	defer s.mu.Unlock()
	return append([]Rule{}, s.rules...)
}

// Set saves r, or refuses it with ErrRules and keeps the old rules.
func (s *Store) Set(r []Rule) error {
	r, err := tidy(r)
	if err != nil {
		return err
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	b, err := json.Marshal(r)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(s.path), 0o700); err != nil {
		return err
	}
	tmp := s.path + ".tmp"
	if err := os.WriteFile(tmp, append(b, '\n'), 0o600); err != nil {
		return err
	}
	if err := os.Rename(tmp, s.path); err != nil {
		return err
	}
	s.rules, s.match = r, compile(r)
	return nil
}

// Level returns the level the first rule that matches text gives a line of
// app, as a level of the log and whether it folds away. ok is false when no
// rule matches.
func (s *Store) Level(app, text string) (level string, quiet, ok bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	for i, r := range s.rules {
		if (r.App == "" || r.App == app) && s.match[i].MatchString(text) {
			if r.Level == Quiet {
				return Info, true, true
			}
			return r.Level, false, true
		}
	}
	return "", false, false
}

func tidy(r []Rule) ([]Rule, error) {
	if len(r) > maxRules {
		return nil, ErrRules
	}
	out := make([]Rule, 0, len(r))
	for _, x := range r {
		x.Match, x.App = strings.TrimSpace(x.Match), strings.TrimSpace(x.App)
		if strings.Trim(x.Match, "*? ") == "" || len(x.Match) > maxMatch || len(x.App) > maxApp {
			return nil, ErrRules
		}
		if x.Level != Error && x.Level != Warn && x.Level != Info && x.Level != Quiet {
			return nil, ErrRules
		}
		out = append(out, x)
	}
	return out, nil
}

func compile(r []Rule) []*regexp.Regexp {
	out := make([]*regexp.Regexp, len(r))
	for i, x := range r {
		out[i] = pattern(x.Match)
	}
	return out
}

// pattern turns words with * and ? into an expression that finds them
// anywhere in a line, case not counting.
func pattern(words string) *regexp.Regexp {
	q := regexp.QuoteMeta(words)
	q = strings.NewReplacer(`\*`, `.*`, `\?`, `.`).Replace(q)
	return regexp.MustCompile(`(?is)` + q)
}
