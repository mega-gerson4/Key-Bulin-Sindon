package app.kbs;

import java.io.*;
import java.nio.file.*;
import java.util.Locale;
import org.json.*;

class CodeTest {
  static void verify(boolean pass) {
    if (!pass) throw new AssertionError();
  }

  interface Test {
    void run() throws Exception;
  }

  static void reject(Test task) throws Exception {
    try {
      task.run();
      throw new AssertionError("accepted invalid input");
    } catch (IOException | JSONException | IllegalArgumentException ok) {
    }
  }

  static String read(String path) throws IOException {
    return Codes.read(new FileInputStream(path));
  }

  public static void main(String[] args) throws Exception {
    Codes c = new Codes(read("Resources/keys.json"));
    for (String k : c.samples) {
      String file = c.filename(k);
      verify(c.decode(file, read("out/" + file)).getString("key").equals(k));
      String raw = k.toLowerCase(Locale.ROOT).replace("-", "");
      verify(Codes.format(raw, false).equals(k));
      String input = "";
      for (char ch : raw.toCharArray()) input = Codes.format(input + ch, true);
      verify(input.equals(k) && c.check(input).isEmpty());
      String u = "Lúcia <a> & \"João\"";
      String body = c.encode(u, k);
      verify(c.decode(file, body).getString("user").equals(u));
      reject(() -> c.decode(file, body + "trailing"));
      reject(() -> c.decode(file, c.encode("a\nb", k)));
      reject(() -> c.decode(file, c.encode("x".repeat(81), k)));
      reject(() -> c.decode(file, body.replace("KBS-DEMO", "other")));
      reject(() -> c.decode(file, body.replace(k, "AAAA-BBBB-CCCC-DDDD-EEEE")));
      reject(() -> c.decode(file, body.replace(k, k.replace('-', '/'))));
      reject(() -> c.decode(file, new JSONObject(body).put("version", 1).toString()));
      reject(() -> c.decode(file, new JSONObject(body).put("extra", 1).toString()));
      reject(() -> c.decode(file + ".txt", body));
    }
    verify(c.check("AB").equals("short") && c.check("ZZZZ-AAAA-BBBB-CCCC-DDDD").equals("unknown"));
    for (String bad : new String[] {"AA$", "Á234", "AAAA/BC", "A-BC", "----", "A".repeat(21)})
      reject(() -> Codes.format(bad, false));
    reject(() -> Codes.read(new ByteArrayInputStream(new byte[8193])));
    reject(() -> Codes.read(new ByteArrayInputStream(new byte[] {-1})));
    JSONObject desktop = c.decode("transfer.key", read("out/transfer.key"));
    verify(desktop.getString("user").equals("Lúcia <a> & \"João\""));
    Files.writeString(
        Path.of("out/java.key"), c.encode(desktop.getString("user"), desktop.getString("key")));
    System.out.println("Codes + transfer OK");
  }
}
