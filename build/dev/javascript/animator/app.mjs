//# sourceMappingURL=app.mjs.map
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, output, shape_slider, speed, drawings, current) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.output = output;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.drawings = drawings;
    this.current = current;
  }
}
export const Model$Model = (source, code_open, output, shape_slider, speed, drawings, current) =>
  new Model(source, code_open, output, shape_slider, speed, drawings, current);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$output = (value) => value.output;
export const Model$Model$2 = (value) => value.output;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$4 = (value) => value.speed;
export const Model$Model$drawings = (value) => value.drawings;
export const Model$Model$5 = (value) => value.drawings;
export const Model$Model$current = (value) => value.current;
export const Model$Model$6 = (value) => value.current;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SetShape extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShape = ($0) => new SetShape($0);
export const Msg$isSetShape = (value) => value instanceof SetShape;
export const Msg$SetShape$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class CreateDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$CreateDrawing = ($0) => new CreateDrawing($0);
export const Msg$isCreateDrawing = (value) => value instanceof CreateDrawing;
export const Msg$CreateDrawing$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * App's public address (problem 13)
 */
export const public_url = "https://github.com/jhussahara/animator.git";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * link to video (problem 14)
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let _block;
  let $1 = $data.load();
  if ($1 instanceof Ok) {
    let saved = $1[0];
    _block = saved;
  } else {
    let _block$1;
    let $2 = $examples.all;
    if ($2 instanceof $Empty) {
      _block$1 = "untitled";
    } else {
      let name = $2.head[0];
      _block$1 = name;
    }
    let first = _block$1;
    _block = [first, $examples.all];
  }
  let $ = _block;
  let current = $[0];
  let drawings = $[1];
  let source = $result.unwrap($list.key_find(drawings, current), default_code);
  return [
    new Model(source, true, "", 10, 10, drawings, current),
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from((dispatch) => { return dispatch(new SetCode(source)); }),
          $List$Empty$const,
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function redraw(model) {
  let $ = run_source(model.shape_slider, model.source);
  if ($ instanceof Ok) {
    let paths = $[0];
    return [
      new Model(
        model.source,
        model.code_open,
        "",
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current,
      ),
      $effect.from(
        (_) => {
          return $render.set_drawing(
            $list.map(
              paths,
              (p) => { return $render.render_path(p, "#4f46e5"); },
            ),
          );
        },
      ),
    ];
  } else {
    let msg = $[0];
    return [
      new Model(
        model.source,
        model.code_open,
        msg,
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current,
      ),
      $effect.from((_) => { return $render.set_drawing($List$Empty$const); }),
    ];
  }
}

function set_source(drawings, name, source) {
  return $list.map(
    drawings,
    (d) => {
      let $ = d[0] === name;
      if ($) {
        return [name, source];
      } else {
        return d;
      }
    },
  );
}

function save_effect(model) {
  return $effect.from(
    (_) => { return $data.save(model.current, model.drawings); },
  );
}

export function update(loop$model, loop$msg) {
  while (true) {
    let model = loop$model;
    let msg = loop$msg;
    if (msg instanceof SetCode) {
      let text = msg[0];
      let $ = redraw(
        new Model(
          text,
          model.code_open,
          model.output,
          model.shape_slider,
          model.speed,
          set_source(model.drawings, model.current, text),
          model.current,
        ),
      );
      let new_model = $[0];
      let draw_effect = $[1];
      return [
        new_model,
        $effect.batch(
          listPrepend(
            draw_effect,
            listPrepend(save_effect(new_model), $List$Empty$const),
          ),
        ),
      ];
    } else if (msg instanceof SetShape) {
      let value = msg[0];
      let n = $result.unwrap($int.parse(value), model.shape_slider);
      return redraw(
        new Model(
          model.source,
          model.code_open,
          model.output,
          n,
          model.speed,
          model.drawings,
          model.current,
        ),
      );
    } else if (msg instanceof SetSpeed) {
      let value = msg[0];
      let n = $result.unwrap($int.parse(value), model.speed);
      return [
        new Model(
          model.source,
          model.code_open,
          model.output,
          model.shape_slider,
          n,
          model.drawings,
          model.current,
        ),
        $effect.from(
          (_) => { return $render.set_speed($int.to_float(n) / 10.0); },
        ),
      ];
    } else if (msg instanceof SelectDrawing) {
      let $ = msg[0];
      if ($ === "+new") {
        return [
          model,
          $effect.from(
            (dispatch) => {
              return dispatch(new CreateDrawing($data.prompt_drawing_name()));
            },
          ),
        ];
      } else {
        let name = $;
        let $1 = $list.key_find(model.drawings, name);
        if ($1 instanceof Ok) {
          let source = $1[0];
          let $2 = redraw(
            new Model(
              source,
              model.code_open,
              model.output,
              model.shape_slider,
              model.speed,
              model.drawings,
              name,
            ),
          );
          let new_model = $2[0];
          let draw_effect = $2[1];
          return [
            new_model,
            $effect.batch(
              listPrepend(
                $editor.mount(source, (var0) => { return new SetCode(var0); }),
                listPrepend(
                  draw_effect,
                  listPrepend(save_effect(new_model), $List$Empty$const),
                ),
              ),
            ),
          ];
        } else {
          return [model, $effect.none()];
        }
      }
    } else if (msg instanceof CreateDrawing) {
      let name = msg[0];
      let $ = $list.key_find(model.drawings, name);
      if (name === "") {
        return [model, $effect.none()];
      } else if ($ instanceof Ok) {
        loop$model = model;
        loop$msg = new SelectDrawing(name);
      } else {
        loop$model = new Model(
          model.source,
          model.code_open,
          model.output,
          model.shape_slider,
          model.speed,
          $list.append(
            model.drawings,
            listPrepend([name, default_code], $List$Empty$const),
          ),
          model.current,
        );
        loop$msg = new SelectDrawing(name);
      }
    } else {
      return [
        new Model(
          model.source,
          !model.code_open,
          model.output,
          model.shape_slider,
          model.speed,
          model.drawings,
          model.current,
        ),
        $effect.none(),
      ];
    }
  }
}

function view_control(model) {
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      $html.select(
        listPrepend(
          $attr.attribute("data-test-id", "drawing-select"),
          listPrepend(
            $event.on_change((var0) => { return new SelectDrawing(var0); }),
            $List$Empty$const,
          ),
        ),
        $list.append(
          $list.map(
            model.drawings,
            (d) => {
              return $html.option(
                listPrepend(
                  $attr.value(d[0]),
                  listPrepend(
                    $attr.selected(d[0] === model.current),
                    $List$Empty$const,
                  ),
                ),
                d[0],
              );
            },
          ),
          listPrepend(
            $html.option(
              listPrepend($attr.value("+new"), $List$Empty$const),
              "+ New drawing…",
            ),
            $List$Empty$const,
          ),
        ),
      ),
      listPrepend(
        $html.label(
          $List$Empty$const,
          listPrepend($html.text("Shape"), $List$Empty$const),
        ),
        listPrepend(
          $html.input(
            listPrepend(
              $attr.type_("range"),
              listPrepend(
                $attr.min("0"),
                listPrepend(
                  $attr.max("100"),
                  listPrepend(
                    $attr.value($int.to_string(model.shape_slider)),
                    listPrepend(
                      $attr.attribute("data-test-id", "shape-slider"),
                      listPrepend(
                        $event.on_input(
                          (var0) => { return new SetShape(var0); },
                        ),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
          listPrepend(
            $html.label(
              $List$Empty$const,
              listPrepend($html.text("Speed"), $List$Empty$const),
            ),
            listPrepend(
              $html.input(
                listPrepend(
                  $attr.type_("range"),
                  listPrepend(
                    $attr.min("-30"),
                    listPrepend(
                      $attr.max("30"),
                      listPrepend(
                        $attr.value($int.to_string(model.speed)),
                        listPrepend(
                          $attr.attribute("data-test-id", "speed-slider"),
                          listPrepend(
                            $event.on_input(
                              (var0) => { return new SetSpeed(var0); },
                            ),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ),
    ),
  );
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        view_control(model),
        listPrepend(
          $html.canvas(
            listPrepend(
              $attr.id("animation-canvas"),
              listPrepend($attr.class$("canvas"), $List$Empty$const),
            ),
          ),
          listPrepend(
            $html.pre(
              listPrepend($attr.class$("output"), $List$Empty$const),
              listPrepend($html.text(model.output), $List$Empty$const),
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      296,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 8312,
        end: 8361,
        pattern_start: 8323,
        pattern_end: 8328
      }
    )
  }
  return undefined;
}
