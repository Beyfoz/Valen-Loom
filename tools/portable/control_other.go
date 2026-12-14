//go:build !windows

package main

import (
	"bufio"
	"fmt"
	"os"
	"os/exec"
	"runtime"
)

func openBrowser(url string) error {
	command := "xdg-open"
	if runtime.GOOS == "darwin" {
		command = "open"
	}
	return exec.Command(command, url).Start()
}

func waitForClose(base string) {
	fmt.Println("Vaelen Loom:", base+"/", "— Enter для выхода")
	_, _ = bufio.NewReader(os.Stdin).ReadString('\n')
}

func showError(text string) { fmt.Fprintln(os.Stderr, text) }
