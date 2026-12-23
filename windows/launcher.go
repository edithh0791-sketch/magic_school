// Astel's offline desktop launcher. Only the compiled-in game can be served.
package main

import (
	"embed"
	"fmt"
	"io"
	"net"
	"net/http"
	"path"
	"strings"
	"sync"
	"time"
)

//go:embed game
var assets embed.FS

const address = "127.0.0.1:47836"
const home = "http://" + address + "/"
const marker = "AstelSchool-Desktop-v1"

var types = map[string]string{
	".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2",
	".webp": "image/webp", ".txt": "text/plain; charset=utf-8",
}

// A page keeps one event stream open, including when minimized. Give the
// browser time to reload before closing the loopback server with its window.
type lifetime struct {
	mu    sync.Mutex
	pages int
	last  time.Time
}

func (s *lifetime) join(n int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.pages += n
	s.last = time.Now()
}
func (s *lifetime) idle() bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.pages == 0 && time.Since(s.last) > 10*time.Second
}
func (s *lifetime) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Host != address || r.Method != "GET" && r.Method != "HEAD" {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Cross-Origin-Resource-Policy", "same-origin")
	w.Header().Set("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
	w.Header().Set("Cache-Control", "no-store")
	switch r.URL.Path {
	case "/_astel":
		fmt.Fprint(w, marker)
		return
	case "/_life":
		if r.Method != "GET" || r.Header.Get("Accept") != "text/event-stream" {
			http.NotFound(w, r)
			return
		}
		s.join(1)
		defer s.join(-1)
		w.Header().Set("Content-Type", "text/event-stream")
		tick := time.NewTicker(10 * time.Second)
		defer tick.Stop()
		for {
			if _, err := io.WriteString(w, ": astel\n\n"); err != nil {
				return
			}
			if err := http.NewResponseController(w).Flush(); err != nil {
				return
			}
			select {
			case <-r.Context().Done():
				return
			case <-tick.C:
			}
		}
	}
	filename := strings.TrimPrefix(r.URL.Path, "/")
	if filename == "" {
		filename = "index.html"
	}
	typ, ok := types[path.Ext(filename)]
	if !ok || strings.Contains(filename, "..") || strings.Contains(filename, "\\") {
		http.NotFound(w, r)
		return
	}
	asset, err := assets.Open("game/" + filename)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	defer asset.Close()
	data, ok := asset.(io.ReadSeeker)
	if !ok {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", typ)
	if strings.HasPrefix(filename, "art/") {
		w.Header().Set("Cache-Control", "private, max-age=3600, must-revalidate")
	}
	http.ServeContent(w, r, filename, time.Time{}, data)
}
func running() bool {
	client := http.Client{Timeout: 2 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, err := client.Get(home + "_astel")
	if err != nil {
		return false
	}
	defer res.Body.Close()
	b, err := io.ReadAll(io.LimitReader(res.Body, 64))
	return err == nil && res.StatusCode == 200 && string(b) == marker
}
func main() {
	l, err := net.Listen("tcp4", address)
	if err != nil {
		if running() {
			launch(home)
			return
		}
		alert("게임 전용 포트 47836을 다른 프로그램이 사용 중입니다. 해당 프로그램을 종료한 뒤 다시 실행해 주세요.")
		return
	}
	defer l.Close()
	lifetime := &lifetime{last: time.Now().Add(90 * time.Second)}
	srv := http.Server{Handler: lifetime, ReadHeaderTimeout: 5 * time.Second, IdleTimeout: 45 * time.Second}
	defer srv.Close()
	stopped := make(chan error, 1)
	go func() { stopped <- srv.Serve(l) }()
	if !launch(home) {
		return
	}
	tick := time.NewTicker(time.Second)
	defer tick.Stop()
	for {
		select {
		case <-tick.C:
			if lifetime.idle() {
				return
			}
		case <-stopped:
			alert("게임 창을 열 수 없어요. 아스텔 마법학교를 다시 실행해 주세요.")
			return
		}
	}
}
