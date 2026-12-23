//go:build !windows

package main

import "fmt"

// The same embedded server can be exercised headlessly on a build host.
func launch(url string) bool { fmt.Println(url); return true }
func alert(message string)   { fmt.Println(message) }
