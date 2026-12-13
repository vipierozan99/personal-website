#!/usr/bin/env bash
# Regenerates the portrait's AVIF renditions from the JPEG master, which stays
# the <img> fallback. Needs an ffmpeg built with libaom. Commit the output.
set -euo pipefail
cd "$(dirname "$0")/.."
for width in 400 600 833; do
	ffmpeg -loglevel error -y -i src/assets/portrait.jpeg \
		-vf "scale=${width}:-2:flags=lanczos" \
		-c:v libaom-av1 -still-picture 1 -crf 32 -b:v 0 -cpu-used 4 \
		-pix_fmt yuv420p -color_range pc \
		"src/assets/portrait-${width}.avif"
done
