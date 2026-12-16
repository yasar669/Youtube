# ProfilOnizleme: shows profile pictures at the sizes YouTube displays them (240, 98 and 40 px), cropped to a circle on the
# dark-theme background (#0F0F0F), one column per input, one under the other. Writes a single PNG.
# Usage: python3 Araclar/ProfilOnizleme.py <output.png> <profile1.png> [profile2.png ...]
import subprocess
import sys

SIZES = (240, 98, 40)
COLUMN, EDGE, GAP = 400, 60, 50
HEIGHT = EDGE + sum(SIZES) + GAP * (len(SIZES) - 1) + EDGE
CIRCLE = "geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip(W/2-hypot(X-W/2+0.5,Y-H/2+0.5)+0.5,0,1)'"


def main():
    if len(sys.argv) < 3:
        sys.exit('Usage: ProfilOnizleme.py <output.png> <profile1.png> [profile2.png ...]')
    output, pictures = sys.argv[1], sys.argv[2:]
    inputs, graph, columns = [], '', ''
    for i, picture in enumerate(pictures):
        inputs += ['-i', picture]
        graph += f'[{i}:v]format=rgba,split={len(SIZES)}' + ''.join(f'[k{i}_{j}]' for j in range(1, len(SIZES) + 1)) + ';'
        graph += f'color=c=0x0F0F0F:s={COLUMN}x{HEIGHT},format=rgba[z{i}_0];'
        y = EDGE
        for j, size in enumerate(SIZES, 1):
            graph += f'[k{i}_{j}]scale={size}:{size}:flags=lanczos,{CIRCLE}[d{i}_{j}];'
            graph += f'[z{i}_{j - 1}][d{i}_{j}]overlay={(COLUMN - size) // 2}:{y}:format=auto[z{i}_{j}];'
            y += size + GAP
        columns += f'[z{i}_{len(SIZES)}]'
    n = len(pictures)
    graph += f'{columns}hstack=inputs={n},format=rgb24[out]' if n > 1 else f'{columns}format=rgb24[out]'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', graph, '-map', '[out]', '-frames:v', '1', output], check=True)
    print(f'Written: {output}')


if __name__ == '__main__':
    main()
