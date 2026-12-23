"""Peças novas no traço noir e fundos remasterizados. Uso: python novas.py <pasta de trabalho> gera|corta|fundos|fundos_corta"""
import sys, os, json, time
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
import remaster as RM
from px import chave, reduz, paleta, fecha
T = RM.T
# folha: (colunas, linhas, [(id, nome, altura em px do jogo, opções, descrição)]). Pessoa em pé = 62 px. t = vai na parede; l = [dx, dy, alcance] da lâmpada
N = {
"n1_abrigo": (4, 2, [
 ("radio-amador", "Bancada de rádio amador", 46, {}, "wooden desk with a home-made ham radio, headphones, notebook and a tin mug"),
 ("fogareiro", "Fogareiro de lata", 22, {}, "camping stove made from a paint can with a dented pot on top, unlit"),
 ("cama-papelao", "Cama de papelão", 18, {}, "low bed made of cardboard, old blankets and a pillow, wide"),
 ("galoes-agua", "Galões de água", 34, {}, "stack of blue water jugs with a tap and a funnel"),
 ("bau-mantimento", "Baú de mantimentos", 26, {}, "open wooden trunk full of canned food and rice bags"),
 ("varal-carne", "Varal de panos do abrigo", 60, {}, "two wooden poles with a rope holding patched blankets as a room divider"),
 ("baterias-carro", "Baterias ligadas em série", 24, {}, "four car batteries wired in series on a plank with clamps and cables"),
 ("lampiao-mesa", "Lampião no caixote", 36, {"luz": [0, -28, 80]}, "old kerosene lantern on top of a wooden crate, unlit neutral glass")]),
"n2_abrigo": (4, 2, [
 ("quadro-pistas", "Quadro de pistas", 44, {"t": 1}, "cork board with photos, city map and red string, wall mounted"),
 ("riscos-dias", "Dias riscados na parede", 26, {"t": 1}, "worn wooden plank with chalk tally marks, wall mounted"),
 ("santo-nicho", "Nicho do santo", 36, {"t": 1, "luz": [0, 26, 60]}, "small wall niche altar with a saint statue, plastic flowers and burnt candles"),
 ("radio-pilha", "Radinho de pilha", 14, {}, "small old battery radio with bent antenna and tape"),
 ("mochila-fuga", "Mochila de fuga", 26, {}, "big worn canvas backpack with sleeping mat, rope and canteen"),
 ("kit-medico", "Caixa de primeiros socorros", 18, {}, "dented white metal first aid box with red cross, open, bandages and bottles"),
 ("cadeira-roda-improv", "Poltrona remendada", 44, {}, "old armchair patched with silver tape, stuffing coming out"),
 ("mesa-cartas", "Mesa com baralho", 32, {}, "small table with playing cards, bottle caps and a candle stub")]),
"n3_rua": (4, 2, [
 ("latao-fogo", "Latão furado", 34, {}, "rusty oil drum with holes punched in the side and ashes on top"),
 ("carrinho-mercado", "Carrinho de mercado com tralha", 40, {}, "rusty shopping cart full of scrap, blankets and bottles"),
 ("placa-evacuacao", "Placa de evacuação", 58, {}, "bent metal evacuation sign on a pole, white arrow and running figure pictogram, no text"),
 ("barreira-portas", "Barreira de portas", 56, {}, "barricade made of old wooden doors nailed together with planks"),
 ("cruz-beira", "Cruz de beira de rua", 34, {}, "small wooden roadside cross with plastic flowers, candles and a football shirt"),
 ("orelhao-morto", "Orelhão arrancado", 60, {}, "Brazilian blue egg-shaped public telephone booth on a pole, broken, handset hanging, vines"),
 ("caixa-correio", "Caixa de correio velha", 40, {}, "old yellow street mailbox, rusty and dented"),
 ("hidrante-quebrado", "Hidrante quebrado", 24, {}, "broken rusty red fire hydrant without cap")]),
"n4_rua": (4, 2, [
 ("poste-luz-noir", "Poste de luz antigo", 150, {"luz": [14, -140, 150]}, "tall old iron street lamp with a single curved arm to the right and a glass lamp, very tall and thin"),
 ("semaforo-caido", "Semáforo apagado", 96, {}, "dead traffic light on a bent pole with vines"),
 ("ventilador-exaustor", "Exaustor de parede", 26, {"t": 1}, "square industrial wall exhaust fan with grease stains"),
 ("ar-cond-ferrugem", "Ar-condicionado pingando", 22, {"t": 1}, "old rusty air conditioner on wall brackets with water stains"),
 ("placa-neon-seta", "Seta de neon apagada", 34, {"t": 1}, "broken metal arrow sign with small light bulbs, some missing, pointing right"),
 ("caixa-luz-gato", "Relógio de luz com gato", 38, {"t": 1}, "electricity meter box with illegal tangled wires"),
 ("cartaz-procura", "Cartazes de procura-se", 34, {"t": 1}, "cluster of torn missing person papers with faded portraits glued on a board, no readable text"),
 ("calha-mato", "Calha com mato", 92, {"t": 1}, "vertical rusty gutter pipe with moss and small ferns growing, tall and thin")]),
"n5_trampo": (4, 2, [
 ("maquina-costura", "Máquina de costura", 42, {}, "old pedal sewing machine with fabric"),
 ("barbeiro-noir", "Cadeira de barbeiro velha", 52, {}, "vintage barber chair, cracked red leather and chrome"),
 ("caixa-registro", "Registradora antiga", 24, {}, "antique mechanical cash register, brass and rust"),
 ("balanca-feira", "Balança de feira", 30, {}, "old market scale with metal tray"),
 ("fardo-jornal", "Fardos de jornal", 26, {}, "stacks of old newspapers tied with string"),
 ("projetor-cine", "Projetor de cinema", 52, {}, "old film projector on a tripod stand"),
 ("jukebox-quebrada", "Vitrola quebrada", 56, {}, "broken vintage jukebox with cracked glass and faded colours"),
 ("armario-arma", "Armário de armas", 66, {}, "metal cabinet open with a rifle, shotgun and ammunition boxes inside")]),
"n6_verde": (4, 2, [
 ("bananeira-noir", "Bananeira grande", 92, {}, "big banana plant clump with dry leaves"),
 ("trepadeira", "Trepadeira na parede", 90, {"t": 1}, "hanging curtain of green vines with a few dry leaves, attached at the top"),
 ("horta-pneu", "Horta em pneus", 30, {}, "vegetable garden in stacked old tyres, lettuce and chillies"),
 ("horta-garrafa", "Horta de garrafa PET", 52, {"t": 1}, "vertical wall garden made of cut plastic bottles with herbs on a wooden frame"),
 ("raiz-calcada", "Raiz que quebrou a calçada", 20, {}, "thick tree roots breaking through concrete slabs, wide and low"),
 ("arvore-seca", "Árvore seca", 130, {}, "leafless dead twisted tree"),
 ("mamona", "Touceira de mamona", 50, {}, "castor bean bush with reddish stems and star shaped leaves"),
 ("cogumelo-podre", "Fungo da infecção", 26, {}, "cluster of sickly pale and purple fungus growths on rotten wood")]),
"n7_grande": (2, 2, [
 ("onibus-tombado", "Ônibus queimado", 92, {}, "burnt-out Brazilian city bus, side view, broken windows, no text"),
 ("fusca-mato", "Fusca tomado pelo mato", 46, {}, "abandoned beetle-type small round car, faded green, side view, plants growing out of it"),
 ("caminhao-lixo", "Caminhão de lixo parado", 88, {}, "abandoned orange garbage truck, side view, rusty"),
 ("viatura-batida", "Viatura batida", 48, {}, "crashed old police patrol car, white and dark blue, side view, broken light bar, open hood, no text")]),
"n8_grande": (2, 2, [
 ("banca-abandonada", "Banca de jornal fechada", 88, {}, "closed Brazilian street newsstand kiosk, dented metal, graffiti, torn magazines"),
 ("altar-rua", "Altar da memória", 64, {}, "street memorial wall with candles, flowers, photos and three football shirts in plain solid colours, no club crests, no stripes, wide"),
 ("posto-triagem", "Posto de triagem", 92, {}, "abandoned quarantine tent, dirty white canvas with red cross, stretcher and drip stand inside"),
 ("palco-caixas", "Paredão mudo", 96, {}, "wall of big old speakers for a funk party, torn cones, vines, covered with a tarp in part")]),
"n9_predio": (2, 2, [
 ("barraco-zinco", "Barraco de zinco", 112, {"tras": 1}, "small favela shack facade of corrugated zinc and planks, door, window with curtain"),
 ("bar-esquina", "Boteco da esquina", 124, {"tras": 1}, "small corner bar facade, half closed roller shutter, blue tiles at the bottom, striped awning, blank faded sign"),
 ("escada-morro", "Escadaria do morro", 118, {"tras": 1}, "steep concrete favela stairway between two brick walls, pipes and plants"),
 ("casa-queimada", "Casa queimada", 124, {"tras": 1}, "burnt brick favela house facade, black smoke stains over the windows, collapsed roof edge")]),
"n10_predio": (2, 2, [
 ("cinema-fechado", "Cinema fechado", 136, {"tras": 1}, "closed small neighbourhood cinema facade with an empty marquee with light bulbs, art deco, peeling paint"),
 ("farmacia-saqueada", "Farmácia saqueada", 118, {"tras": 1}, "looted pharmacy facade, broken glass front, red cross sign, bent grille"),
 ("igreja-tabua", "Igreja com tábuas", 140, {"tras": 1}, "small chapel facade with boarded door, bell, peeling pale blue paint"),
 ("muro-onca", "Muro da onça", 84, {"tras": 1}, "long exposed brick wall with a faded mural of a jaguar, plants on top")]),
"n12_casas": (4, 2, [ # casas lisas: crescem em largura e altura e aceitam cor, para montar rua
 ("casa-a", "Casa de morro A", 150, {"tras": 1, "w": 120, "h": 150, "wm": [70, 260], "hm": [70, 260], "cor": "#5f8a7c"}, "front view of a narrow two-storey favela house, whole wall in plain worn TEAL GREEN paint, two small aluminium windows per floor, concrete slab roof with rebar ends, straight sides, flat bottom"),
 ("casa-b", "Casa de morro B", 150, {"tras": 1, "w": 120, "h": 150, "wm": [70, 260], "hm": [70, 260], "cor": "#5f8a7c"}, "front view of a narrow two-storey favela house, whole wall in plain worn TEAL GREEN paint, one barred window per floor and an air conditioner, zinc roof edge, straight sides, flat bottom"),
 ("casa-c", "Casa de morro C", 150, {"tras": 1, "w": 120, "h": 150, "wm": [70, 260], "hm": [70, 260], "cor": "#5f8a7c"}, "front view of a narrow two-storey favela house, whole wall in plain worn TEAL GREEN paint, wooden shutter windows, exposed brick at one corner, clay tile roof edge, straight sides, flat bottom"),
 ("casa-d", "Casa de morro D", 150, {"tras": 1, "w": 120, "h": 150, "wm": [70, 260], "hm": [70, 260], "cor": "#5f8a7c"}, "front view of a narrow two-storey favela house, whole wall in plain worn TEAL GREEN paint, bare concrete columns framing the painted wall, tiny windows, clothes on the slab, straight sides, flat bottom"),
 ("casa-porta", "Porta de casa de morro", 66, {"tras": 1}, "old iron front door with frosted glass panes in its concrete frame, front view"),
 ("casa-janela", "Janela de casa de morro", 34, {"t": 1}, "aluminium sliding window with iron bars and a stone sill, front view"),
 ("casa-escada", "Escada de fora", 90, {"tras": 1}, "narrow concrete outside staircase going up to the right with a thin iron rail, side view"),
 ("casa-marquise", "Marquise de concreto", 16, {"t": 1}, "short concrete canopy slab with stains and moss, front view, wide")]),
"n13_grades": (2, 4, [ # grades retas: um trecho que se repete sem fim; cada uma tem versão inteira e gasta
 ("grade-alambrado-a", "Alambrado", 90, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 180]}, "very long straight rusted chain-link fence with thin steel posts, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, plain and intact"),
 ("grade-alambrado-b", "Alambrado gasta", 90, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 180]}, "very long straight rusted chain-link fence with thin steel posts, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, evenly worn and dirty all along, nothing missing"),
 ("grade-lanca-a", "Grade de ferro", 84, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 180]}, "very long straight black iron fence with vertical spear-tip bars and two rails, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, plain and intact"),
 ("grade-lanca-b", "Grade de ferro gasta", 84, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 180]}, "very long straight black iron fence with vertical spear-tip bars and two rails, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, evenly worn and dirty all along, nothing missing"),
 ("grade-tabua-a", "Cerca de tábua", 56, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 120]}, "very long straight wooden plank fence, vertical boards on two rails, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, plain and intact"),
 ("grade-tabua-b", "Cerca de tábua gasta", 56, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 120]}, "very long straight wooden plank fence, vertical boards on two rails, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, evenly worn and dirty all along, nothing missing"),
 ("grade-zinco-a", "Tapume de zinco", 78, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 160]}, "very long straight corrugated zinc sheet hoarding with wooden posts, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, plain and intact"),
 ("grade-zinco-b", "Tapume de zinco gasta", 78, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 160]}, "very long straight corrugated zinc sheet hoarding with wooden posts, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, evenly worn and dirty all along, nothing missing")]),
