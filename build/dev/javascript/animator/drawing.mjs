//# sourceMappingURL=drawing.mjs.map
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $errors from "./errors.mjs";
import { BadDrawing, EvalError$PathLimit$const } from "./errors.mjs";
import * as $evaluator from "./evaluator.mjs";
import { VData, VInt, VList } from "./evaluator.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
} from "./gleam.mjs";
import * as $limits from "./limits.mjs";
import * as $shape from "./shape.mjs";
import { Arc, Circle, ColorLine, Disc, Line, Path, Point, Polygon } from "./shape.mjs";

function channel(n) {
  return $int.to_string($int.clamp(n, 0, 255));
}

/**
 * A colour record as a CSS colour string: Color(r, g, b) with each channel
 * clamped to 0..255, or Hue(h), a vivid colour at angle h on the colour wheel
 * (0 red, 120 green, 240 blue; any Int works, wrapping every 360).
 * 
 * @ignore
 */
function to_color(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(new BadDrawing("expected a Color(r, g, b) or Hue(h)"));
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        let $2 = $.head;
        if ($2 instanceof VInt && v.tag === "Hue") {
          let h = $2[0];
          let wrapped = ((h % 360) + 360) % 360;
          return new Ok(("hsl(" + $int.to_string(wrapped)) + ", 85%, 55%)");
        } else {
          return new Error(
            new BadDrawing("expected a Color(r, g, b) or Hue(h)"),
          );
        }
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          return new Error(
            new BadDrawing("expected a Color(r, g, b) or Hue(h)"),
          );
        } else if ($2.tail instanceof $Empty) {
          let $3 = $.head;
          if ($3 instanceof VInt) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let $5 = $2.head;
              if ($5 instanceof VInt && v.tag === "Color") {
                let r = $3[0];
                let g = $4[0];
                let b = $5[0];
                return new Ok(
                  ((((("rgb(" + channel(r)) + ", ") + channel(g)) + ", ") + channel(
                    b,
                  )) + ")",
                );
              } else {
                return new Error(
                  new BadDrawing("expected a Color(r, g, b) or Hue(h)"),
                );
              }
            } else {
              return new Error(
                new BadDrawing("expected a Color(r, g, b) or Hue(h)"),
              );
            }
          } else {
            return new Error(
              new BadDrawing("expected a Color(r, g, b) or Hue(h)"),
            );
          }
        } else {
          return new Error(
            new BadDrawing("expected a Color(r, g, b) or Hue(h)"),
          );
        }
      }
    }
  } else {
    return new Error(new BadDrawing("expected a Color(r, g, b) or Hue(h)"));
  }
}

function to_point(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(new BadDrawing("expected a Point"));
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(new BadDrawing("expected a Point"));
      } else if ($1.tail instanceof $Empty) {
        let $2 = $.head;
        if ($2 instanceof VInt) {
          let $3 = $1.head;
          if ($3 instanceof VInt && v.tag === "Point") {
            let x = $2[0];
            let y = $3[0];
            return new Ok(new Point($int.to_float(x), $int.to_float(y)));
          } else {
            return new Error(new BadDrawing("expected a Point"));
          }
        } else {
          return new Error(new BadDrawing("expected a Point"));
        }
      } else {
        return new Error(new BadDrawing("expected a Point"));
      }
    }
  } else {
    return new Error(new BadDrawing("expected a Point"));
  }
}

function to_radius(v) {
  if (v instanceof VInt) {
    let r = v[0];
    if (r > 0) {
      return new Ok($int.to_float(r));
    } else {
      return new Error(new BadDrawing("a radius must be a positive Int"));
    }
  } else {
    return new Error(new BadDrawing("a radius must be a positive Int"));
  }
}

