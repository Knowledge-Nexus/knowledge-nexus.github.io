"""O turtle do executor (frontend/public/runner/turtle.py), corrido aqui com o CPython.

No browser, `_nexus_canvas.send` leva os comandos ao executor; aqui guardam-se numa lista.
"""

import importlib.util
import json
import math
import sys
import types
from pathlib import Path

import pytest

TURTLE = Path(__file__).parents[2] / "frontend" / "public" / "runner" / "turtle.py"


@pytest.fixture
def turtle(monkeypatch):
    sent: list[dict] = []
    canvas = types.ModuleType("_nexus_canvas")
    canvas.send = lambda payload: sent.extend(json.loads(payload))  # type: ignore[attr-defined]
    monkeypatch.setitem(sys.modules, "_nexus_canvas", canvas)
    spec = importlib.util.spec_from_file_location("nexus_turtle", TURTLE)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)

    def commands() -> list[dict]:
        module._nexus_flush()
        return sent

    module.commands = commands
    return module


def moves(commands: list[dict]) -> list[dict]:
    return [c for c in commands if c["t"] == "move"]


def test_square_returns_home(turtle):
    for _ in range(4):
        turtle.forward(100)
        turtle.left(90)
    assert turtle.heading() == 0
    assert abs(turtle.position()) < 1e-9
    lines = moves(turtle.commands())
    assert [(m["x"], m["y"]) for m in lines] == [(100, 0), (100, 100), (0, 100), (0, 0)]
    assert all(m["pen"] and m["sp"] == 3 for m in lines)


def test_circle_closes_and_uses_the_same_steps(turtle):
    turtle.circle(50)
    lines = moves(turtle.commands())
    # O mesmo número de lados do turtle original: 1 + int(min(11 + r/6, 59)).
    assert len(lines) == 1 + int(min(11 + 50 / 6, 59))
    assert math.isclose(turtle.xcor(), 0, abs_tol=1e-6)
    assert math.isclose(turtle.ycor(), 0, abs_tol=1e-6)
    assert math.isclose(max(m["y"] for m in lines), 100, abs_tol=0.5)


def test_pen_up_moves_without_drawing(turtle):
    turtle.penup()
    turtle.goto(30, 40)
    turtle.pendown()
    turtle.setx(0)
    first, second = moves(turtle.commands())
    assert not first["pen"] and second["pen"]
    assert turtle.distance(0, 0) == 40


def test_colors(turtle):
    turtle.color("red", "light blue")
    assert turtle.color() == ("red", "light blue")
    turtle.pencolor(1, 0.5, 0)
    turtle.colormode(255)
    turtle.fillcolor((0, 128, 255))
    states = [c for c in turtle.commands() if c["t"] == "state"]
    assert states[-1]["c"] == "#ff8000"
    assert states[-1]["fc"] == "#0080ff"
    assert states[1]["fc"] == "lightblue"
    with pytest.raises(turtle.TurtleGraphicsError):
        turtle.pencolor(300, 0, 0)
    with pytest.raises(turtle.TurtleGraphicsError):
        turtle.pencolor("#12")


def test_fill_sends_the_polygon(turtle):
    turtle.fillcolor("yellow")
    turtle.begin_fill()
    for _ in range(3):
        turtle.forward(60)
        turtle.left(120)
    turtle.end_fill()
    assert not turtle.filling()
    fill = next(c for c in turtle.commands() if c["t"] == "efill")
    assert fill["c"] == "yellow"
    assert len(fill["p"]) == 1 and len(fill["p"][0]) == 4


def test_tracer_off_draws_at_once(turtle):
    turtle.tracer(0)
    turtle.speed("slowest")
    turtle.forward(10)
    turtle.update()
    assert moves(turtle.commands())[-1]["sp"] == 0


def test_logo_mode_and_radians(turtle):
    turtle.mode("logo")
    assert turtle.heading() == 0
    turtle.right(90)
    assert turtle.heading() == 90
    turtle.forward(10)
    assert math.isclose(turtle.xcor(), 10, abs_tol=1e-9)
    turtle.radians()
    assert math.isclose(turtle.heading(), math.pi / 2)


def test_many_turtles_and_stamps(turtle):
    a = turtle.Turtle()
    b = turtle.Turtle(shape="turtle")
    b.forward(20)
    stamp = b.stamp()
    b.clearstamp(stamp)
    assert a.position() == (0, 0)
    assert b.shape() == "turtle"
    sent = turtle.commands()
    assert {c["tu"] for c in sent if c["t"] == "state"} == {0, 1}
    assert [c["t"] for c in sent if c.get("sid") == stamp] == ["stamp", "unstamp"]
    assert turtle.Screen() is a.getscreen() is b.getscreen()


def test_events_warn_once(turtle, capsys, monkeypatch):
    monkeypatch.setenv("NEXUS_TURTLE_EVENTS", "sem eventos")
    screen = turtle.Screen()
    screen.onkey(lambda: None, "Up")
    screen.listen()
    turtle.ontimer(lambda: None, 100)
    turtle.done()
    assert capsys.readouterr().err == "sem eventos\n"


def test_write_and_dot(turtle):
    turtle.write("Olá", align="center", font=("Arial", 14, "bold"))
    turtle.dot(20, "blue")
    turtle.dot("red")
    sent = turtle.commands()
    text = next(c for c in sent if c["t"] == "text")
    assert text["s"] == "Olá" and text["a"] == "center" and text["f"] == ["Arial", 14, "bold"]
    dots = [c for c in sent if c["t"] == "dot"]
    assert [(d["d"], d["c"]) for d in dots] == [(20, "blue"), (5, "red")]


def test_star_import_exposes_the_usual_names(turtle):
    names = set(turtle.__all__)
    for name in ("Turtle", "Screen", "forward", "left", "circle", "done", "bgcolor", "speed"):
        assert name in names
        assert hasattr(turtle, name)