"n14_grades": (2, 4, [ # grades retas: um trecho que se repete sem fim; cada uma tem versão inteira e gasta
 ("grade-contencao-a", "Grade de contenção", 42, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 90]}, "very long straight crowd-control steel barrier rail, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, plain and intact"),
 ("grade-contencao-b", "Grade de contenção gasta", 42, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 90]}, "very long straight crowd-control steel barrier rail, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, evenly worn and dirty all along, nothing missing"),
 ("grade-farpado-a", "Cerca de arame farpado", 48, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 120]}, "very long straight low fence of wooden stakes with three strands of barbed wire, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, plain and intact"),
 ("grade-farpado-b", "Cerca de arame farpado gasta", 48, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 120]}, "very long straight low fence of wooden stakes with three strands of barbed wire, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, evenly worn and dirty all along, nothing missing"),
 ("grade-corrimao-a", "Guarda-corpo de ferro", 26, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 60]}, "very long straight simple iron railing with thin vertical bars, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, plain and intact"),
 ("grade-corrimao-b", "Guarda-corpo de ferro gasta", 26, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 60]}, "very long straight simple iron railing with thin vertical bars, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, evenly worn and dirty all along, nothing missing"),
 ("grade-balaustre-a", "Balaustrada", 36, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 90]}, "very long straight old concrete balustrade with identical balusters, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, plain and intact"),
 ("grade-balaustre-b", "Balaustrada gasta", 36, {"tras": 1, "faixa": 1, "wm": [16, 12000], "hm": [16, 90]}, "very long straight old concrete balustrade with identical balusters, exact side elevation, all posts and bars identical and evenly spaced, perfectly level, running the whole width of its cell, evenly worn and dirty all along, nothing missing")]),
