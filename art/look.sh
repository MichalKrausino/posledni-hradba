#!/bin/sh
# Picture of the named sculptures: sh look.sh out.png name...
cd "$(dirname "$0")"; o=$1; shift
[ look -nt look.cpp ] && [ -z "$(find . -name '*.h' -newer look)" ] || g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 -w -o look look.cpp /home/claude/lib/libart.a || exit 1
./look "$@" && ffmpeg -y -loglevel error -i /tmp/look.ppm "$o"
