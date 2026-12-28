package app.kbs;

import java.io.*;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.*;

final class Codes {
  final List<String> samples = new ArrayList<>();

  Codes(String body) throws JSONException {
    JSONArray list = new JSONArray(body);
    for (int i = 0; i < list.length(); i++) {
      String s = list.getString(i);
      if (!s.matches("[A-Z0-9]{4}(-[A-Z0-9]{4}){4}") || samples.contains(s))
        throw new JSONException("sample");
      samples.add(s);
    }
    if (samples.size() != 4) throw new JSONException("catalog");
  }

  static String read(InputStream stream) throws IOException {
    if (stream == null) throw new IOException("file");
    try (InputStream in = stream) {
      byte[] buf = new byte[8193];
      int n = 0, len;
      while (n < buf.length && (len = in.read(buf, n, buf.length - n)) > 0) n += len;
      if (n > 8192) throw new IOException("size");
      return StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(buf, 0, n)).toString();
    }
  }

  static String format(String input, boolean edit) {
    if (input.contains("/")) throw new IllegalArgumentException("bars");
    if (!input.matches("[A-Za-z0-9-]*")) throw new IllegalArgumentException("chars");
    String raw = input.replace("-", "").toUpperCase(Locale.ROOT);
    if (raw.length() > 20) throw new IllegalArgumentException("long");
    StringBuilder s = new StringBuilder();
    for (int i = 0; i < raw.length(); i++) {
      if (i > 0 && i % 4 == 0) s.append('-');
      s.append(raw.charAt(i));
    }
    if (!edit && input.contains("-") && !s.toString().equalsIgnoreCase(input))
      throw new IllegalArgumentException("format");
    return s.toString();
  }

  String check(String k) {
    return k.length() != 24 ? "short" : samples.contains(k) ? "" : "unknown";
  }

  String filename(String k) {
    return "Demo0" + (samples.indexOf(k) + 1) + ".key";
  }

  String encode(String u, String k) throws JSONException {
    return new JSONObject()
            .put("type", "KBS-DEMO")
            .put("version", 2)
            .put("user", u)
            .put("key", k)
            .toString(2)
        + "\n";
  }

  JSONObject decode(String name, String text) throws JSONException {
    if (!name.toLowerCase(Locale.ROOT).endsWith(".key")) throw new JSONException("file");
    JSONTokener parser = new JSONTokener(text);
    Object value = parser.nextValue();
    if (!(value instanceof JSONObject) || parser.nextClean() != 0) throw new JSONException("file");
    JSONObject d = (JSONObject) value;
    if (!"KBS-DEMO".equals(d.opt("type"))) throw new JSONException("file");
    if (Integer.valueOf(1).equals(d.opt("version"))) throw new IllegalArgumentException("old");
    if (d.length() != 4
        || !Integer.valueOf(2).equals(d.opt("version"))
        || !(d.opt("user") instanceof String)
        || !(d.opt("key") instanceof String)) throw new JSONException("file");
    String u = d.getString("user"), k = d.getString("key");
    if (u.length() > 80 || u.matches("(?s).*[\\x00-\\x1f].*")) throw new JSONException("file");
    format(k, false);
    if (!check(k).isEmpty()) throw new IllegalArgumentException(check(k));
    return d;
  }
}
