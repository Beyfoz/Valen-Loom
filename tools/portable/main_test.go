package main

import (
	"embed"
	"io/fs"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
)

func TestOfflineRoutes(t *testing.T) {
	root := fstest.MapFS{
		"index.html":    {Data: []byte("<html>Vaelen Loom</html>")},
		"sw.js":         {Data: []byte("/* service worker */")},
		"assets/app.js": {Data: []byte("export {};")},
	}
	h := offlineHandler(root)
	for _, tc := range []struct {
		method, path, body string
		code               int
	}{
		{"GET", "/", "Vaelen Loom", 200},
		{"GET", "/sw.js", "service worker", 200},
		{"GET", "/api/capabilities", `"online":false`, 200},
		{"GET", "/__vaelen_preview", "vaelen-loom-offline-v1", 200},
		{"GET", "/api/absent", "", 404},
		{"POST", "/api/story/turn", "", 405},
	} {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(tc.method, tc.path, nil))
		if rec.Code != tc.code || !strings.Contains(rec.Body.String(), tc.body) {
			t.Fatalf("%s %s: got %d (%s)", tc.method, tc.path, rec.Code, rec.Body.String())
		}
		if tc.path == "/sw.js" && rec.Header().Get("Cache-Control") != "no-cache" {
			t.Fatal("SW response must revalidate")
		}
	}
	req := httptest.NewRecorder()
	h.ServeHTTP(req, httptest.NewRequest(http.MethodGet, "/assets/app.js", nil))
	if !strings.HasPrefix(req.Header().Get("Content-Type"), "text/javascript") {
		t.Fatal("JavaScript must get an explicit MIME type")
	}
}

func TestEmbeddedBuildContainsGame(t *testing.T) {
	root, err := fs.Sub(embed.FS(assets), "dist")
	if err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"index.html", "sw.js", "manifest.json"} {
		if _, err := fs.Stat(root, name); err != nil {
			t.Fatal(err)
		}
	}
}
