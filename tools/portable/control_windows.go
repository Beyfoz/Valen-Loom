package main

import (
	"fmt"
	"syscall"
	"unsafe"
)

var (
	messageBox   = syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW")
	shellExecute = syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW")
)

func wide(s string) *uint16 {
	p, _ := syscall.UTF16PtrFromString(s)
	return p
}

func alert(text string, flags uintptr) {
	_, _, _ = messageBox.Call(0, uintptr(unsafe.Pointer(wide(text))),
		uintptr(unsafe.Pointer(wide("Vaelen Loom"))), flags|0x00010000)
}

func openBrowser(url string) error {
	reply, _, _ := shellExecute.Call(0, uintptr(unsafe.Pointer(wide("open"))),
		uintptr(unsafe.Pointer(wide(url))), 0, 0, 1)
	if reply <= 32 {
		return fmt.Errorf("Windows не открыла браузер (%d)", reply)
	}
	return nil
}

func waitForClose(base string) {
	alert("Игра работает по адресу "+base+"/.\n\n"+
		"Оставьте это окно открытым, пока играете.\n"+
		"Чтобы завершить работу, нажмите ОК. Прогресс хранится в браузере.", 0x40)
}

func showError(text string) { alert(text, 0x30) }
