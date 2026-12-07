//# sourceMappingURL=render.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import {
  setDrawing as set_drawing,
  setSpeed as set_speed,
  resetClock as reset_clock,
} from "./canvas.mjs";
import * as $geometry from "./geometry.mjs";
import {
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import * as $shape from "./shape.mjs";
import { Arc, Circle, ColorLine, Disc, Line, Point, Polygon } from "./shape.mjs";

export { reset_clock, set_drawing, set_speed };

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end) =>
  new RenderPath(points, thickness, color, start, end);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;

/**
 * The colour prefix that tells canvas.mjs to fill a path, not just stroke it.
 */
export const fill_prefix = "fill:";

function arc_step(
  loop$center,
  loop$r,
  loop$from,
  loop$sweep,
  loop$i,
  loop$steps,
  loop$acc
) {
  while (true) {
    let center = loop$center;
    let r = loop$r;
    let from = loop$from;
    let sweep = loop$sweep;
    let i = loop$i;
    let steps = loop$steps;
    let acc = loop$acc;
    let $ = i < 0;
    if ($) {
      return acc;
    } else {
      let angle = from + (divideFloat(
        (sweep * $int.to_float(i)),
        $int.to_float(steps)
      ));
      let p = new Point(
        center.x + (r * $geometry.cos_deg(angle)),
        center.y + (r * $geometry.sin_deg(angle)),
      );
      loop$center = center;
      loop$r = r;
      loop$from = from;
      loop$sweep = sweep;
      loop$i = i - 1;
      loop$steps = steps;
      loop$acc = listPrepend(p, acc);
    }
  }
}

/**
 * Points along a circle of radius r around center, from angle `from` to angle
 * `to` (degrees), about one every 4 degrees so the curve looks smooth.
 * 
 * @ignore
 */
function arc_points(center, r, from, to) {
  let sweep = to - from;
  let steps = $int.max(2, $float.round($float.absolute_value(sweep) / 4.0));
  return arc_step(center, r, from, sweep, steps, steps, $List$Empty$const);
}

export function render_path(path, color) {
  let $ = path.shape;
  if ($ instanceof Line) {
    let a = $.start;
    let b = $.end;
    return new RenderPath(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path.thickness,
      color,
      path.start,
      path.end,
    );
  } else if ($ instanceof ColorLine) {
    let a = $.start;
    let b = $.end;
    let c = $.color;
    return new RenderPath(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path.thickness,
      c,
      path.start,
      path.end,
    );
  } else if ($ instanceof Circle) {
    let center = $.center;
    let r = $.radius;
    let c = $.color;
    return new RenderPath(
      arc_points(center, r, 0.0, 360.0),
      path.thickness,
      c,
      path.start,
      path.end,
    );
  } else if ($ instanceof Arc) {
    let center = $.center;
    let r = $.radius;
    let from = $.start_angle;
    let to = $.end_angle;
    let c = $.color;
    return new RenderPath(
      arc_points(center, r, from, to),
      path.thickness,
      c,
      path.start,
      path.end,
    );
  } else if ($ instanceof Disc) {
    let center = $.center;
    let r = $.radius;
    let c = $.color;
    return new RenderPath(
      listPrepend(center, arc_points(center, r, 0.0, 360.0)),
      path.thickness,
      fill_prefix + c,
      path.start,
      path.end,
    );
  } else {
    let points = $.points;
    let c = $.color;
    let _block;
    if (points instanceof $Empty) {
      _block = points;
    } else {
      let first = points.head;
      _block = $list.append(points, listPrepend(first, $List$Empty$const));
    }
    let closed = _block;
    return new RenderPath(
      closed,
      path.thickness,
      fill_prefix + c,
      path.start,
      path.end,
    );
  }
}
