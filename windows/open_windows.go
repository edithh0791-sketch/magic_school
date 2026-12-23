package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"unsafe"
)

func wide(s string) *uint16 {
	p, _ := syscall.UTF16PtrFromString(s)
	return p
}
func alert(message string) {
	box := syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW")
	box.Call(0, uintptr(unsafe.Pointer(wide(message))), uintptr(unsafe.Pointer(wide("아스텔 마법학교"))), 0x10)
}
func launch(url string) bool {
	for _, browser := range []string{"Microsoft/Edge/Application/msedge.exe", "Google/Chrome/Application/chrome.exe"} {
		for _, key := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
			base := os.Getenv(key)
			if !filepath.IsAbs(base) {
				continue
			}
			file := filepath.Join(base, filepath.FromSlash(browser))
			cmd := exec.Command(file, "--app="+url, "--window-size=1360,852")
			if cmd.Start() == nil {
				cmd.Process.Release()
				return true
			}
		}
	}
	open := syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW")
	ok, _, _ := open.Call(0, uintptr(unsafe.Pointer(wide("open"))), uintptr(unsafe.Pointer(wide(url))), 0, 0, 1)
	if ok > 32 {
		return true
	}
	alert("브라우저를 열 수 없습니다. Microsoft Edge 또는 Chrome을 설치해 주세요.")
	return false
}
