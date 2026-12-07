//# sourceMappingURL=data.mjs.map
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

const library_key = "animator-library";

function encode(fields) {
  let _pipe = fields;
  let _pipe$1 = $list.map(
    _pipe,
    (f) => { return ($int.to_string($string.length(f)) + ":") + f; },
  );
  return $string.concat(_pipe$1);
}

export function save(current, drawings) {
  let fields = $list.flat_map(
    drawings,
    (d) => { return listPrepend(d[0], listPrepend(d[1], $List$Empty$const)); },
  );
  return storage_set(library_key, encode(listPrepend(current, fields)));
}

function pairs(fields) {
  if (fields instanceof $Empty) {
    return new Ok($List$Empty$const);
  } else {
    let $ = fields.tail;
    if ($ instanceof $Empty) {
      return new Error(undefined);
    } else {
      let name = fields.head;
      let source = $.head;
      let rest = $.tail;
      return $result.map(
        pairs(rest),
        (ps) => { return listPrepend([name, source], ps); },
      );
    }
  }
}

function decode(text) {
  if (text === "") {
    return new Ok($List$Empty$const);
  } else {
    return $result.try$(
      $string.split_once(text, ":"),
      (_use0) => {
        let len = _use0[0];
        let rest = _use0[1];
        return $result.try$(
          $int.parse(len),
          (n) => {
            let field = $string.slice(rest, 0, n);
            let remaining = $string.slice(rest, n, $string.length(rest));
            return $result.try$(
              decode(remaining),
              (others) => { return new Ok(listPrepend(field, others)); },
            );
          },
        );
      },
    );
  }
}

export function load() {
  return $result.try$(
    storage_get(library_key),
    (text) => {
      return $result.try$(
        decode(text),
        (fields) => {
          if (fields instanceof $Empty) {
            return new Error(undefined);
          } else {
            let current = fields.head;
            let rest = fields.tail;
            return $result.try$(
              pairs(rest),
              (drawings) => { return new Ok([current, drawings]); },
            );
          }
        },
      );
    },
  );
}
