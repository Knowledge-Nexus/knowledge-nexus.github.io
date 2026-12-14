"""O módulo turtle do Python, a desenhar no executor do modo de programação.

O Pyodide não traz o turtle (o original precisa do Tk). Este faz aqui as contas (posição,
direcção, círculos, preenchimentos, carimbos) e manda ao executor a lista do que desenhar
(`_nexus_canvas.send`, um JSON por lote), que ele anima num canvas à velocidade de cada
tartaruga. Segue a interface do turtle da biblioteca padrão: as funções do módulo usam a
tartaruga e o ecrã por omissão. Os eventos (teclas, cliques, temporizadores) não funcionam,
porque quando o desenho aparece o programa já acabou: avisam uma vez.
"""

import json
import math
import os
import sys
import time

try:
    import _nexus_canvas
except ImportError:  # fora do executor (testes): o que se desenha não vai para lado nenhum
    _nexus_canvas = None


class TurtleGraphicsError(Exception):
    """Erro do turtle (cor inválida, forma desconhecida…)."""


class Terminator(Exception):
    """Existe para os programas que o apanham; aqui nunca é lançado."""


class Vec2D(tuple):
    """Um vector 2D (é o que `position()` devolve)."""

    def __new__(cls, x, y):
        return tuple.__new__(cls, (x, y))

    def __add__(self, other):
        return Vec2D(self[0] + other[0], self[1] + other[1])

    def __sub__(self, other):
        return Vec2D(self[0] - other[0], self[1] - other[1])

    def __mul__(self, other):
        if isinstance(other, Vec2D):
            return self[0] * other[0] + self[1] * other[1]
        return Vec2D(self[0] * other, self[1] * other)

    def __rmul__(self, other):
        if isinstance(other, (int, float)):
            return Vec2D(self[0] * other, self[1] * other)
        return NotImplemented

    def __neg__(self):
        return Vec2D(-self[0], -self[1])

    def __abs__(self):
        return math.hypot(self[0], self[1])

    def rotate(self, angle):
        c, s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
        return Vec2D(self[0] * c - self[1] * s, self[0] * s + self[1] * c)

    def __getnewargs__(self):
        return (self[0], self[1])

    def __repr__(self):
        return f"({self[0]:.2f},{self[1]:.2f})"


_SPEEDS = {"fastest": 0, "fast": 10, "normal": 6, "slow": 3, "slowest": 1}
_SHAPES = ["arrow", "blank", "circle", "classic", "square", "triangle", "turtle"]
_EVENTS_TEXT = "NEXUS_TURTLE_EVENTS"


def _num(value):
    return round(float(value), 3)


class _Channel:
    """Junta os comandos e manda-os em lotes (a cada 400 ou a cada 50 ms)."""

    def __init__(self):
        self.commands = []
        self.last = time.monotonic()

    def send(self, command):
        self.commands.append(command)
        if len(self.commands) >= 400 or time.monotonic() - self.last > 0.05:
            self.flush()

    def flush(self):
        if self.commands and _nexus_canvas is not None:
            _nexus_canvas.send(json.dumps(self.commands, separators=(",", ":")))
        self.commands = []
        self.last = time.monotonic()


_channel = _Channel()
_warned = set()


def _warn_events():
    if "events" in _warned:
        return
    _warned.add("events")
    text = os.environ.get(_EVENTS_TEXT) or (
        "turtle: events (keys, clicks, timers) do not work here; the drawing appears "
        "after the program ends."
    )
    _channel.flush()
    print(text, file=sys.stderr)


