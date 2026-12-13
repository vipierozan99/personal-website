#!/usr/bin/env bash
# Regenerates every rendition of the portrait from the JPEG master, which is
# kept as the source and never shipped. Needs an ffmpeg built with libaom.
# Commit the output.
set -euo pipefail
cd "$(dirname "$0")/.."
master=src/assets/portrait.jpeg
for width in 400 600 833; do
	ffmpeg -loglevel error -y -i "$master" \
		-vf "scale=${width}:-2:flags=lanczos" \
		-c:v libaom-av1 -still-picture 1 -crf 32 -b:v 0 -cpu-used 4 \
		-pix_fmt yuv420p -color_range pc \
		"src/assets/portrait-${width}.avif"
done
# The <img> fallback for engines without AVIF.
ffmpeg -loglevel error -y -i "$master" -vf "scale=833:-2:flags=lanczos" \
	-q:v 4 src/assets/portrait-833.jpg
# The structured data's image (src/content/identity.ts): a centred 3:4 crop.
ffmpeg -loglevel error -y -i "$master" \
	-vf "crop=iw:iw*4/3,scale=600:800:flags=lanczos" -q:v 4 public/profile.jpeg