function to_shape(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      let $1 = v.tag;
      if ($1 === "Arc") {
        return new Error(
          new BadDrawing("an Arc's start_angle and end_angle must be Ints"),
        );
      } else if ($1 === "Polygon") {
        return new Error(
          new BadDrawing("a Polygon's points must be a list of Points"),
        );
      } else {
        return new Error(
          new BadDrawing("a Path's shape must be a recognized shape"),
        );
      }
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        let $2 = v.tag;
        if ($2 === "Arc") {
          return new Error(
            new BadDrawing("an Arc's start_angle and end_angle must be Ints"),
          );
        } else if ($2 === "Polygon") {
          return new Error(
            new BadDrawing("a Polygon's points must be a list of Points"),
          );
        } else {
          return new Error(
            new BadDrawing("a Path's shape must be a recognized shape"),
          );
        }
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          let $3 = v.tag;
          if ($3 === "Line") {
            let start = $.head;
            let end = $1.head;
            return $result.try$(
              to_point(start),
              (a) => {
                return $result.try$(
                  to_point(end),
                  (b) => { return new Ok(new Line(a, b)); },
                );
              },
            );
          } else if ($3 === "Arc") {
            return new Error(
              new BadDrawing("an Arc's start_angle and end_angle must be Ints"),
            );
          } else if ($3 === "Polygon") {
            let $4 = $.head;
            if ($4 instanceof VList) {
              let color = $1.head;
              let points = $4[0];
              return $result.try$(
                $list.try_map(points, to_point),
                (ps) => {
                  return $result.try$(
                    to_color(color),
                    (c) => {
                      if (ps instanceof $Empty) {
                        return new Error(
                          new BadDrawing("a Polygon needs at least 3 points"),
                        );
                      } else {
                        let $5 = ps.tail;
                        if ($5 instanceof $Empty) {
                          return new Error(
                            new BadDrawing("a Polygon needs at least 3 points"),
                          );
                        } else if ($5.tail instanceof $Empty) {
                          return new Error(
                            new BadDrawing("a Polygon needs at least 3 points"),
                          );
                        } else {
                          return new Ok(new Polygon(ps, c));
                        }
                      }
                    },
                  );
                },
              );
            } else {
              return new Error(
                new BadDrawing("a Polygon's points must be a list of Points"),
              );
            }
          } else {
            return new Error(
              new BadDrawing("a Path's shape must be a recognized shape"),
            );
          }
        } else {
          let $3 = $2.tail;
          if ($3 instanceof $Empty) {
            let $4 = v.tag;
            if ($4 === "ColorLine") {
              let start = $.head;
              let end = $1.head;
              let color = $2.head;
              return $result.try$(
                to_point(start),
                (a) => {
                  return $result.try$(
                    to_point(end),
                    (b) => {
                      return $result.try$(
                        to_color(color),
                        (c) => { return new Ok(new ColorLine(a, b, c)); },
                      );
                    },
                  );
                },
              );
            } else if ($4 === "Circle") {
              let center = $.head;
              let radius = $1.head;
              let color = $2.head;
              return $result.try$(
                to_point(center),
                (p) => {
                  return $result.try$(
                    to_radius(radius),
                    (r) => {
                      return $result.try$(
                        to_color(color),
                        (c) => { return new Ok(new Circle(p, r, c)); },
                      );
                    },
                  );
                },
              );
            } else if ($4 === "Arc") {
              return new Error(
                new BadDrawing(
                  "an Arc's start_angle and end_angle must be Ints",
                ),
              );
            } else if ($4 === "Disc") {
              let center = $.head;
              let radius = $1.head;
              let color = $2.head;
              return $result.try$(
                to_point(center),
                (p) => {
                  return $result.try$(
                    to_radius(radius),
                    (r) => {
                      return $result.try$(
                        to_color(color),
                        (c) => { return new Ok(new Disc(p, r, c)); },
                      );
                    },
                  );
                },
              );
            } else if ($4 === "Polygon") {
              return new Error(
                new BadDrawing("a Polygon's points must be a list of Points"),
              );
            } else {
              return new Error(
                new BadDrawing("a Path's shape must be a recognized shape"),
              );
            }
          } else {
            let $4 = $3.tail;
            if ($4 instanceof $Empty) {
              let $5 = v.tag;
              if ($5 === "Arc") {
                return new Error(
                  new BadDrawing(
                    "an Arc's start_angle and end_angle must be Ints",
                  ),
                );
              } else if ($5 === "Polygon") {
                return new Error(
                  new BadDrawing("a Polygon's points must be a list of Points"),
                );
              } else {
                return new Error(
                  new BadDrawing("a Path's shape must be a recognized shape"),
                );
              }
            } else if ($4.tail instanceof $Empty) {
              let $5 = $2.head;
              if ($5 instanceof VInt) {
                let $6 = $3.head;
                if ($6 instanceof VInt) {
                  let $7 = v.tag;
                  if ($7 === "Arc") {
                    let center = $.head;
                    let radius = $1.head;
                    let color = $4.head;
                    let from = $5[0];
                    let to = $6[0];
                    return $result.try$(
                      to_point(center),
                      (p) => {
                        return $result.try$(
                          to_radius(radius),
                          (r) => {
                            return $result.try$(
                              to_color(color),
                              (c) => {
                                return new Ok(
                                  new Arc(
                                    p,
                                    r,
                                    $int.to_float(from),
                                    $int.to_float(to),
                                    c,
                                  ),
                                );
                              },
                            );
                          },
                        );
                      },
                    );
                  } else if ($7 === "Polygon") {
                    return new Error(
                      new BadDrawing(
                        "a Polygon's points must be a list of Points",
                      ),
                    );
                  } else {
                    return new Error(
                      new BadDrawing(
                        "a Path's shape must be a recognized shape",
                      ),
                    );
                  }
                } else {
                  let $7 = v.tag;
                  if ($7 === "Arc") {
                    return new Error(
                      new BadDrawing(
                        "an Arc's start_angle and end_angle must be Ints",
                      ),
                    );
                  } else if ($7 === "Polygon") {
                    return new Error(
                      new BadDrawing(
                        "a Polygon's points must be a list of Points",
                      ),
                    );
                  } else {
                    return new Error(
                      new BadDrawing(
                        "a Path's shape must be a recognized shape",
                      ),
                    );
                  }
                }
              } else {
                let $6 = v.tag;
                if ($6 === "Arc") {
                  return new Error(
                    new BadDrawing(
                      "an Arc's start_angle and end_angle must be Ints",
                    ),
                  );
                } else if ($6 === "Polygon") {
                  return new Error(
                    new BadDrawing(
                      "a Polygon's points must be a list of Points",
                    ),
                  );
                } else {
                  return new Error(
                    new BadDrawing("a Path's shape must be a recognized shape"),
                  );
                }
              }
            } else {
              let $5 = v.tag;
              if ($5 === "Arc") {
                return new Error(
                  new BadDrawing(
                    "an Arc's start_angle and end_angle must be Ints",
                  ),
                );
              } else if ($5 === "Polygon") {
                return new Error(
                  new BadDrawing("a Polygon's points must be a list of Points"),
                );
              } else {
                return new Error(
                  new BadDrawing("a Path's shape must be a recognized shape"),
                );
              }
            }
          }
        }
      }
    }
  } else {
    return new Error(
      new BadDrawing("a Path's shape must be a recognized shape"),
    );
  }
}