class _Screen:
    """O ecrã (há só um: `Screen()` devolve sempre o mesmo)."""

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._setup()
        return cls._instance

    def _setup(self):
        self._turtles = []
        self._bgcolor = "white"
        self._colormode = 1.0
        self._mode = "standard"
        self._tracer = 1
        self._delay = 10
        self._size = (400, 300)
        self._shapes = list(_SHAPES)
        self._next_id = 0
        self._next_stamp = 0

    def _send(self, command):
        _channel.send(command)

    # --- cores -----------------------------------------------------------------------------
    def _css(self, value):
        """A cor como o canvas a percebe ("#rrggbb" ou um nome)."""
        if isinstance(value, str):
            text = value.strip()
            if text.startswith("#"):
                digits = text[1:]
                if len(digits) == 12:  # #rrrrggggbbbb, como no Tk
                    digits = digits[0:2] + digits[4:6] + digits[8:10]
                if len(digits) not in (3, 6) or any(
                    ch not in "0123456789abcdefABCDEF" for ch in digits
                ):
                    raise TurtleGraphicsError(f"bad color string: {value}")
                return "#" + digits.lower()
            if not text:
                raise TurtleGraphicsError(f"bad color string: {value}")
            return text.replace(" ", "").lower()
        try:
            r, g, b = value
        except (TypeError, ValueError):
            raise TurtleGraphicsError(f"bad color arguments: {value}") from None
        mode = self._colormode
        if not all(isinstance(c, (int, float)) and 0 <= c <= mode for c in (r, g, b)):
            raise TurtleGraphicsError(f"bad color sequence: {value}")
        if mode == 1.0:
            r, g, b = (round(255 * c) for c in (r, g, b))
        return "#{:02x}{:02x}{:02x}".format(*(round(c) for c in (r, g, b)))

    def _color_arg(self, args):
        """O que se escreveu (`"red"`, `(1, 0, 0)` ou `1, 0, 0`) como valor e como css."""
        value = args[0] if len(args) == 1 else tuple(args)
        if isinstance(value, list):
            value = tuple(value)
        return value, self._css(value)

    # --- o ecrã ----------------------------------------------------------------------------
    def bgcolor(self, *args):
        if not args:
            return self._bgcolor
        self._bgcolor, css = self._color_arg(args)
        self._send({"t": "bg", "c": css})
        return None

    def colormode(self, cmode=None):
        if cmode is None:
            return self._colormode
        if cmode == 1.0:
            self._colormode = 1.0
        elif cmode == 255:
            self._colormode = 255
        else:
            raise TurtleGraphicsError(f"bad colormode: {cmode}")
        return None

    def mode(self, mode=None):
        if mode is None:
            return self._mode
        mode = mode.lower()
        if mode not in ("standard", "logo", "world"):
            raise TurtleGraphicsError(f"No turtle-graphics-mode {mode}")
        self._mode = mode
        if mode in ("standard", "logo"):
            self._send({"t": "coords", "box": None})
        self.reset()
        return None

    def setworldcoordinates(self, llx, lly, urx, ury):
        if self._mode != "world":
            self._mode = "world"
        self._send({"t": "coords", "box": [_num(llx), _num(lly), _num(urx), _num(ury)]})

    def setup(self, width=0.5, height=0.75, startx=None, starty=None):
        # Em fracção do ecrã (como no original) conta-se um ecrã de 1280×800.
        w = width * 1280 if isinstance(width, float) and width <= 1 else width
        h = height * 800 if isinstance(height, float) and height <= 1 else height
        self._size = (int(w), int(h))
        self._send({"t": "area", "w": int(w), "h": int(h)})

    def screensize(self, canvwidth=None, canvheight=None, bg=None):
        if canvwidth is None and canvheight is None and bg is None:
            return self._size
        if canvwidth is not None and canvheight is not None:
            self._size = (int(canvwidth), int(canvheight))
            self._send({"t": "area", "w": self._size[0], "h": self._size[1]})
        if bg is not None:
            self.bgcolor(bg)
        return None

    def window_width(self):
        return self._size[0]

    def window_height(self):
        return self._size[1]

    def tracer(self, n=None, delay=None):
        if n is None:
            return self._tracer
        self._tracer = int(n)
        if delay is not None:
            self._delay = int(delay)
        if self._tracer:
            _channel.flush()
        return None

    def delay(self, delay=None):
        if delay is None:
            return self._delay
        self._delay = int(delay)
        return None

    def update(self):
        _channel.flush()

    def title(self, titlestring):
        self._send({"t": "title", "s": str(titlestring)})

    def turtles(self):
        return list(self._turtles)

    def getshapes(self):
        return sorted(self._shapes)

    def register_shape(self, name, shape=None):
        if shape is None:
            # Imagens .gif: não há como as ler aqui; a forma fica a clássica.
            self._shapes.append(name)
            return
        points = [[_num(x), _num(y)] for x, y in shape]
        self._shapes.append(name)
        self._send({"t": "shape", "n": name, "p": points})

    addshape = register_shape

    def clear(self):
        """Apaga tudo (desenhos e tartarugas) e volta ao início."""
        for turtle in self._turtles:
            turtle._gone = True
        self._turtles = []
        self._bgcolor = "white"
        self._tracer = 1
        Turtle._pen = None
        self._send({"t": "clearscreen"})

    clearscreen = clear

    def reset(self):
        for turtle in self._turtles:
            turtle.reset()

    resetscreen = reset

    def bgpic(self, picname=None):
        return "nopic" if picname is None else None

    def textinput(self, title, prompt):
        _channel.flush()
        try:
            return input(f"{prompt} ")
        except EOFError:
            return None

    def numinput(self, title, prompt, default=None, minval=None, maxval=None):
        answer = self.textinput(title, prompt)
        if answer is None:
            return default
        try:
            value = float(answer)
        except ValueError:
            return default
        if minval is not None and value < minval:
            return default
        if maxval is not None and value > maxval:
            return default
        return value

    # --- o que não se pode fazer aqui ------------------------------------------------------
    def _no_events(self, *args, **kwargs):
        _warn_events()

    onkey = onkeypress = onkeyrelease = onclick = onscreenclick = ontimer = _no_events
    listen = _no_events

    def mainloop(self):
        _channel.flush()

    done = mainloop

    def exitonclick(self):
        _channel.flush()

    def bye(self):
        _channel.flush()

    def getcanvas(self):
        raise TurtleGraphicsError("there is no Tk canvas here")