"n15_marcas": (4, 3, [ # desgaste solto: a parede é lisa, a marca o autor põe onde quer
 ("marca-tijolo", "Reboco caído (tijolo)", 34, {"t": 1}, "irregular patch of exposed red brick with ragged plaster rim, only the patch"),
 ("marca-tijolo-g", "Reboco caído grande", 62, {"t": 1}, "large irregular patch of exposed red brick with ragged plaster rim, only the patch"),
 ("marca-bloco", "Reboco caído (bloco)", 40, {"t": 1}, "irregular patch of exposed grey cinder block with ragged plaster rim, only the patch"),
 ("marca-infiltra", "Infiltração escorrida", 70, {"t": 1}, "dark brown damp stain running down in uneven streaks, only the stain with ragged edges"),
 ("marca-limo", "Limo de rodapé", 16, {"tras": 1}, "low wide strip of green moss and dirt growing up from the ground, flat bottom"),
 ("marca-trinca", "Trinca", 58, {"t": 1}, "thin branching dark crack, only the crack line"),
 ("marca-descasca", "Tinta descascada", 30, {"t": 1}, "cluster of peeling paint flakes showing pale plaster, only the flakes"),
 ("marca-buraco", "Buraco com ferragem", 32, {"t": 1}, "blown hole in concrete with bent rebar, only the hole and its rim"),
 ("marca-tiros", "Marcas de tiro", 30, {"t": 1}, "group of seven small bullet holes with chipped rims, separate little holes close together"),
 ("marca-cartazes", "Cartazes rasgados", 40, {"t": 1}, "cluster of torn faded paper posters glued one over another, no readable text"),
 ("marca-hera", "Hera pendurada", 56, {"t": 1}, "hanging ivy and vines falling from a wall top"),
 ("marca-ferrugem", "Escorrido de ferrugem", 40, {"t": 1}, "rust drips running down from a small bolt, only bolt and drips")]),
