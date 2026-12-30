// Package api serves the tile and the settings page. It listens only on the
// service's unix socket, so the one way in is the PHP proxy behind the
// Unraid login. No answer ever carries a secret.
package api

import (
	"encoding/json"
	"errors"
	"net/http"
	"regexp"

	"github.com/junkerderprovinz/parleyport/kit/components"
	"github.com/junkerderprovinz/parleyport/kit/group"
	"github.com/junkerderprovinz/parleyport/kit/notify"

	"github.com/junkerderprovinz/tollroll/internal/advisor"
	"github.com/junkerderprovinz/tollroll/internal/alert"
	"github.com/junkerderprovinz/tollroll/internal/board"
	"github.com/junkerderprovinz/tollroll/internal/channels"
	"github.com/junkerderprovinz/tollroll/internal/fortress"
	"github.com/junkerderprovinz/tollroll/internal/host"
	"github.com/junkerderprovinz/tollroll/internal/hub"
	"github.com/junkerderprovinz/tollroll/internal/prefs"
	"github.com/junkerderprovinz/tollroll/internal/rules"
)

const maxBody = 64 << 10

var langTag = regexp.MustCompile(`^[a-zA-Z]{2,3}([-_][a-zA-Z0-9]{2,8})?$`)

// Deps are what the handler serves. Version is the service's own, Texts gives
// the words of a channel's test message, Router what Unraid's syslog server
// keeps of the router, Watch marks a finding of the server's watch as known or
// as a real incident, and Rules are the user's own rules for the log.
type Deps struct {
	Version  string
	Board    *board.Board
	Channels *channels.Store
	Texts    func() (string, alert.Texts)
	Fortress Fortress
	Prefs    *prefs.Store
	Router   func() host.RouterLog
	Watch    func(id, as, note string) error
	Hub      *hub.Store
	Advice   *advisor.Store
	Facts    func() advisor.Facts
	Rules    *rules.Store
}

type handler struct {
	version  string
	board    *board.Board
	channels *channels.Store
	texts    func() (string, alert.Texts)
	fortress Fortress
	prefs    *prefs.Store
	router   func() host.RouterLog
	watch    func(id, as, note string) error
	hub      *hub.Store
	advice   *advisor.Store
	facts    func() advisor.Facts
	rules    *rules.Store
}

// Fortress is the tile's membership in a fortress.
type Fortress interface {
	Map() fortress.Map
	Join(words string) error
	Leave() error
	StepOut() error
	Rejoin() error
	Remove(id string) error
	Source(id string) (board.Source, error)
}

// New returns the handler.
func New(d Deps) http.Handler {
	h := &handler{version: d.Version, board: d.Board, channels: d.Channels, texts: d.Texts, fortress: d.Fortress, prefs: d.Prefs, router: d.Router, watch: d.Watch, hub: d.Hub, advice: d.Advice, facts: d.Facts, rules: d.Rules}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/board", h.view)
	mux.HandleFunc("GET /api/icons", h.icons)
	mux.HandleFunc("GET /api/notify", h.listChannels)
	mux.HandleFunc("PUT /api/notify", h.replaceChannels)
	mux.HandleFunc("POST /api/notify/test", h.testChannel)
	mux.HandleFunc("GET /api/fortress", h.fortressMap)
	mux.HandleFunc("POST /api/fortress/join", h.join)
	mux.HandleFunc("POST /api/fortress/leave", h.leave)
	mux.HandleFunc("POST /api/fortress/out", h.step(h.fortress.StepOut))
	mux.HandleFunc("POST /api/fortress/rejoin", h.step(h.fortress.Rejoin))
	mux.HandleFunc("POST /api/fortress/remove", h.remove)
	mux.HandleFunc("GET /api/fortress/status", h.memberStatus)
	mux.HandleFunc("GET /api/tile", h.tile)
	mux.HandleFunc("PUT /api/tile", h.setTile)
	mux.HandleFunc("GET /api/router", h.routerLog)
	mux.HandleFunc("POST /api/watch", h.mark)
	mux.HandleFunc("GET /api/hub", h.hubSettings)
	mux.HandleFunc("PUT /api/hub", h.setHub)
	mux.HandleFunc("GET /api/advice", h.suggestions)
	mux.HandleFunc("POST /api/advice/dismiss", h.dismiss)
	mux.HandleFunc("GET /api/rules", h.ownRules)
	mux.HandleFunc("PUT /api/rules", h.setRules)
	mux.HandleFunc("GET /api/components", h.components)
	return mux
}