TurtleScreen = _Screen


def Screen():
    """O ecrã (sempre o mesmo)."""
    return _Screen()


class Turtle:
    """Uma tartaruga: anda, vira e desenha."""

    _pen = None

    def __init__(self, shape="classic", undobuffersize=1000, visible=True, canvas=None):
        self.screen = Screen()
        self._id = self.screen._next_id
        self.screen._next_id += 1
        self.screen._turtles.append(self)
        self._gone = False
        self._init_state(shape, visible)
        self._state()

    def _init_state(self, shape="classic", visible=True):
        self._x = 0.0
        self._y = 0.0
        self._heading = 90.0 if self.screen._mode == "logo" else 0.0  # graus, sentido directo
        self._degrees_per_unit = 1.0
        self._fullcircle = 360.0
        self._pendown = True
        self._pensize = 1
        self._pencolor = "black"
        self._pencss = "black"
        self._fillcolor = "black"
        self._fillcss = "black"
        self._visible = visible
        self._speed = 3
        self._shape = shape if shape in self.screen._shapes else "classic"
        self._stretch = (1.0, 1.0)
        self._outline = 1
        self._tilt = 0.0
        self._filling = False
        self._fill_path = []
        self._poly = None
        self._stamps = []

    def _send(self, command):
        if self._gone:
            # Uma tartaruga de um ecrã limpo volta a aparecer, como no original.
            self._gone = False
            self.screen._turtles.append(self)
            self._state()
        command["tu"] = self._id
        self.screen._send(command)

    def _state(self):
        self._send(
            {
                "t": "state",
                "x": _num(self._x),
                "y": _num(self._y),
                "h": _num(self._heading),
                "v": self._visible,
                "shape": self._shape,
                "c": self._pencss,
                "fc": self._fillcss,
                "w": self._pensize,
                "sz": [self._stretch[0], self._stretch[1]],
                "o": self._outline,
                "tilt": _num(self._tilt),
            }
        )

    def _anim(self):
        return self._speed if self.screen._tracer else 0

    # --- ângulos ---------------------------------------------------------------------------
    def degrees(self, fullcircle=360.0):
        self._fullcircle = float(fullcircle)
        self._degrees_per_unit = 360.0 / self._fullcircle

    def radians(self):
        self.degrees(2 * math.pi)

    def _user_heading(self, heading):
        if self.screen._mode == "logo":
            heading = 90.0 - heading
        return round((heading / self._degrees_per_unit) % self._fullcircle, 10)

    def heading(self):
        return self._user_heading(self._heading)

    def _rotate(self, degrees, speed=None):
        start = self._heading
        self._heading = (self._heading + degrees) % 360.0
        self._send(
            {
                "t": "turn",
                "h0": _num(start),
                "h": _num(start + degrees),
                "sp": self._anim() if speed is None else speed,
            }
        )

    def left(self, angle):
        self._rotate(angle * self._degrees_per_unit)

    def right(self, angle):
        self._rotate(-angle * self._degrees_per_unit)

    lt = left
    rt = right

    def setheading(self, to_angle):
        target = to_angle * self._degrees_per_unit
        if self.screen._mode == "logo":
            target = 90.0 - target
        delta = (target - self._heading) % 360.0
        if delta > 180.0:
            delta -= 360.0
        self._rotate(delta)

    seth = setheading

    # --- movimento -------------------------------------------------------------------------
    def _goto(self, x, y, draw=True):
        x0, y0 = self._x, self._y
        self._x, self._y = float(x), float(y)
        if self._filling:
            self._fill_path.append((self._x, self._y))
        if self._poly is not None:
            self._poly.append(Vec2D(self._x, self._y))
        self._send(
            {
                "t": "move",
                "x0": _num(x0),
                "y0": _num(y0),
                "x": _num(self._x),
                "y": _num(self._y),
                "pen": self._pendown and draw,
                "c": self._pencss,
                "w": self._pensize,
                "sp": self._anim(),
            }
        )

    def _go(self, distance):
        angle = math.radians(self._heading)
        self._goto(self._x + distance * math.cos(angle), self._y + distance * math.sin(angle))

    def forward(self, distance):
        self._go(distance)

    def backward(self, distance):
        self._go(-distance)

    fd = forward
    bk = back = backward

    def goto(self, x, y=None):
        if y is None:
            x, y = x
        self._goto(x, y)

    setpos = setposition = goto

    def teleport(self, x=None, y=None, *, fill_gap=False):
        x = self._x if x is None else x
        y = self._y if y is None else y
        if self._filling and not fill_gap:
            self._fill_path.append(None)  # quebra o contorno do preenchimento
        self._goto(x, y, draw=False)

    def setx(self, x):
        self._goto(x, self._y)

    def sety(self, y):
        self._goto(self._x, y)

    def home(self):
        self._goto(0, 0)
        self.setheading(0)

    def position(self):
        return Vec2D(self._x, self._y)

    pos = position

    def xcor(self):
        return self._x

    def ycor(self):
        return self._y

    def distance(self, x, y=None):
        if y is None:
            x, y = x.position() if isinstance(x, Turtle) else x
        return math.hypot(x - self._x, y - self._y)

    def towards(self, x, y=None):
        if y is None:
            x, y = x.position() if isinstance(x, Turtle) else x
        angle = math.degrees(math.atan2(y - self._y, x - self._x)) % 360.0
        return self._user_heading(angle)

    def circle(self, radius, extent=None, steps=None):
        """Um polígono regular que parece um círculo (o mesmo cálculo do original)."""
        if extent is None:
            extent = self._fullcircle
        if steps is None:
            frac = abs(extent) / self._fullcircle
            steps = 1 + int(min(11 + abs(radius) / 6.0, 59.0) * frac)
        w = extent / steps
        w2 = 0.5 * w
        length = 2.0 * radius * math.sin(math.radians(w2 * self._degrees_per_unit))
        if radius < 0:
            length, w, w2 = -length, -w, -w2
        self._rotate(w2 * self._degrees_per_unit, speed=0)
        for _ in range(steps):
            self._go(length)
            self._rotate(w * self._degrees_per_unit, speed=0)
        self._rotate(-w2 * self._degrees_per_unit, speed=0)

    # --- a caneta --------------------------------------------------------------------------
    def penup(self):
        self._pendown = False

    def pendown(self):
        self._pendown = True

    pu = up = penup
    pd = down = pendown

    def isdown(self):
        return self._pendown

    def pensize(self, width=None):
        if width is None:
            return self._pensize
        self._pensize = width
        self._state()
        return None

    width = pensize

    def speed(self, speed=None):
        if speed is None:
            return self._speed
        if isinstance(speed, str):
            speed = _SPEEDS.get(speed.lower(), 3)
        speed = round(float(speed))
        self._speed = speed if 0.5 < speed < 10.5 else 0
        return None

    def pencolor(self, *args):
        if not args:
            return self._pencolor
        self._pencolor, self._pencss = self.screen._color_arg(args)
        self._state()
        return None

    def fillcolor(self, *args):
        if not args:
            return self._fillcolor
        self._fillcolor, self._fillcss = self.screen._color_arg(args)
        self._state()
        return None

    def color(self, *args):
        if not args:
            return self._pencolor, self._fillcolor
        if len(args) == 1:
            self._pencolor, self._pencss = self.screen._color_arg(args)
            self._fillcolor, self._fillcss = self._pencolor, self._pencss
        elif len(args) == 2:
            self._pencolor, self._pencss = self.screen._color_arg(args[:1])
            self._fillcolor, self._fillcss = self.screen._color_arg(args[1:])
        elif len(args) == 3:
            self._pencolor, self._pencss = self.screen._color_arg(args)
            self._fillcolor, self._fillcss = self._pencolor, self._pencss
        else:
            raise TurtleGraphicsError(f"bad color arguments: {args}")
        self._state()
        return None

    def pen(self, pen=None, **pendict):
        if pen is None and not pendict:
            return {
                "shown": self._visible,
                "pendown": self._pendown,
                "pencolor": self._pencolor,
                "fillcolor": self._fillcolor,
                "pensize": self._pensize,
                "speed": self._speed,
                "resizemode": "noresize",
                "stretchfactor": self._stretch,
                "outline": self._outline,
                "tilt": self._tilt,
            }
        settings = dict(pen or {}, **pendict)
        if "shown" in settings:
            self._visible = bool(settings["shown"])
        if "pendown" in settings:
            self._pendown = bool(settings["pendown"])
        if "pencolor" in settings:
            self._pencolor, self._pencss = self.screen._color_arg((settings["pencolor"],))
        if "fillcolor" in settings:
            self._fillcolor, self._fillcss = self.screen._color_arg((settings["fillcolor"],))
        if "pensize" in settings:
            self._pensize = settings["pensize"]
        if "speed" in settings:
            self.speed(settings["speed"])
        if "stretchfactor" in settings:
            self._stretch = tuple(settings["stretchfactor"])
        if "outline" in settings:
            self._outline = settings["outline"]
        self._state()
        return None

    # --- preencher -------------------------------------------------------------------------
    def filling(self):
        return self._filling

    def begin_fill(self):
        self._filling = True
        self._fill_path = [(self._x, self._y)]
        self._send({"t": "bfill"})

    def end_fill(self):
        if not self._filling:
            return
        self._filling = False
        parts, part = [], []
        for point in self._fill_path:
            if point is None:
                parts.append(part)
                part = []
            else:
                part.append([_num(point[0]), _num(point[1])])
        parts.append(part)
        parts = [p for p in parts if len(p) > 2]
        self._fill_path = []
        self._send({"t": "efill", "p": parts, "c": self._fillcss})

    def begin_poly(self):
        self._poly = [Vec2D(self._x, self._y)]

    def end_poly(self):
        self._last_poly = tuple(self._poly or ())
        self._poly = None

    def get_poly(self):
        return getattr(self, "_last_poly", None)

    # --- desenhar sem andar ----------------------------------------------------------------
    def dot(self, size=None, *color):
        if size is not None and not isinstance(size, (int, float)):
            color = (size, *color)
            size = None
        if size is None:
            size = max(self._pensize + 4, 2 * self._pensize)
        css = self._pencss if not color else self.screen._color_arg(color)[1]
        self._send({"t": "dot", "x": _num(self._x), "y": _num(self._y), "d": size, "c": css})

    def write(self, arg, move=False, align="left", font=("Arial", 8, "normal")):
        family, size, style = (tuple(font) + ("Arial", 8, "normal")[len(font) :])[:3]
        text = str(arg)
        self._send(
            {
                "t": "text",
                "x": _num(self._x),
                "y": _num(self._y),
                "s": text,
                "a": align if align in ("left", "center", "right") else "left",
                "f": [str(family), size, str(style)],
                "c": self._pencss,
            }
        )
        if move:
            # Sem medir o texto aqui: uma estimativa da largura, como num tipo de letra comum.
            longest = max((len(line) for line in text.split("\n")), default=0)
            self._goto(self._x + longest * size * 0.75, self._y, draw=False)

    def stamp(self):
        self.screen._next_stamp += 1
        stamp_id = self.screen._next_stamp
        self._stamps.append(stamp_id)
        self._send(
            {
                "t": "stamp",
                "sid": stamp_id,
                "x": _num(self._x),
                "y": _num(self._y),
                "h": _num(self._heading),
                "shape": self._shape,
                "c": self._pencss,
                "fc": self._fillcss,
                "sz": [self._stretch[0], self._stretch[1]],
                "o": self._outline,
                "tilt": _num(self._tilt),
            }
        )
        return stamp_id

    def clearstamp(self, stampid):
        if stampid in self._stamps:
            self._stamps.remove(stampid)
            self._send({"t": "unstamp", "sid": stampid})

    def clearstamps(self, n=None):
        if n is None:
            chosen = list(self._stamps)
        elif n >= 0:
            chosen = self._stamps[:n]
        else:
            chosen = self._stamps[n:]
        for stamp_id in chosen:
            self.clearstamp(stamp_id)

    # --- a forma ---------------------------------------------------------------------------
    def shape(self, name=None):
        if name is None:
            return self._shape
        if name not in self.screen._shapes:
            raise TurtleGraphicsError(f"There is no shape named {name}")
        self._shape = name
        self._state()
        return None

    def shapesize(self, stretch_wid=None, stretch_len=None, outline=None):
        if stretch_wid is None and stretch_len is None and outline is None:
            return self._stretch[0], self._stretch[1], self._outline
        if stretch_wid is not None and stretch_len is None:
            stretch_len = stretch_wid
        wid = self._stretch[0] if stretch_wid is None else stretch_wid
        length = self._stretch[1] if stretch_len is None else stretch_len
        self._stretch = (float(wid), float(length))
        if outline is not None:
            self._outline = outline
        self._state()
        return None

    turtlesize = shapesize

    def resizemode(self, rmode=None):
        return "noresize" if rmode is None else None

    def tilt(self, angle):
        self._tilt = (self._tilt + angle * self._degrees_per_unit) % 360.0
        self._state()

    def settiltangle(self, angle):
        self._tilt = (angle * self._degrees_per_unit) % 360.0
        self._state()

    def tiltangle(self, angle=None):
        if angle is None:
            return self._tilt / self._degrees_per_unit
        self.settiltangle(angle)
        return None

    def hideturtle(self):
        self._visible = False
        self._state()

    def showturtle(self):
        self._visible = True
        self._state()

    ht = hideturtle
    st = showturtle

    def isvisible(self):
        return self._visible

    # --- limpar ----------------------------------------------------------------------------
    def clear(self):
        self._filling = False
        self._fill_path = []
        self._stamps = []
        self._send({"t": "clear"})

    def reset(self):
        self.clear()
        self._init_state(self._shape, True)
        self._state()

    # --- outras ----------------------------------------------------------------------------
    def clone(self):
        twin = Turtle(shape=self._shape, visible=self._visible)
        for name, value in vars(self).items():
            if name not in ("_id", "screen", "_stamps", "_gone"):
                setattr(twin, name, list(value) if isinstance(value, list) else value)
        twin._state()
        return twin

    def getturtle(self):
        return self

    getpen = getturtle

    def getscreen(self):
        return self.screen

    def setundobuffer(self, size):
        return None

    def undobufferentries(self):
        return 0

    def _no_events(self, *args, **kwargs):
        _warn_events()

    onclick = onrelease = ondrag = _no_events