"n11_pixo": (2, 4, [ # pichação solta: só a tinta, para pôr em qualquer parede
 ("pixo-cria", "Pichação: CRIA DO MORRO", 30, {"t": 1}, "black spray tag with drips, lettering \"CRIA DO MORRO\""),
 ("pixo-fe", "Pichação: FÉ", 40, {"t": 1}, "big faded white brush lettering \"FÉ\" with a small crown over it"),
 ("pixo-paz", "Pichação: PAZ NA QUEBRADA", 34, {"t": 1}, "two lines of faded blue spray lettering \"PAZ NA QUEBRADA\""),
 ("pixo-nao-entra", "Pichação: NÃO ENTRA", 34, {"t": 1}, "hurried dark red spray warning lettering \"NÃO ENTRA\" with an X"),
 ("pixo-tem-gente", "Pichação: TEM GENTE VIVA", 34, {"t": 1}, "two lines of white spray lettering \"TEM GENTE VIVA\" with an arrow pointing right"),
 ("pixo-saudade", "Pichação: SAUDADE", 28, {"t": 1}, "tall angular black Sao Paulo style pixo lettering \"SAUDADE\""),
 ("pixo-deus", "Pichação: DEUS É MAIS", 28, {"t": 1}, "ochre brush lettering \"DEUS É MAIS\""),
 ("pixo-riscos", "Riscos contando os dias", 26, {"t": 1}, "rows of black tally marks counting days, no letters")]),
}
def gera():
    t0 = time.time()
    def um(nm):
        C, R, v = N[nm]; p = ("GAME PROPS SHEET. %d separate objects in a strict grid of %d columns and %d rows, one centred per cell, each filling most of its cell without touching its border, wide empty background between them. " % (len(v), C, R)) + RM.LINHA + "The attached image is the style to match, do not copy its scenes. No text except lettering given in quotes, spelled exactly. Spray and brush lettering is only the paint itself with ragged faded edges, never on a piece of wall. Background one perfectly flat uniform pure chroma MAGENTA #FF00FF. Objects in reading order: " + "; ".join("(%d) %s" % (i + 1, q[4]) for i, q in enumerate(v)) + "."
        if nm == "n11_pixo":  # com a imagem de estilo o gerador põe um pedaço de muro atrás da tinta
            p = "SPRAY PAINT DECALS SHEET for a pixel art game. %d separate transparent style decals in a strict grid of %d columns and %d rows, one centred per cell. Each decal is ONLY PAINT STROKES floating directly on the flat background, the background colour is visible between and inside the letters. There is NO wall, NO plaster, NO concrete, NO bricks, NO plants, NO panel and NO shape behind the letters. PIXEL ART: big hard square pixels, limited muted palette, faded weathered paint, drips, ragged edges. Letters spelled exactly. Background one perfectly flat uniform pure GREEN #00FF00, no green in the paint. Decals in reading order: " % (len(v), C, R) + "; ".join("(%d) %s" % (i + 1, q[4]) for i, q in enumerate(v)) + "."; return RM.pede(nm, p, [], T + "bruto/%s.png" % nm)
        return RM.pede(nm, p, [T + "estilo2.png"], T + "bruto/%s.png" % nm)
    with ThreadPoolExecutor(3) as e:
        for r in e.map(um, N): print(r, round(time.time() - t0), "s", flush=True)
