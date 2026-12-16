#!/bin/zsh
# Builds KarikaturUret, the one Swift tool left: it uses Apple Image Playground (on-device image generation), which only
# exists on macOS 15.4 and later. Every other image tool is Python and runs on macOS, Windows and Linux
# (Ortak/VisionModels.py); on other systems KarikaturYerel.py makes caricatures with FLUX.2 instead.
# Usage: Araclar/Derle.sh   (Xcode Command Line Tools; the binary is not kept in the repo)
set -e
cd "$(dirname "$0")"
swiftc -O -parse-as-library -target arm64-apple-macosx15.4 -o KarikaturUret KarikaturUret.swift
print "Derlendi: KarikaturUret"
