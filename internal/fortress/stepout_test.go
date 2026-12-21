package fortress

import (
	"errors"
	"os"
	"path/filepath"
	"testing"
)

func TestTheTileStepsOutAndRejoinsWithoutThePhrase(t *testing.T) {
	url := relayServer(t)
	secret, words := newPhrase(t)
	a := openApp(t, url, secret, "alpha", "Alpha", "cellar", app{id: "alpha", name: "Alpha"})
	dir := filepath.Join(t.TempDir(), "fortress")
	s := openService(t, dir, url)
	if err := s.StepOut(); !errors.Is(err, ErrNotJoined) {
		t.Errorf("stepping out of no fortress = %v, want ErrNotJoined", err)
	}
	if err := s.Rejoin(); !errors.Is(err, ErrNotJoined) {
		t.Errorf("rejoining no fortress = %v, want ErrNotJoined", err)
	}
	if err := s.Join(words); err != nil {
		t.Fatal(err)
	}
	listed := func() bool { return len(tilesOf(a)) == 1 }
	waitFor(t, "alpha to see the tile", listed)

	if err := s.StepOut(); err != nil {
		t.Fatal(err)
	}
	if m := s.Map(); !m.Joined || !m.SteppedOut || m.Device != "tower" || len(m.Members) != 0 {
		t.Errorf("map after stepping out = %+v", m)
	}
	if len(s.Sources()) != 0 {
		t.Error("the tile still reads the others after stepping out")
	}
	waitFor(t, "alpha to stop listing the tile", func() bool { return !listed() })
	if _, err := os.Stat(filepath.Join(dir, "fortress.json")); err != nil {
		t.Errorf("stepping out lost the membership: %v", err)
	}
	if err := s.StepOut(); err != nil {
		t.Errorf("stepping out twice = %v", err)
	}

	if err := s.Rejoin(); err != nil {
		t.Fatal(err)
	}
	if m := s.Map(); !m.Joined || m.SteppedOut || m.Device != "tower" {
		t.Errorf("map after rejoining = %+v", m)
	}
	waitFor(t, "alpha to list the tile again", listed)
	if err := s.Rejoin(); err != nil {
		t.Errorf("rejoining while in = %v", err)
	}
}

func TestTheTileStaysOutAfterARestart(t *testing.T) {
	url := relayServer(t)
	secret, words := newPhrase(t)
	openApp(t, url, secret, "alpha", "Alpha", "cellar", app{id: "alpha", name: "Alpha"})
	dir := filepath.Join(t.TempDir(), "fortress")
	s := openService(t, dir, url)
	if err := s.Join(words); err != nil {
		t.Fatal(err)
	}
	if err := s.StepOut(); err != nil {
		t.Fatal(err)
	}
	if err := s.Close(); err != nil {
		t.Fatal(err)
	}

	again := openService(t, dir, url)
	if m := again.Map(); !m.Joined || !m.SteppedOut || m.Device != "tower" {
		t.Fatalf("after a restart the map is %+v", m)
	}
	if err := again.Rejoin(); err != nil {
		t.Fatal(err)
	}
	waitFor(t, "alpha after rejoining", func() bool { return len(again.Sources()) == 1 })
}

func TestLeavingWhileSteppedOutEndsTheMembership(t *testing.T) {
	url := relayServer(t)
	secret, words := newPhrase(t)
	a := openApp(t, url, secret, "alpha", "Alpha", "cellar", app{id: "alpha", name: "Alpha"})
	dir := filepath.Join(t.TempDir(), "fortress")
	s := openService(t, dir, url)
	if err := s.Join(words); err != nil {
		t.Fatal(err)
	}
	waitFor(t, "alpha to see the tile", func() bool { return len(tilesOf(a)) == 1 })
	if err := s.StepOut(); err != nil {
		t.Fatal(err)
	}
	if err := s.Leave(); err != nil {
		t.Fatal(err)
	}
	if m := s.Map(); m.Joined || m.SteppedOut {
		t.Errorf("map after leaving = %+v", m)
	}
	if _, err := os.Stat(filepath.Join(dir, "fortress.json")); !errors.Is(err, os.ErrNotExist) {
		t.Errorf("the tile kept its membership after leaving: %v", err)
	}
}

func TestJoiningAgainWhileSteppedOutTakesTheTileBackIn(t *testing.T) {
	url := relayServer(t)
	secret, words := newPhrase(t)
	openApp(t, url, secret, "alpha", "Alpha", "cellar", app{id: "alpha", name: "Alpha"})
	s := openService(t, filepath.Join(t.TempDir(), "fortress"), url)
	if err := s.Join(words); err != nil {
		t.Fatal(err)
	}
	if err := s.StepOut(); err != nil {
		t.Fatal(err)
	}
	if err := s.Join(words); err != nil {
		t.Fatal(err)
	}
	if m := s.Map(); !m.Joined || m.SteppedOut {
		t.Errorf("map after joining again = %+v", m)
	}
	waitFor(t, "alpha after joining again", func() bool { return len(s.Sources()) == 1 })
}