def corta():
    """recorte por célula, tamanho pela altura pedida; grava novas.json com nome, medida e encaixe"""
    from scipy import ndimage as I
    O = []
    for nm, (C, R, v) in N.items():
        if not os.path.exists(T + "bruto/%s.png" % nm): continue
        a = np.asarray(Image.open(T + "bruto/%s.png" % nm).convert("RGB")); hh, ww = a.shape[:2]; b, al = chave(a); L, k = I.label(I.binary_dilation(al > .5, iterations=3)); dono = {}
        for i, c in enumerate(I.find_objects(L)):
            m = (L[c] == i + 1) & (al[c] > .5)
            if m.sum() < 60: continue
            y, x = I.center_of_mass(m); dono.setdefault(int((y + c[0].start) / hh * R) * C + int((x + c[1].start) / ww * C), []).append(i + 1)
        for j, (pid, nome, alt, op, _) in enumerate(v):
            ps = dono.get(j, []); tm = [(L == i).sum() for i in ps]; ps = [i for i, t in zip(ps, tm) if t > max(tm) * .02] if nm == "n11_pixo" else ps; z = np.where(np.isin(L, ps), al, 0); ys = np.where((z > .5).sum(1) > 1)[0]; xs = np.where((z > .5).sum(0) > 1)[0]; q = slice(ys[0], ys[-1] + 1), slice(xs[0], xs[-1] + 1)
            for d, e in (("jogo", 1), ("grande", 90 / 62)):
                H = round(alt * e); W = max(1, round(z[q].shape[1] * H / z[q].shape[0])); r, A = reduz(b[q], z[q], W, H); px = r[A > .42]; Image.fromarray(fecha(r, np.where(A > .42, 1., 0.), paleta(px, 26), 1)).save(T + "pronto/%s/n-%s.png" % (d, pid), optimize=True)
                if d == "jogo": O.append({**dict(id=pid, nome=nome, folha=nm, w=W, h=H), **op})
    json.dump(O, open(T + "novas.json", "w", encoding="utf-8"), ensure_ascii=False); print(len(O), [(q["id"], q["w"], q["h"]) for q in O])