function to_path(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(new BadDrawing("some element is not a well-formed path"));
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(
          new BadDrawing("some element is not a well-formed path"),
        );
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          return new Error(
            new BadDrawing("some element is not a well-formed path"),
          );
        } else {
          let $3 = $2.tail;
          if ($3 instanceof $Empty) {
            return new Error(
              new BadDrawing("some element is not a well-formed path"),
            );
          } else if ($3.tail instanceof $Empty) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let $5 = $2.head;
              if ($5 instanceof VInt) {
                let $6 = $3.head;
                if ($6 instanceof VInt && v.tag === "Path") {
                  let shape = $.head;
                  let start = $4[0];
                  let end = $5[0];
                  let thickness = $6[0];
                  return $result.try$(
                    to_shape(shape),
                    (s) => {
                      return new Ok(
                        new Path(
                          s,
                          $int.to_float(start),
                          $int.to_float(end),
                          $int.to_float(thickness),
                        ),
                      );
                    },
                  );
                } else {
                  return new Error(
                    new BadDrawing("some element is not a well-formed path"),
                  );
                }
              } else {
                return new Error(
                  new BadDrawing("some element is not a well-formed path"),
                );
              }
            } else {
              return new Error(
                new BadDrawing("some element is not a well-formed path"),
              );
            }
          } else {
            return new Error(
              new BadDrawing("some element is not a well-formed path"),
            );
          }
        }
      }
    }
  } else {
    return new Error(new BadDrawing("some element is not a well-formed path"));
  }
}

/**
 * Call the program's draw function on shape_slider, returning its list of
 * paths or the evaluation error, so the app can show failures.
 */
export function try_draw(shape_slider, global) {
  let $ = $evaluator.run(
    "draw",
    listPrepend(new VInt(shape_slider), $List$Empty$const),
    global,
  );
  if ($ instanceof Ok) {
    let $1 = $[0];
    if ($1 instanceof VList) {
      let items = $1[0];
      let $2 = $list.length(items) > $limits.path_limit;
      if ($2) {
        return new Error(EvalError$PathLimit$const);
      } else {
        return $list.try_map(items, to_path);
      }
    } else {
      return new Error(new BadDrawing("return value of draw is not a list"));
    }
  } else {
    return $;
  }
}
