"""Rosa da Floricultura Recife, feita com o motor do FORM//FLUX (MIT, Sxnjiq): as letras sao frases de cartao."""
import sys, pathlib, time
sys.path.insert(0, sys.argv.pop(1))  # pasta do formflux clonado
import numpy as np
from PIL import Image
from engine import quotes, glyphs, particles
from engine.geometry import Part, smooth, lerp, unit
from engine.renderer import Studio, WIDTH, HEIGHT
from episodes.rose import Rose, grow_petals, grow_stem, grow_leaves, grow_sepals

FRASES = ["Te amo", "Feliz aniversario", "Parabens", "Saudade de voce", "Obrigada mae", "Com carinho", "Meu amor", "Para sempre", "Boa Viagem Recife", "Voce merece flores"]
_n = [0]
def digitar(self, t):
    f = FRASES[_n[0] % len(FRASES)]; _n[0] += 1
    s = f.replace(' ', '')[::-1]
    return s, quotes.LEFT + (np.arange(len(s)) + .5) * quotes.PITCH, self.below
quotes.Quotes.typed_line = digitar

OURO = ((.12, .045, .004), (.80, .44, .07), (1.0, .82, .42))
OURO_F = ((.09, .045, .006), (.55, .36, .08), (.92, .74, .36))
VINHO = ((.20, .0, .03), (.70, .01, .06), (.98, .20, .24))
ROSA = Rose.palette['petal']
FOLHA = ((.03, .08, .06), (.12, .32, .20), (.48, .70, .50))
# ---- tempo circular ----
# A rosa nasce e fica viva numa linha de tempo so. Tudo que balanca usa multiplos exatos de W, e o que
# acontece uma vez (nascer, abrir, a camera chegar) termina antes de T0. De T0 em diante a cena se repete
# a cada VOLTA segundos, no mesmo ponto e na mesma velocidade: nao existe emenda para esconder.
VOLTA, T0, ENTRADA, FPS = 8.0, 15.6, 10.0, 30
W = 2 * np.pi / VOLTA

def trocar(texto, de, para):
    assert texto.count(de) == 1, de
    return texto.replace(de, para)
for nome in dir(glyphs):
    v = getattr(glyphs, nome)
    if isinstance(v, str) and 'uniform float u_time' in v and 'spark' in v:  # brilho e letras redigitadas
        v = trocar(v, 'u_time * (1.5 + 3.0 * seed)', f'u_time * round((1.5 + 3.0 * seed) / {W:.9f}) * {W:.9f}')
        v = trocar(v, 'floor(u_time * 9.0 + seed * 9.0)', f'mod(floor(u_time * 9.0 + seed * 9.0), {VOLTA*9:.1f})')
        setattr(glyphs, nome, v)
_soltar = particles.drift
def soltar(age, home, normal, seed, t):
    return _soltar(age, home, normal, seed, t * W / 0.6)  # o vento da biblioteca usa 0.6 * t
particles.drift = soltar

class Volta(np.ndarray):
    """Hora em que cada letra se solta; `t - release` recomeca a cada volta."""
    def __rsub__(self, t):
        d = t - np.asarray(self)
        return np.where(d >= 0, np.mod(d, VOLTA), -1.0)

def relogio(q):
    """Quadro do video -> tempo da obra: rapido no comeco, velocidade 1 desde os 7 s."""
    s = q / FPS; extra = T0 - .35 - ENTRADA
    return .35 + s + extra * (1 - (1 - min(s / 7, 1)) ** 2.2)

class Rosa(Rose):
    def __init__(self, cor='ouro', g=1.0):
        self.parts = [Part("petals", "petal", glyph=.031*g), Part("stem", "leaf", glyph=.030*g, lift=1.5), Part("leaves", "leaf", glyph=.031*g), Part("sepals", "leaf", glyph=.027*g)]
        self.palette = {"petal": {"ouro": OURO, "vinho": VINHO, "rosa": ROSA}[cor], "leaf": OURO_F if cor == 'ouro' else FOLHA}
    def pose(self, t):
        abrir = .16 + .80 * smooth(5.6, 12.4, t)
        vivo = smooth(7.0, 14.0, t)
        parts = {"petals": grow_petals(abrir + .040 * vivo * np.sin(W * t), t * W / .9), "stem": grow_stem(t * W / .8),
                 "leaves": grow_leaves(t * 2 * W / 1.3), "sepals": grow_sepals(abrir)}
        for p in parts.values():
            p[..., 0] += lerp(.030, .055, vivo) * np.sin(W * t) * smooth(-2.4, .6, p[..., 1])
        return parts
    def camera(self, t):
        turn = -.55 + 1.05 * smooth(-3, 15, t) + .11 * np.sin(W * t + .8)
        rise = lerp(.12, .50, smooth(3.0, 11.0, t))
        dist = lerp(lerp(8.6, 9.4, smooth(.5, 4.5, t)), 9.5, smooth(6.0, 12.5, t))
        aim = np.array([0., lerp(lerp(-.70, -.22, smooth(.6, 3.2, t)), -.36, smooth(6.0, 12.0, t)), 0.])
        way = unit(np.array([np.sin(turn), np.tan(rise), np.cos(turn)]))
        return aim + way * dist, aim, 0.0
    def releases(self, text, rng):
        quando = rng.uniform(T0 - VOLTA, T0, text.count)
        return np.where(rng.random(text.count) < .045, quando, np.inf).view(Volta)

CORTE = (40, 180, 1000, 1550); FINAL = (640, 992)
def main():
    """foto <cor> <saida> <t...>  |  trecho <cor> <saida.mkv> <quadro inicial> <quadro final>"""
    modo, cor, saida = sys.argv[1:4]
    st = Studio(Rosa(cor)); print(st.text.count, 'letras')
    if modo == 'foto':
        for t in map(float, sys.argv[4:]):
            Image.frombytes('RGB', (WIDTH, HEIGHT), st.render_frame(t*30)).save(f'{saida}_{t:g}.png')
        return
    import subprocess
    x, y, w, h = CORTE; a, b = map(int, sys.argv[4:6])
    p = subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{WIDTH}x{HEIGHT}','-r',str(FPS),'-i','-','-an','-vf',f'crop={w}:{h}:{x}:{y},scale={FINAL[0]}:{FINAL[1]}:flags=area,eq=contrast=1.10:brightness=-0.02:saturation=1.05,unsharp=3:3:0.5','-c:v','libx264rgb','-qp','0','-preset','ultrafast',saida], stdin=subprocess.PIPE)
    for q in range(a, b): p.stdin.write(st.render_frame(relogio(q) * 30))
    p.stdin.close(); p.wait()
if __name__ == '__main__': main()