def planos(): return sorted(f[2:-8] for f in os.listdir(T + "ref") if f.startswith("f_") and f.endswith("_dia.png"))
def fundos():
    """dois planos por folha, um em cima do outro"""
    L = planos(); os.makedirs(T + "folha", exist_ok=True); t0 = time.time()
    def um(i):
        o = Image.new("RGB", (1536, 1024), (255, 0, 255))
        for k, n in enumerate(L[i:i + 2]): a = Image.open(T + "ref/f_%s_dia.png" % n).convert("RGBA").crop((0, 60, 898, 359)); a = a.resize((1536, 512), Image.NEAREST); o.paste(a, (0, 512 * k), a)
        nm = "f%02d" % (i // 2); o.save(T + "folha/%s.png" % nm)
        p = "REMASTER of the first attached image: two separate side-scrolling game background layers, one in the top half and one in the bottom half, each full width. Redraw both with exactly the same composition, same skyline contour, same objects and same positions, but with much richer believable detail. " + RM.LINHA.replace("Strict frontal orthographic side elevation, no perspective. ", "Distant, low contrast, slightly hazy, daylight. ") + "No text. Wherever the reference is magenta (sky and gaps) keep it one perfectly flat uniform pure chroma MAGENTA #FF00FF. Top: %s of Rio de Janeiro. Bottom: %s of Rio de Janeiro." % tuple((L[i:i + 2] + ["empty magenta"])[k].replace("_", " layer, ") for k in (0, 1))
        return RM.pede(nm, p, [T + "folha/%s.png" % nm, T + "estilo.png"], T + "bruto/%s.png" % nm)
    with ThreadPoolExecutor(4) as e:
        for r in e.map(um, range(0, len(L), 2)): print(r, round(time.time() - t0), "s", flush=True)
def fundos_corta(so=None):
    """volta para 898x300, fecha a emenda lateral e faz a versão da noite pela cor do plano original à noite"""
    os.makedirs(T + "pronto/fundo", exist_ok=True)
    for i, n in enumerate(planos()):
        f = T + "bruto/f%02d.png" % (i // 2)
        if not os.path.exists(f): print("sem", n); continue
        from scipy import ndimage as I
        a = np.asarray(Image.open(f).convert("RGB").resize((1536, 1024), Image.NEAREST))[512 * (i % 2) + 4:512 * (i % 2) + 508].astype(float); k0 = np.median(a[:8].reshape(-1, 3), 0)
        mg = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; ceu = mg > 70  # fundo de recorte
        if k0[1] > 60:  # o gerador pintou o céu de uma cor só: sai o que é dessa cor e encosta no alto
            L, _ = I.label(np.abs(a - k0).max(-1) < 26); topo = np.unique(L[:6]); ceu |= np.isin(L, topo[topo > 0])
        al = np.where(ceu, 0., 1.); e = np.clip(mg - 6, 0, None)[..., None]; b = (a - e * [.8, 0, .8]).clip(0, 255)
        r, A = map(np.array, reduz(b, al, 938, 300)); m = 40; k = np.linspace(0, 1, m)[None, :, None]  # as últimas 40 colunas entram no começo: repete sem degrau
        p, q = A[:, 898:, None] * (1 - k), A[:, :m, None] * k; r[:, :m] = (r[:, 898:] * p + r[:, :m] * q) / np.maximum(p + q, 1e-3); A[:, :m] = (p + q)[..., 0]; r, A = r[:, :898], A[:, :898]
        dia = fecha(r, np.where(A > .5, 1., 0.), paleta(r[A > .5], 32), 0); Image.fromarray(dia).save(T + "pronto/fundo/%s-dia.png" % n, optimize=True)
        def med(p): q = np.asarray(Image.open(T + "ref/f_%s_%s.png" % (n, p)).convert("RGBA")).astype(float)[60:300]; q = q[q[..., 3] > 200][:, :3]; return q.mean(0), q.std(0) + 1
        (d0, d1), (n0, n1) = med("dia"), med("noite"); no = dia.copy(); c = dia[..., :3].astype(float); no[..., :3] = np.clip((c - d0) * np.clip(n1 / d1, .25, 1.1) + n0, 0, 255) * (dia[..., 3:] > 0); Image.fromarray(no).save(T + "pronto/fundo/%s-noite.png" % n, optimize=True)
    print("ok")
if __name__ == "__main__": globals()[sys.argv[2]]()
