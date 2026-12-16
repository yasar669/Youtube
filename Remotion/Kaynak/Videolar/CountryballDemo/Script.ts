// Countryball demo (one-minute test scene for the shared toolkit). Long-video format, 1920x1080.
// Jokes, not history lessons (Rule 24); the facts underneath are true: Alsace changed hands four times
// (1871 Germany, 1918 France, 1940 Germany, 1945 France) and Switzerland has been neutral since 1815.
// Map positions come from Video.tsx (lon/lat -> screen), so the actors stand on their own countries.
export type Point = {x: number; y: number};

// fr, de, ch: home positions; frFront, deFront: either side of Alsace, where the two meet; alsace: the camera target
export const demoScript = (p: {fr: Point; de: Point; ch: Point; frFront: Point; deFront: Point; alsace: Point}) => `
stage map pulse=alsace
cast fr fransa x=${p.fr.x} y=${p.fr.y} size=200
cast de almanya x=${p.de.x} y=${p.de.y} size=200
cast ch isvicre x=${p.ch.x} y=${p.ch.y} size=130

# ---- Switzerland sleeps through all of it ----
0 ch face closed
+0 ch mark zzz dur=15.5

# ---- Alsace changes hands four times ----
0.1 fr enter from=left style=roll
0.45 de enter from=right style=hop
>0.15 fr hop n=1
A: >0.05 fr say "Alsace is mine."
A>0.1 de face squint
+0 de brow angry
B: +0.15 de say "Nein. Is mine."
B+0.5 stage map alsace=almanya dur=0.2
+0 fr mark !
+0.15 fr face wide
C: B>0.15 fr shout "MINE!"
C+0.3 stage map alsace=fransa dur=0.15
D: C>0.1 de shout "MINE!"
D+0.3 stage map alsace=almanya dur=0.15
D>0.2 fr face squint
+0 fr brow angry
+0 fr angry dur=1.4
+0 de angry dur=1.4
+0.3 camera zoom 1.6 at=${p.alsace.x},${p.alsace.y} dur=1.2
V: +0.5 fr move to=${p.frFront.x},${p.frFront.y}
+0.1 de move to=${p.deFront.x},${p.deFront.y}
V>0.15 stage map alsace=fransa dur=0.12
+0.05 fr celebrate dur=0.9
+0 de mark anger dur=0.9
E: >0.05 de bump fr
E+0.38 camera shake 1.5
E+0.4 fr fall left dur=2.4
+0 de fall right dur=2.4
+0 fr brow none
+0 de brow none
+0 fr face normal
+0 de face normal

# ---- the bonk wakes Switzerland ----
E+0.75 ch face wide
+0 ch mark ! dur=1.0
+0 ch hop n=1 h=0.7
+0 stage map pulse=none dur=0
+0.2 camera zoom 1.45 on=fr,de,ch dur=0.8
F: +0.6 ch look fr
+0.45 ch look de
+0.45 ch look front
+0 ch face normal
G: +0.1 ch say "Neutral."
G>0.15 fr hop n=1
+0 de hop n=1
+0 fr look ch
+0 de look ch
+0 fr mark !
+0 de mark !
H: G>0.9 fr say "You. Pick side."
I: H>0.05 de say "Ja. Pick side."
I>0.05 ch sweat dur=2.6
+0 ch brow worried
+0 ch shake dur=2.4 amt=0.8
J: +0.3 ch say "Swiss is... neutral."
J>0.05 ch flee right
+0.45 fr look right
+0 de look right
+0.5 fr look de
+0 de look fr
+0 fr mark ... dur=1.3
+0 de mark ... dur=1.3
+0.3 camera reset dur=0.8

# ---- Meadow: the bill arrives ----
K: >0.1 stage meadow dur=0.9
K+0.1 fr hide dur=0.3
+0 de hide dur=0.3
K> fr size 230 dur=0
+0 de size 230 dur=0
+0 fr look auto
+0 de look auto
+0 fr enter style=pop to=720,880
+0.12 de enter style=pop to=1180,880
+0.2 fr cry dur=4.4
+0.2 de cry dur=4.2
L: +0.3 fr say "War is expensive."
+0 camera zoom 1.28 on=fr,de dur=3.2
M: L>0.15 de say "We have no money."
M>0.2 fr look right
+0.1 de look right
+0 sfx boing vol=-20
+0.45 sfx boing vol=-17
>0.3 ch size 170 dur=0
+0 ch brow none
+0 ch look auto
P: +0 ch enter from=right style=hop to=1600,880
+0 camera reset dur=0.9
N: P>0.1 ch say "Need loan?"
N+0.35 fr mark !
+0 de mark !
+0 fr look auto
+0 de look auto
Q: N>0.05 fr shout "YES!" bx=-70
+0.05 de shout "YES!" bx=70
+0.2 fr celebrate dur=1.4
+0 de celebrate dur=1.4
R: Q>0.25 ch whisper "Small interest."
+0 camera zoom 1.22 on=de,ch dur=2.4
R>0.2 fr face squint
+0 de face squint
+0 fr look ch
+0 de look ch
S: +0 fr think "How small?"
S+0.7 de mark ?
S>0.1 ch face happy
+0 ch blush dur=1.8
+0 ch spin dur=0.6
+0.6 ch celebrate dur=1.4
+0 camera zoom 1.35 on=ch dur=0.9
T: +0.3 ch say "Neutral."
T>0.3 fr look de
+0 de look fr
+0.5 fr look ch
+0 de look ch
U: +0.2 fr shout "GET HIM!"
U+0.2 ch face wide
+0 ch mark ! dur=0.8
+0 camera reset dur=0.6
U>0.1 ch flee right
+0.25 fr exit right style=hop dur=1.7
+0.15 de exit right style=hop dur=1.4
`;