RawTurtle = RawPen = Pen = Turtle


def _getpen():
    if Turtle._pen is None:
        Turtle._pen = Turtle()
    return Turtle._pen


_SCREEN_FUNCTIONS = [
    "addshape", "bgcolor", "bgpic", "bye", "clearscreen", "colormode", "delay", "exitonclick",
    "getcanvas", "getshapes", "listen", "mainloop", "mode", "numinput", "onkey", "onkeypress",
    "onkeyrelease", "onscreenclick", "ontimer", "register_shape", "resetscreen", "screensize",
    "setup", "setworldcoordinates", "textinput", "title", "tracer", "turtles", "update",
    "window_height", "window_width", "done",
]  # fmt: skip
_TURTLE_FUNCTIONS = [
    "back", "backward", "begin_fill", "begin_poly", "bk", "circle", "clear", "clearstamp",
    "clearstamps", "clone", "color", "degrees", "distance", "dot", "down", "end_fill",
    "end_poly", "fd", "fillcolor", "filling", "forward", "get_poly", "getpen", "getscreen",
    "getturtle", "goto", "heading", "hideturtle", "home", "ht", "isdown", "isvisible", "left",
    "lt", "onclick", "ondrag", "onrelease", "pd", "pen", "pencolor", "pendown", "pensize",
    "penup", "pos", "position", "pu", "radians", "right", "reset", "resizemode", "rt", "seth",
    "setheading", "setpos", "setposition", "settiltangle", "setundobuffer", "setx", "sety",
    "shape", "shapesize", "showturtle", "speed", "st", "stamp", "teleport", "tilt", "tiltangle",
    "towards", "turtlesize", "undobufferentries", "up", "width", "write", "xcor", "ycor",
]  # fmt: skip


def _screen_function(name):
    def function(*args, **kwargs):
        return getattr(Screen(), name)(*args, **kwargs)

    function.__name__ = name
    function.__doc__ = getattr(_Screen, name).__doc__
    return function


def _turtle_function(name):
    def function(*args, **kwargs):
        return getattr(_getpen(), name)(*args, **kwargs)

    function.__name__ = name
    function.__doc__ = getattr(Turtle, name).__doc__
    return function


for _name in _SCREEN_FUNCTIONS:
    globals()[_name] = _screen_function(_name)
for _name in _TURTLE_FUNCTIONS:
    globals()[_name] = _turtle_function(_name)
del _name


def _nexus_flush():
    """O executor chama-a no fim do programa: manda o que ainda não foi."""
    _channel.flush()


__all__ = [
    "Pen", "RawPen", "RawTurtle", "Screen", "Terminator", "Turtle", "TurtleGraphicsError",
    "TurtleScreen", "Vec2D", *_SCREEN_FUNCTIONS, *_TURTLE_FUNCTIONS,
]  # fmt: skip
