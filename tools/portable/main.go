package main

import (
	"context"
	"embed"
	"errors"
	"flag"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"path"
	"strconv"
	"strings"
	"time"
)

//go:embed all:dist
var assets embed.FS

func offlineHandler(root fs.FS) http.Handler {
	files := http.FileServer(http.FS(root))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			w.Header().Set("Allow", "GET, HEAD")
			http.Error(w, "The portable game runs offline.", http.StatusMethodNotAllowed)
			return
		}
		switch r.URL.Path {
		case "/api/capabilities":
			w.Header().Set("Content-Type", "application/json")
			w.Header().Set("Cache-Control", "no-store")
			_, _ = io.WriteString(w, `{"online":false,"devArt":false}`)
			return
		case "/__vaelen_preview":
			w.Header().Set("Content-Type", "text/plain; charset=utf-8")
			_, _ = io.WriteString(w, "vaelen-loom-offline-v1")
			return
		case "/sw.js":
			w.Header().Set("Cache-Control", "no-cache")
		}
		if strings.HasPrefix(r.URL.Path, "/api/") {
			http.NotFound(w, r)
			return
		}
		// Browser module loading must not depend on Windows file associations.
		switch strings.ToLower(path.Ext(r.URL.Path)) {
		case ".js", ".mjs":
			w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
		case ".wasm":
			w.Header().Set("Content-Type", "application/wasm")
		case ".woff":
			w.Header().Set("Content-Type", "font/woff")
		case ".ttf":
			w.Header().Set("Content-Type", "font/ttf")
		case ".webp":
			w.Header().Set("Content-Type", "image/webp")
		}
		files.ServeHTTP(w, r)
	})
}

func existingVaelen(base string) bool {
	client := &http.Client{Timeout: 500 * time.Millisecond}
	resp, err := client.Get(base + "/__vaelen_preview")
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, 40))
	return err == nil && resp.StatusCode == http.StatusOK && string(body) == "vaelen-loom-offline-v1"
}

func run() error {
	port := flag.Int("port", 4173, "local port; keep the default to reopen existing saves")
	headless := flag.Bool("headless", false, "start without popup or opening the browser")
	flag.Parse()
	if *port < 1 || *port > 65535 {
		return errors.New("Номер порта должен быть от 1 до 65535")
	}
	host := "127.0.0.1:" + strconv.Itoa(*port)
	base := "http://" + host
	dist, err := fs.Sub(assets, "dist")
	if err != nil {
		return err
	}
	listener, err := net.Listen("tcp4", host)
	if err != nil {
		if !*headless && existingVaelen(base) {
			return openBrowser(base + "/")
		}
		return fmt.Errorf("Порт %d занят или недоступен. Закройте предыдущий запуск игры или программу на этом порту", *port)
	}
	server := &http.Server{
		Handler: offlineHandler(dist), ReadHeaderTimeout: 5 * time.Second,
		IdleTimeout: 20 * time.Second, MaxHeaderBytes: 32 << 10,
	}
	done := make(chan error, 1)
	go func() { done <- server.Serve(listener) }()
	defer server.Close()
	ctx, interrupt := signal.NotifyContext(context.Background(), os.Interrupt)
	defer interrupt()
	closeWindow := make(chan struct{})
	if *headless {
		fmt.Println("Vaelen Loom:", base+"/")
	} else {
		go func() {
			if err := openBrowser(base + "/"); err != nil {
				showError("Не удалось открыть браузер автоматически. Откройте " + base + "/ вручную.")
			}
			waitForClose(base)
			close(closeWindow)
		}()
	}
	select {
	case <-ctx.Done():
	case <-closeWindow:
	case err = <-done:
		if !errors.Is(err, http.ErrServerClosed) {
			return err
		}
	}
	shutdown, cancel := context.WithTimeout(context.Background(), 4*time.Second)
	defer cancel()
	return server.Shutdown(shutdown)
}

func main() {
	if err := run(); err != nil {
		log.Print(err)
		showError(err.Error())
		os.Exit(1)
	}
}
