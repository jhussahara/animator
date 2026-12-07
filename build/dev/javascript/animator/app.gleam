//// Animator!!!

import builtins
import data
import drawing
import editor
import errors
import examples
import gleam/int
import gleam/list
import gleam/result
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// App's public address (problem 13)
pub const public_url = "https://github.com/jhussahara/animator.git"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// link to video (problem 14)
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const default_code =
  "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    source: String,
    code_open: Bool,
    output: String,
    shape_slider: Int,
    speed: Int,
    drawings: List(#(String, String)),
    current: String,
  )
}

pub type Msg {
  SetCode(String)
  SetShape(String)
  SetSpeed(String)
  SelectDrawing(String)
  CreateDrawing(String)
  // Layout controls
  ToggleCode
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let #(current, drawings) = case data.load() {
    Ok(saved) -> saved
    Error(Nil) -> {
      let first = case examples.all {
        [#(name, _), ..] -> name
        [] -> "untitled"
      }
      #(first, examples.all)
    }
  }
  let source = result.unwrap(list.key_find(drawings, current), default_code)
  #(
    Model(
      source: source,
      code_open: True,
      output: "",
      shape_slider: 10,
      speed: 10,
      drawings: drawings,
      current: current,
    ),
    // Effects that happen automatically at the start go here.
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(source)) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      |> result.map_error(errors.error_message)
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────
fn redraw(model: Model) -> #(Model, Effect(Msg)) {
  case run_source(model.shape_slider, model.source) {
    Ok(paths) -> #(
      Model(..model, output: ""),
      effect.from(fn(_dispatch) {
        render.set_drawing(
          list.map(paths, fn(p) { render.render_path(p, "#4f46e5") }),
        )
      }),
    )
    Error(msg) -> #(
      Model(..model, output: msg),
      effect.from(fn(_dispatch) { render.set_drawing([]) }),
    )
  }
}

fn set_source(
  drawings: List(#(String, String)),
  name: String,
  source: String,
) -> List(#(String, String)) {
  list.map(drawings, fn(d) {
    case d.0 == name {
      True -> #(name, source)
      False -> d
    }
  })
}

fn save_effect(model: Model) -> Effect(Msg) {
  effect.from(fn(_dispatch) { data.save(model.current, model.drawings) })
}

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

  
    SetCode(text) -> {
      let #(new_model, draw_effect) =
        redraw(
          Model(
            ..model,
            source: text,
            drawings: set_source(model.drawings, model.current, text),
          ),
        )
      #(new_model, effect.batch([draw_effect, save_effect(new_model)]))
    }

    SetShape(value) -> {
      let n = result.unwrap(int.parse(value), model.shape_slider)
      redraw(Model(..model, shape_slider: n))
    }

    SetSpeed(value) -> {
      let n = result.unwrap(int.parse(value), model.speed)
      #(
        Model(..model, speed: n),
        effect.from(fn(_dispatch) { render.set_speed(int.to_float(n) /. 10.0) }),
      )
    }

    SelectDrawing("+new") -> #(
      model,
      effect.from(fn(dispatch) {
        dispatch(CreateDrawing(data.prompt_drawing_name()))
      }),
    )

    SelectDrawing(name) ->
      case list.key_find(model.drawings, name) {
        Ok(source) -> {
          let #(new_model, draw_effect) =
            redraw(Model(..model, current: name, source: source))
          #(
            new_model,
            effect.batch([
              editor.mount(source, SetCode),
              draw_effect,
              save_effect(new_model),
            ]),
          )
        }
        Error(Nil) -> #(model, effect.none())
      }

    CreateDrawing(name) ->
      case name, list.key_find(model.drawings, name) {
        "", _ -> #(model, effect.none())

        _, Ok(_) -> update(model, SelectDrawing(name))

        _, Error(Nil) ->
          update(
            Model(
              ..model,
              drawings: list.append(model.drawings, [#(name, default_code)]),
            ),
            SelectDrawing(name),
          )
      }
  }
}

// ── View ──────────────────────────────────────────────────────────────────


pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }

  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    view_anim(model),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    view_control(model),
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    html.pre([attr.class("output")], [html.text(model.output)]),
  ])
}

fn view_control(model: Model) -> Element(Msg) {
  html.div([attr.class("controls")], [
    html.select(
      [
        attr.attribute("data-test-id", "drawing-select"),
        event.on_change(SelectDrawing),
      ],
     
      list.append(
        list.map(model.drawings, fn(d) {
          html.option(
            [attr.value(d.0), attr.selected(d.0 == model.current)],
            d.0,
          )
        }),
        [html.option([attr.value("+new")], "+ New drawing…")],
      ),
    ),
    html.label([], [html.text("Shape")]),
    html.input([
      attr.type_("range"),
      attr.min("0"),
      attr.max("100"),
      attr.value(int.to_string(model.shape_slider)),
      attr.attribute("data-test-id", "shape-slider"),
      event.on_input(SetShape),
    ]),
    html.label([], [html.text("Speed")]),
    html.input([
      attr.type_("range"),
      attr.min("-30"),
      attr.max("30"),
      attr.value(int.to_string(model.speed)),
      attr.attribute("data-test-id", "speed-slider"),
      event.on_input(SetSpeed),
    ]),
  ])
}


fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
