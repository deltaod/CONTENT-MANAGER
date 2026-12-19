#!/bin/bash
# Build render.exe with the LLVM-MinGW clang++ (winget: MartinStorsjo.LLVM-MinGW.UCRT).
set -e
cd "$(dirname "$0")"
CLANG=$(ls -d "$LOCALAPPDATA"/Microsoft/WinGet/Packages/MartinStorsjo.LLVM-MinGW.UCRT_*/llvm-mingw-*/bin 2>/dev/null | head -1)
[ -n "$CLANG" ] && export PATH="$CLANG:$PATH"
clang++ -std=c++20 -O3 -fno-math-errno -ffp-contract=fast -static -include winbin.hpp main.cpp -o render.exe
echo built render.exe