// suggestions lists what the advisor suggests, each by the key of its
// sentence, which the page words in its language.
func (h *handler) suggestions(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{"suggestions": h.advice.List(h.facts())})
}

func (h *handler) dismiss(w http.ResponseWriter, r *http.Request) {
	var body struct {
		ID string `json:"id"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	err := h.advice.Dismiss(body.ID)
	switch {
	case errors.Is(err, advisor.ErrNoSuggestion):
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "no_suggestion"})
	case err != nil:
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "save_failed"})
	default:
		h.suggestions(w, r)
	}
}

// components lists the service and what the kit brings into this build, for
// the Components card on the Info tab.
func (h *handler) components(w http.ResponseWriter, _ *http.Request) {
	engine := components.Component{Name: "Engine", Version: h.version, RepoURL: "https://github.com/junkerderprovinz/tollroll"}
	writeJSON(w, http.StatusOK, map[string][]components.Component{"components": append([]components.Component{engine}, components.List()...)})
}

func (h *handler) ownRules(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string][]rules.Rule{"rules": h.rules.Get()})
}

// setRules saves the user's rules for the log. The board drops the view it
// keeps, so the tile shows the new levels at once.
func (h *handler) setRules(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Rules []rules.Rule `json:"rules"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	err := h.rules.Set(body.Rules)
	switch {
	case errors.Is(err, rules.ErrRules):
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid"})
	case err != nil:
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "save_failed"})
	default:
		h.board.Stale()
		h.ownRules(w, r)
	}
}

func (h *handler) hubSettings(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, h.hub.Get())
}

func (h *handler) setHub(w http.ResponseWriter, r *http.Request) {
	var body hub.Settings
	if !readJSON(w, r, &body) {
		return
	}
	err := h.hub.Set(body)
	switch {
	case errors.Is(err, hub.ErrSettings):
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid"})
	case err != nil:
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "save_failed"})
	default:
		writeJSON(w, http.StatusOK, h.hub.Get())
	}
}

// mark takes a finding of the watch as known or keeps it as a real incident.
// The board drops the view it keeps, so the tile sees the change at once.
func (h *handler) mark(w http.ResponseWriter, r *http.Request) {
	var body struct {
		ID   string `json:"id"`
		As   string `json:"as"`
		Note string `json:"note"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	err := h.watch(body.ID, body.As, body.Note)
	switch {
	case errors.Is(err, host.ErrNoEntry):
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "no_entry"})
	case err != nil:
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "save_failed"})
	default:
		h.board.Stale()
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	}
}

func (h *handler) routerLog(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, h.router())
}

func (h *handler) tile(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, h.prefs.Get())
}

func (h *handler) setTile(w http.ResponseWriter, r *http.Request) {
	var body prefs.Prefs
	if !readJSON(w, r, &body) {
		return
	}
	err := h.prefs.Set(body)
	switch {
	case errors.Is(err, prefs.ErrView):
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid_view"})
	case errors.Is(err, prefs.ErrHidden):
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid_hidden"})
	case err != nil:
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "save_failed"})
	default:
		writeJSON(w, http.StatusOK, h.prefs.Get())
	}
}

func (h *handler) fortressMap(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, h.fortress.Map())
}

// join takes the tile into the fortress of the phrase it is given. The
// phrase goes no further than the membership, which keeps only the keys.
// While the members take nobody new it answers closedUntilNewPhrase.
func (h *handler) join(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Phrase string `json:"phrase"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	err := h.fortress.Join(body.Phrase)
	switch {
	case errors.Is(err, fortress.ErrPhrase):
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "phrase_invalid"})
	case errors.Is(err, fortress.ErrShutOut):
		writeJSON(w, http.StatusForbidden, map[string]string{"error": group.ClosedUntilNewPhrase})
	case err != nil:
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "join_failed"})
	default:
		writeJSON(w, http.StatusOK, h.fortress.Map())
	}
}

