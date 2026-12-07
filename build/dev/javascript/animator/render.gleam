//// Convert each shape into a list of points called a RenderPath.

import geometry
import gleam/float
import gleam/int
import gleam/list
import shape.{
  type Path, type Point, Arc, Circle, ColorLine, Disc, Line, Point, Polygon,
}

/// One path as canvas.mjs setDrawing consumes it (field by field): the
/// polyline, stroke colour/width, and the start and end times (in tenths of a second)
/// between which the reveal runs — so the renderer's clock needs no shape
/// knowledge.
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    start: Float,
    end: Float,
  )
}

// ── The canvas (canvas.mjs) ───────────────────────────────────────────────────

/// Replace the drawing being animated in the page's
/// `<canvas id="animation-canvas">` element. If that element doesn't appear within
/// about 10 seconds, this logs an error to the browser console. This keeps the
/// current time, so a drawing that replaces a finished one appears complete. To
/// animate it from the start, also call reset_clock.
@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

/// Set the animation's speed, as a multiple of its normal speed: 1.0 is normal and
/// is where it starts, 0.0 pauses, and a negative rate plays it backward.
/// Time stops at the start of the drawing and when its last path finishes, so
/// playing a finished drawing again takes a call to reset_clock.
@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

/// Jump the animation back to its start, where the canvas is empty.
@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

pub fn render_path(path: Path, color: String) -> RenderPath {
  case path.shape {
    Line(a, b) ->
      RenderPath([a, b], path.thickness, color, path.start, path.end)
    ColorLine(a, b, c) ->
      RenderPath([a, b], path.thickness, c, path.start, path.end)
    Circle(center, r, c) ->
      RenderPath(
        arc_points(center, r, 0.0, 360.0),
        path.thickness,
        c,
        path.start,
        path.end,
      )
    Arc(center, r, from, to, c) ->
      RenderPath(
        arc_points(center, r, from, to),
        path.thickness,
        c,
        path.start,
        path.end,
      )
    // Filled shapes: canvas.mjs fills the revealed part of a polyline whose
    // colour starts with "fill:". Starting a disc at its centre makes the
    // filled prefix a growing pie wedge.
    Disc(center, r, c) ->
      RenderPath(
        [center, ..arc_points(center, r, 0.0, 360.0)],
        path.thickness,
        fill_prefix <> c,
        path.start,
        path.end,
      )
    Polygon(points, c) -> {
      let closed = case points {
        [first, ..] -> list.append(points, [first])
        [] -> []
      }
      RenderPath(closed, path.thickness, fill_prefix <> c, path.start, path.end)
    }
  }
}

/// The colour prefix that tells canvas.mjs to fill a path, not just stroke it.
pub const fill_prefix = "fill:"

/// Points along a circle of radius r around center, from angle `from` to angle
/// `to` (degrees), about one every 4 degrees so the curve looks smooth.
fn arc_points(center: Point, r: Float, from: Float, to: Float) -> List(Point) {
  let sweep = to -. from
  let steps = int.max(2, float.round(float.absolute_value(sweep) /. 4.0))
  arc_step(center, r, from, sweep, steps, steps, [])
}

// The points for steps i, i - 1, ..., 0, built back to front onto acc.
fn arc_step(
  center: Point,
  r: Float,
  from: Float,
  sweep: Float,
  i: Int,
  steps: Int,
  acc: List(Point),
) -> List(Point) {
  case i < 0 {
    True -> acc
    False -> {
      let angle = from +. sweep *. int.to_float(i) /. int.to_float(steps)
      let p =
        Point(
          center.x +. r *. geometry.cos_deg(angle),
          center.y +. r *. geometry.sin_deg(angle),
        )
      arc_step(center, r, from, sweep, i - 1, steps, [p, ..acc])
    }
  }
}
