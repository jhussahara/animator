//// Trigonometry in degrees, shared by render.gleam (circles and arcs) and
//// builtins.gleam (the sin and cos built-ins).

@external(javascript, "./geometry_ffi.mjs", "sinDeg")
pub fn sin_deg(degrees: Float) -> Float

@external(javascript, "./geometry_ffi.mjs", "cosDeg")
pub fn cos_deg(degrees: Float) -> Float
