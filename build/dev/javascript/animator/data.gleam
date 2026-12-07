//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

import gleam/int
import gleam/list
import gleam/result
import gleam/string

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

// - the saved library --

const library_key = "animator-library"

pub fn save(current: String, drawings: List(#(String, String))) -> Nil {
  let fields = list.flat_map(drawings, fn(d) { [d.0, d.1] })
  storage_set(library_key, encode([current, ..fields]))
}

pub fn load() -> Result(#(String, List(#(String, String))), Nil) {
  use text <- result.try(storage_get(library_key))
  use fields <- result.try(decode(text))
  case fields {
    [current, ..rest] -> {
      use drawings <- result.try(pairs(rest))
      Ok(#(current, drawings))
    }
    [] -> Error(Nil)
  }
}

fn encode(fields: List(String)) -> String {
  fields
  |> list.map(fn(f) { int.to_string(string.length(f)) <> ":" <> f })
  |> string.concat
}

fn decode(text: String) -> Result(List(String), Nil) {
  case text {
    "" -> Ok([])
    _ -> {
      use #(len, rest) <- result.try(string.split_once(text, ":"))
      use n <- result.try(int.parse(len))
      let field = string.slice(rest, 0, n)
      let remaining = string.slice(rest, n, string.length(rest))
      use others <- result.try(decode(remaining))
      Ok([field, ..others])
    }
  }
}

fn pairs(fields: List(String)) -> Result(List(#(String, String)), Nil) {
  case fields {
    [] -> Ok([])
    [name, source, ..rest] ->
      result.map(pairs(rest), fn(ps) { [#(name, source), ..ps] })
    _ -> Error(Nil)
  }
}
