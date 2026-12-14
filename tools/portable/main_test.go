package main

import (
	"context"
	"embed"
	"io/fs"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
	"time"
)

func TestOfflineRoutes(t *testing.T) {
	root := fstest.MapFS{
		"index.html":    {Data: []byte("<html>Vaelen Loom</html>")},
		"sw.js":         {Data: []byte("/* service worker */")},
		"assets/app.js": {Data: []byte("export {};")},
	}
	marker, err := buildMarker(root)
	if err != nil {
		t.Fatal(err)
	}
	h := offlineHandler(root, marker)
	for _, tc := range []struct {
		method, path, body string
		code               int
	}{
		{"GET", "/", "Vaelen Loom", 200},
		{"GET", "/sw.js", "service worker", 200},
		{"GET", "/api/capabilities", `"online":false`, 200},
		{"GET", "/__vaelen_preview", marker, 200},
		{"GET", "/api/absent", "", 404},
		{"POST", "/api/story/turn", "", 405},
	} {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(tc.method, tc.path, nil))
		if rec.Code != tc.code || !strings.Contains(rec.Body.String(), tc.body) {
			t.Fatalf("%s %s: got %d (%s)", tc.method, tc.path, rec.Code, rec.Body.String())
		}
		if tc.path == "/sw.js" && rec.Header().Get("Cache-Control") != "no-store" {
			t.Fatal("SW response must always be fresh")
		}
	}
	req := httptest.NewRecorder()
	h.ServeHTTP(req, httptest.NewRequest(http.MethodGet, "/assets/app.js", nil))
	if !strings.HasPrefix(req.Header().Get("Content-Type"), "text/javascript") {
		t.Fatal("JavaScript must get an explicit MIME type")
	}
}

func TestLauncherOnlyReusesIdenticalBuild(t *testing.T) {
	first := fstest.MapFS{"sw.js": {Data: []byte("first build")}}
	second := fstest.MapFS{"sw.js": {Data: []byte("second build")}}
	marker, err := buildMarker(first)
	if err != nil {
		t.Fatal(err)
	}
	other, err := buildMarker(second)
	if err != nil {
		t.Fatal(err)
	}
	endpoint := httptest.NewServer(offlineHandler(first, marker))
	defer endpoint.Close()
	if !existingVaelen(endpoint.URL, marker) || existingVaelen(endpoint.URL, other) ||
		existingVaelen(endpoint.URL, "vaelen-loom-offline-v1") {
		t.Fatal("Occupied port may only be reused by an exact build match")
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

func TestShutdownDropsAnIdleBrowserPreconnect(t *testing.T) {
	listener, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	accepted := make(chan struct{}, 1)
	server := &http.Server{ConnState: func(_ net.Conn, state http.ConnState) {
		if state == http.StateNew {
			accepted <- struct{}{}
		}
	}}
	defer server.Close()
	go server.Serve(listener)
	socket, err := net.Dial("tcp4", listener.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	defer socket.Close()
	select {
	case <-accepted:
	case <-time.After(time.Second):
		t.Fatal("server did not accept preconnect")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 25*time.Millisecond)
	defer cancel()
	if err := finishShutdown(ctx, server); err != nil {
		t.Fatal(err)
	}
	socket.SetReadDeadline(time.Now().Add(time.Second))
	buffer := make([]byte, 1)
	if _, err := socket.Read(buffer); err == nil {
		t.Fatal("preconnect still served after shutdown")
	} else if networkError, ok := err.(net.Error); ok && networkError.Timeout() {
		t.Fatal("preconnect stayed open until the test timed out")
	}
}
