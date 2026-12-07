//# sourceMappingURL=shape.mjs.map
import { CustomType as $CustomType } from "./gleam.mjs";

export class Point extends $CustomType {
  constructor(x, y) {
    super();
    this.x = x;
    this.y = y;
  }
}
export const Point$Point = (x, y) => new Point(x, y);
export const Point$isPoint = (value) => value instanceof Point;
export const Point$Point$x = (value) => value.x;
export const Point$Point$0 = (value) => value.x;
export const Point$Point$y = (value) => value.y;
export const Point$Point$1 = (value) => value.y;

export class Line extends $CustomType {
  constructor(start, end) {
    super();
    this.start = start;
    this.end = end;
  }
}
export const Shape$Line = (start, end) => new Line(start, end);
export const Shape$isLine = (value) => value instanceof Line;
export const Shape$Line$start = (value) => value.start;
export const Shape$Line$0 = (value) => value.start;
export const Shape$Line$end = (value) => value.end;
export const Shape$Line$1 = (value) => value.end;

/**
 * A straight line in a chosen colour.
 */
export class ColorLine extends $CustomType {
  constructor(start, end, color) {
    super();
    this.start = start;
    this.end = end;
    this.color = color;
  }
}
export const Shape$ColorLine = (start, end, color) =>
  new ColorLine(start, end, color);
export const Shape$isColorLine = (value) => value instanceof ColorLine;
export const Shape$ColorLine$start = (value) => value.start;
export const Shape$ColorLine$0 = (value) => value.start;
export const Shape$ColorLine$end = (value) => value.end;
export const Shape$ColorLine$1 = (value) => value.end;
export const Shape$ColorLine$color = (value) => value.color;
export const Shape$ColorLine$2 = (value) => value.color;

/**
 * A full circle outline that sweeps clockwise from the right-hand side.
 */
export class Circle extends $CustomType {
  constructor(center, radius, color) {
    super();
    this.center = center;
    this.radius = radius;
    this.color = color;
  }
}
export const Shape$Circle = (center, radius, color) =>
  new Circle(center, radius, color);
export const Shape$isCircle = (value) => value instanceof Circle;
export const Shape$Circle$center = (value) => value.center;
export const Shape$Circle$0 = (value) => value.center;
export const Shape$Circle$radius = (value) => value.radius;
export const Shape$Circle$1 = (value) => value.radius;
export const Shape$Circle$color = (value) => value.color;
export const Shape$Circle$2 = (value) => value.color;

/**
 * Part of a circle, from start_angle to end_angle in degrees (0 points right,
 * angles grow clockwise on screen). It sweeps in that direction.
 */
export class Arc extends $CustomType {
  constructor(center, radius, start_angle, end_angle, color) {
    super();
    this.center = center;
    this.radius = radius;
    this.start_angle = start_angle;
    this.end_angle = end_angle;
    this.color = color;
  }
}
export const Shape$Arc = (center, radius, start_angle, end_angle, color) =>
  new Arc(center, radius, start_angle, end_angle, color);
export const Shape$isArc = (value) => value instanceof Arc;
export const Shape$Arc$center = (value) => value.center;
export const Shape$Arc$0 = (value) => value.center;
export const Shape$Arc$radius = (value) => value.radius;
export const Shape$Arc$1 = (value) => value.radius;
export const Shape$Arc$start_angle = (value) => value.start_angle;
export const Shape$Arc$2 = (value) => value.start_angle;
export const Shape$Arc$end_angle = (value) => value.end_angle;
export const Shape$Arc$3 = (value) => value.end_angle;
export const Shape$Arc$color = (value) => value.color;
export const Shape$Arc$4 = (value) => value.color;

/**
 * A filled circle that grows like a pie wedge sweeping around its centre.
 */
export class Disc extends $CustomType {
  constructor(center, radius, color) {
    super();
    this.center = center;
    this.radius = radius;
    this.color = color;
  }
}
export const Shape$Disc = (center, radius, color) =>
  new Disc(center, radius, color);
export const Shape$isDisc = (value) => value instanceof Disc;
export const Shape$Disc$center = (value) => value.center;
export const Shape$Disc$0 = (value) => value.center;
export const Shape$Disc$radius = (value) => value.radius;
export const Shape$Disc$1 = (value) => value.radius;
export const Shape$Disc$color = (value) => value.color;
export const Shape$Disc$2 = (value) => value.color;

/**
 * A filled polygon through its points (closed automatically). It fills in
 * as a fan from the first point while its outline is drawn.
 */
export class Polygon extends $CustomType {
  constructor(points, color) {
    super();
    this.points = points;
    this.color = color;
  }
}
export const Shape$Polygon = (points, color) => new Polygon(points, color);
export const Shape$isPolygon = (value) => value instanceof Polygon;
export const Shape$Polygon$points = (value) => value.points;
export const Shape$Polygon$0 = (value) => value.points;
export const Shape$Polygon$color = (value) => value.color;
export const Shape$Polygon$1 = (value) => value.color;

export class Path extends $CustomType {
  constructor(shape, start, end, thickness) {
    super();
    this.shape = shape;
    this.start = start;
    this.end = end;
    this.thickness = thickness;
  }
}
export const Path$Path = (shape, start, end, thickness) =>
  new Path(shape, start, end, thickness);
export const Path$isPath = (value) => value instanceof Path;
export const Path$Path$shape = (value) => value.shape;
export const Path$Path$0 = (value) => value.shape;
export const Path$Path$start = (value) => value.start;
export const Path$Path$1 = (value) => value.start;
export const Path$Path$end = (value) => value.end;
export const Path$Path$2 = (value) => value.end;
export const Path$Path$thickness = (value) => value.thickness;
export const Path$Path$3 = (value) => value.thickness;
