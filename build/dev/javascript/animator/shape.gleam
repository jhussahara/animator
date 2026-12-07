//// The drawing Path types produced by the evaluator and rendered by the
//// animator.
////
//// The canvas maps a 1000-wide box centred on the origin onto its full size, and
//// x, y, and thickness are all in those units.

/// A point in world coordinates.
pub type Point {
  Point(x: Float, y: Float)
}

pub type Shape {
  Line(start: Point, end: Point)
  // ── Extension: colours, curves, and filled shapes ──
  // Every `color` is a CSS colour string built from a Color(r, g, b) or Hue(h)
  // record in the user's draw code (see drawing.to_color).
  /// A straight line in a chosen colour.
  ColorLine(start: Point, end: Point, color: String)
  /// A full circle outline that sweeps clockwise from the right-hand side.
  Circle(center: Point, radius: Float, color: String)
  /// Part of a circle, from start_angle to end_angle in degrees (0 points right,
  /// angles grow clockwise on screen). It sweeps in that direction.
  Arc(
    center: Point,
    radius: Float,
    start_angle: Float,
    end_angle: Float,
    color: String,
  )
  /// A filled circle that grows like a pie wedge sweeping around its centre.
  Disc(center: Point, radius: Float, color: String)
  /// A filled polygon through its points (closed automatically). It fills in
  /// as a fan from the first point while its outline is drawn.
  Polygon(points: List(Point), color: String)
}

pub type Path {
  // start and end are the times (in tenths of a second) between which the path is
  // drawn: the reveal runs linearly from nothing at start to the complete shape at
  // end. A path with end <= start appears complete the moment it starts.
  Path(shape: Shape, start: Float, end: Float, thickness: Float)
}