func (h *handler) leave(w http.ResponseWriter, _ *http.Request) {
	if err := h.fortress.Leave(); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "leave_failed"})
		return
	}
	writeJSON(w, http.StatusOK, h.fortress.Map())
}

// step answers a step out of the fortress or back in with the new map.
func (h *handler) step(step func() error) http.HandlerFunc {
	return func(w http.ResponseWriter, _ *http.Request) {
		err := step()
		switch {
		case errors.Is(err, fortress.ErrNotJoined):
			writeJSON(w, http.StatusConflict, map[string]string{"error": "not_joined"})
		case err != nil:
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "step_failed"})
		default:
			writeJSON(w, http.StatusOK, h.fortress.Map())
		}
	}
}

// remove takes another member out of the fortress. The answer is the map,
// which names it until the phrase changes.
func (h *handler) remove(w http.ResponseWriter, r *http.Request) {
	var body struct {
		ID string `json:"id"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	err := h.fortress.Remove(body.ID)
	switch {
	case errors.Is(err, fortress.ErrNotJoined):
		writeJSON(w, http.StatusConflict, map[string]string{"error": "not_joined"})
	case errors.Is(err, fortress.ErrNoMember):
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "no_member"})
	case err != nil:
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "remove_failed"})
	default:
		writeJSON(w, http.StatusOK, h.fortress.Map())
	}
}

// memberStatus reads one member for the status window of the settings page.
func (h *handler) memberStatus(w http.ResponseWriter, r *http.Request) {
	src, err := h.fortress.Source(r.URL.Query().Get("id"))
	switch {
	case errors.Is(err, fortress.ErrNotJoined):
		writeJSON(w, http.StatusConflict, map[string]string{"error": "not_joined"})
		return
	case err != nil:
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "no_member"})
		return
	}
	st, err := h.board.Status(r.Context(), src, language(r))
	if err != nil {
		writeJSON(w, http.StatusBadGateway, map[string]string{"error": "unreachable"})
		return
	}
	writeJSON(w, http.StatusOK, st)
}

func (h *handler) view(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, h.board.View(r.Context(), language(r)))
}

func language(r *http.Request) string {
	lang := r.URL.Query().Get("lang")
	if !langTag.MatchString(lang) {
		return ""
	}
	return lang
}

func (h *handler) icons(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{"icons": h.board.Icons()})
}

func (h *handler) listChannels(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{"channels": h.channels.Public()})
}

func (h *handler) replaceChannels(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Channels []notify.Channel `json:"channels"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	pub, err := h.channels.Replace(body.Channels)
	var ps notify.Problems
	switch {
	case errors.As(err, &ps):
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": "invalid", "problems": ps})
	case err != nil:
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "save_failed"})
	default:
		writeJSON(w, http.StatusOK, map[string]any{"channels": pub})
	}
}

// testChannel sends the test message to one channel as the settings page has
// it. A channel takes its saved secrets along only to its saved address.
func (h *handler) testChannel(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Channel notify.Channel `json:"channel"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	_, tx := h.texts()
	res := h.channels.Test(r.Context(), body.Channel, notify.Event{
		Kind: "test", Severity: notify.SeverityInfo, Title: tx.Get("n_test_title", ""), Body: tx.Get("n_test_body", ""),
	})
	if !res.OK() {
		writeJSON(w, http.StatusOK, map[string]any{"ok": false, "error": res.Code})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

func readJSON(w http.ResponseWriter, r *http.Request, into any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, maxBody)
	if err := json.NewDecoder(r.Body).Decode(into); err != nil {
		var me *http.MaxBytesError
		if errors.As(err, &me) {
			writeJSON(w, http.StatusRequestEntityTooLarge, map[string]string{"error": "too_large"})
		} else {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "bad_request"})
		}
		return false
	}
	return true
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}
