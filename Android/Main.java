package app.kbs;

import android.app.*;
import android.content.*;
import android.content.ClipboardManager;
import android.content.res.ColorStateList;
import android.content.res.Configuration;
import android.database.Cursor;
import android.graphics.*;
import android.graphics.drawable.*;
import android.net.*;
import android.os.*;
import android.provider.OpenableColumns;
import android.text.*;
import android.view.*;
import android.view.inputmethod.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.text.DateFormat;
import java.util.*;
import org.json.*;

public class Main extends Activity {
  private static final int MATCH = -1, WRAP = -2, OPEN = 41, SAVE = 42;
  private final Handler ui = new Handler(Looper.getMainLooper());
  private SharedPreferences store;
  private Codes codes;
  private final ArrayList<JSONObject> history = new ArrayList<>();
  private String user = "",
      key = "",
      source = "",
      error = "",
      invalid = "",
      query = "",
      pending = "",
      owner = "",
      result = "";
  private boolean activate, english, dark, online, outage, busy, ready, anim, high;
  private int bg, panel, ink, muted, accent, tint, buttonText, edge, page, stage;
  private float scale;
  private LinearLayout body, root, list, ticket;
  private EditText nameField, keyField;
  private TextView warning, fileLabel, service;
  private ScrollView scroll;
  private Toast notice;
  private ConnectivityManager cm;
  private final ConnectivityManager.NetworkCallback network =
      new ConnectivityManager.NetworkCallback() {
        public void onAvailable(Network n) {
          ui.post(() -> refreshNetwork());
        }

        public void onLost(Network n) {
          ui.post(() -> refreshNetwork());
        }
      };

  private void refreshNetwork() {
    if (ready && online && page == 0 && !busy && service != null) {
      service.setText(networkLabel());
      if (error.equals("network") && connected()) warn("");
    }
  }

  private boolean connected() {
    return cm != null && cm.getActiveNetwork() != null;
  }

  private String t(String pt, String en) {
    return english ? en : pt;
  }

  private String app() {
    return activate ? "Activate" : "Inspector";
  }

  private String msg(String id) {
    switch (id) {
      case "name":
        return t("Digite um nome de usuário.", "Enter a username.");
      case "short":
        return t(
            "Complete os cinco grupos de quatro caracteres.",
            "Complete all five groups of four characters.");
      case "chars":
        return t("Use letras de A a Z, números e traços.", "Use A–Z, digits and hyphens.");
      case "bars":
        return t(
            "Substitua as barras da versão 1.0 por traços.",
            "Replace version 1.0 slashes with hyphens.");
      case "format":
        return t(
            "Use o formato XXXX-XXXX-XXXX-XXXX-XXXX.", "Use the format XXXX-XXXX-XXXX-XXXX-XXXX.");
      case "long":
        return t("Use apenas 20 letras e números.", "Use only 20 letters and digits.");
      case "unknown":
        return t(
            "O código não pertence aos quatro exemplos KBS.",
            "Code does not match the four KBS samples.");
      case "old":
        return t(
            "Arquivo 1.0. Exporte outro pelo Inspector 2.0.",
            "Version 1.0 file. Export a new one in Inspector 2.0.");
      case "size":
        return t("O limite é de 8 KiB por arquivo.", "Maximum file size is 8 KiB.");
      case "network":
        return t("Sem rede. Reconecte ou use Offline.", "No network. Reconnect or use Offline.");
      case "service":
        return t(
            "Serviço indisponível. Restaure o serviço ou use Offline.",
            "Service unavailable. Restore service or use Offline.");
      case "ok":
        return activate
            ? t("Ativação aprovada", "Activation approved")
            : t("Código gerado", "Code generated");
      case "":
        return "";
      default:
        return t(
            "Arquivo incompatível. Selecione um .key do KBS 2.0.",
            "Incompatible file. Select a KBS 2.0 .key file.");
    }
  }

  private void toast(String s) {
    if (notice != null) notice.cancel();
    notice = Toast.makeText(this, s, Toast.LENGTH_SHORT);
    notice.show();
  }

  private void warn(String id) {
    error = id;
    if (warning != null) {
      warning.setText(msg(id));
      warning.setVisibility(id.isEmpty() ? View.GONE : View.VISIBLE);
    }
  }

  @Override
  public void onCreate(Bundle state) {
    super.onCreate(state);
    store = getSharedPreferences("kbs2", MODE_PRIVATE);
    activate = getPackageName().endsWith(".activate");
    try {
      codes = new Codes(Codes.read(getAssets().open("keys.json")));
    } catch (Exception e) {
      toast("KBS · Falha ao abrir exemplos / Cannot load samples");
      finish();
      return;
    }
    try {
      JSONArray entries = new JSONArray(store.getString("history", "[]"));
      for (int i = 0; i < entries.length(); i++) history.add(entries.getJSONObject(i));
    } catch (JSONException ex) {
      history.clear();
    }
    if (activate) {
      user = owner = store.getString("owner", "");
      key = result = store.getString("result", "");
      cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
      if (cm != null) cm.registerDefaultNetworkCallback(network);
    }
    if (state != null) {
      user = state.getString("user", "");
      key = state.getString("key", "");
      source = state.getString("source", "");
      pending = state.getString("pending", "");
      online = state.getBoolean("online");
      outage = state.getBoolean("outage");
      page = state.getInt("page");
      query = state.getString("query", "");
      error = state.getString("error", "");
      invalid = state.getString("invalid", "");
      if (!activate) {
        result = state.getString("result", "");
        owner = state.getString("owner", "");
      }
    }
    palette();
    if (state != null || !anim) {
      ready = true;
      draw();
      return;
    }
    LinearLayout splash = box(false);
    splash.setBackgroundColor(bg);
    splash.setGravity(Gravity.CENTER);
    logo(splash, 92);
    title(splash, "KBS " + app(), 23).setGravity(Gravity.CENTER);
    setContentView(splash);
    ui.postDelayed(
        () -> {
          ready = true;
          draw();
        },
        420);
  }

  @Override
  protected void onSaveInstanceState(Bundle b) {
    super.onSaveInstanceState(b);
    b.putString("user", user);
    b.putString("key", key);
    b.putString("owner", owner);
    b.putString("result", result);
    b.putString("source", source);
    b.putString("pending", pending);
    b.putBoolean("online", online);
    b.putBoolean("outage", outage);
    b.putInt("page", page);
    b.putString("query", query);
    b.putString("error", error);
    b.putString("invalid", invalid);
  }

  @Override
  protected void onDestroy() {
    ready = false;
    if (cm != null) cm.unregisterNetworkCallback(network);
    ui.removeCallbacksAndMessages(null);
    super.onDestroy();
  }

  @Override
  public void onConfigurationChanged(Configuration c) {
    super.onConfigurationChanged(c);
    if (ready) draw();
  }

  @Override
  public void onBackPressed() {
    if (busy) return;
    if (page == 0) super.onBackPressed();
    else go(page == 3 ? 2 : 0);
  }

  private int dp(int n) {
    return Math.round(n * getResources().getDisplayMetrics().density);
  }

  private int color(String a, String b) {
    return Color.parseColor(dark ? b : a);
  }

  private void palette() {
    int theme = store.getInt("theme", 0);
    dark =
        theme == 2
            || (theme == 0
                && (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                    == Configuration.UI_MODE_NIGHT_YES);
    english = store.getBoolean("english", false);
    high = store.getBoolean("high", false);
    scale = store.getBoolean("large", false) ? 1.17f : 1;
    anim =
        store.getBoolean("motion", true) && android.animation.ValueAnimator.areAnimatorsEnabled();
    bg = high ? color("#ffffff", "#000000") : color("#F6F8FB", "#10151F");
    panel = color("#FFFFFF", "#202837");
    ink = color("#111729", "#FAFBFF");
    muted = high ? ink : color("#465469", "#C3CDDE");
    accent = activate ? color("#00695F", "#66ECD3") : color("#5732C5", "#C6B4FF");
    buttonText = color("#FFFFFF", "#131627");
    tint = activate ? color("#DDF6EF", "#173B3C") : color("#ECE7FF", "#312953");
    edge = high ? ink : color("#C1CCDB", "#576379");
    getWindow().setStatusBarColor(bg);
    getWindow().setNavigationBarColor(panel);
    getWindow()
        .getDecorView()
        .setSystemUiVisibility(
            dark
                ? 0
                : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
  }

  private GradientDrawable shape(int fill, int radius, boolean line) {
    GradientDrawable d = new GradientDrawable();
    d.setColor(fill);
    d.setCornerRadius(dp(radius));
    if (line || high) d.setStroke(dp(high ? 2 : 1), edge);
    return d;
  }

  private LinearLayout box(boolean horizontal) {
    LinearLayout l = new LinearLayout(this);
    l.setOrientation(horizontal ? LinearLayout.HORIZONTAL : LinearLayout.VERTICAL);
    if (horizontal) l.setGravity(Gravity.CENTER_VERTICAL);
    return l;
  }

  private <T extends View> T add(LinearLayout parent, T v, int top) {
    boolean row = parent.getOrientation() == LinearLayout.HORIZONTAL;
    LinearLayout.LayoutParams lp =
        new LinearLayout.LayoutParams(row ? 0 : MATCH, WRAP, row ? 1 : 0);
    lp.topMargin = dp(top);
    if (row && parent.getChildCount() > 0) lp.setMarginStart(dp(6));
    parent.addView(v, lp);
    return v;
  }

  private void logo(LinearLayout parent, int size) {
    ImageView image = new ImageView(this);
    image.setImageDrawable(getApplicationInfo().loadIcon(getPackageManager()));
    LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(size), dp(size));
    lp.gravity = Gravity.CENTER;
    parent.addView(image, lp);
  }

  private TextView text(LinearLayout parent, String s, int size, int c, int top) {
    TextView v = new TextView(this);
    v.setText(s);
    v.setTextSize(size * scale);
    v.setTextColor(c);
    v.setLineSpacing(0, 1.09f);
    return add(parent, v, top);
  }

  private TextView title(LinearLayout parent, String s, int size) {
    TextView v = text(parent, s, size, ink, 10);
    v.setTypeface(Typeface.create("sans-serif-medium", 0));
    return v;
  }

  private void tap(View v) {
    if (store.getBoolean("haptic", true))
      v.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
  }

  private Button button(LinearLayout parent, String s, int style, Runnable task) {
    Button b = new Button(this);
    b.setAllCaps(false);
    b.setText(s);
    b.setTextColor(style == 2 ? buttonText : accent);
    b.setTextSize((style == 3 ? 13 : 15) * scale);
    b.setPadding(dp(5), dp(9), dp(5), dp(9));
    b.setMinHeight(dp(48));
    b.setMinimumHeight(dp(48));
    b.setMinWidth(0);
    b.setMinimumWidth(0);
    b.setStateListAnimator(null);
    b.setBackground(
        new RippleDrawable(
            ColorStateList.valueOf((accent & 0xffffff) | 0x32000000),
            shape(style == 2 ? accent : style == 1 ? tint : style == 4 ? panel : 0, 14, style == 4),
            null));
    b.setOnClickListener(
        v -> {
          if (!busy) {
            tap(v);
            task.run();
          }
        });
    b.setEnabled(!busy);
    return add(parent, b, parent.getOrientation() == LinearLayout.HORIZONTAL ? 0 : 6);
  }

  private EditText field(String label, String hint, String value, int type) {
    TextView caption = title(body, label, 15);
    EditText e = new EditText(this);
    e.setId(View.generateViewId());
    caption.setLabelFor(e.getId());
    e.setSingleLine(true);
    e.setInputType(type);
    e.setTextColor(ink);
    e.setHintTextColor(muted);
    e.setTextSize(16 * scale);
    e.setBackground(shape(panel, 14, true));
    e.setPadding(dp(14), dp(13), dp(14), dp(13));
    e.setMinimumHeight(dp(52));
    e.setHint(hint);
    e.setText(value);
    e.setSelection(value.length());
    e.setEnabled(!busy);
    e.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
    e.setImeOptions(EditorInfo.IME_ACTION_DONE);
    e.setOnFocusChangeListener(
        (v, focused) -> {
          GradientDrawable d = shape(panel, 14, true);
          if (focused) d.setStroke(dp(2), accent);
          e.setBackground(d);
        });
    return add(body, e, 6);
  }

  private abstract static class Watch implements TextWatcher {
    int count, start, replaced;

    public void beforeTextChanged(CharSequence s, int at, int n, int after) {
      start = at;
      replaced = n;
      count = after;
    }

    public void onTextChanged(CharSequence s, int start, int before, int count) {}
  }

  private void hideKeyboard() {
    View view = getCurrentFocus();
    if (view != null)
      ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE))
          .hideSoftInputFromWindow(view.getWindowToken(), 0);
  }

  private void go(int p) {
    if (busy) return;
    hideKeyboard();
    page = p;
    query = "";
    draw();
  }

  private void draw() {
    palette();
    warning = null;
    service = null;
    root = box(false);
    root.setGravity(Gravity.CENTER_HORIZONTAL);
    root.setBackground(
        new GradientDrawable(
            GradientDrawable.Orientation.TR_BL, new int[] {high ? bg : tint, bg, bg}));
    if (Build.VERSION.SDK_INT >= 35)
      root.setOnApplyWindowInsetsListener(
          (v, insets) -> {
            Insets pad =
                insets.getInsets(
                    WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout()
                        | WindowInsets.Type.ime());
            v.setPadding(pad.left, pad.top, pad.right, pad.bottom);
            return WindowInsets.CONSUMED;
          });
    scroll = new ScrollView(this);
    root.addView(
        scroll,
        new LinearLayout.LayoutParams(
            Math.min(dp(628), getResources().getDisplayMetrics().widthPixels), 0, 1));
    body = box(false);
    body.setPadding(dp(20), dp(16), dp(20), dp(24));
    scroll.addView(body, new ScrollView.LayoutParams(MATCH, WRAP));
    LinearLayout brand = add(body, box(true), 0);
    logo(brand, 36);
    TextView brandText = text(brand, "KBS " + app(), 17, ink, 0);
    brandText.setTypeface(Typeface.DEFAULT_BOLD);
    if (page == 0) home();
    else if (page == 1) log();
    else if (page == 2) settings();
    else about();
    LinearLayout nav = box(true);
    nav.setBackgroundColor(panel);
    nav.setPadding(dp(6), dp(6), dp(6), dp(6));
    nav.setElevation(dp(6));
    String[] items = {t("Início", "Home"), t("Histórico", "History"), t("Ajustes", "Settings")};
    for (int i = 0; i < 3; i++) {
      final int index = i;
      boolean selected = i == Math.min(page, 2);
      Button b = button(nav, items[i], selected ? 1 : 3, () -> go(index));
      b.setSelected(selected);
    }
    add(root, nav, 0);
    setContentView(root);
    root.requestApplyInsets();
    if (anim && !busy) {
      body.setAlpha(.72f);
      body.setTranslationY(dp(5));
      body.animate().alpha(1).translationY(0).setDuration(170).start();
    }
  }

  private void home() {
    title(
        body,
        activate ? t("Ativar licença", "Activate license") : t("Gerar código", "Generate code"),
        27);
    text(
        body,
        activate
            ? t("Use um código de demonstração do Inspector.", "Use a demo code from Inspector.")
            : t(
                "Associe um nome a um dos quatro exemplos.",
                "Pair a name with one of four samples."),
        15,
        muted,
        3);
    if (activate) {
      LinearLayout modes = add(body, box(true), 16);
      button(modes, "Offline", online ? 4 : 1, () -> mode(false)).setSelected(!online);
      button(modes, "Online", online ? 1 : 4, () -> mode(true)).setSelected(online);
      if (online) connection();
    }
    nameField =
        field(
            t("Nome de usuário", "Username"),
            t("Nome ou apelido", "Name or nickname"),
            user,
            InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
    nameField.setFilters(new InputFilter[] {new InputFilter.LengthFilter(80)});
    nameField.addTextChangedListener(
        new Watch() {
          public void afterTextChanged(Editable s) {
            user = s.toString().replaceAll("[\\x00-\\x1F]", "");
            warn(invalid);
            if (!activate && !result.isEmpty()) {
              key = result = owner = source = "";
              fileLabel.setVisibility(View.GONE);
              preview();
            }
          }
        });
    nameField.setImeOptions(activate ? EditorInfo.IME_ACTION_NEXT : EditorInfo.IME_ACTION_DONE);
    nameField.setOnEditorActionListener(
        (v, id, event) -> {
          if (activate) keyField.requestFocus();
          else run();
          return true;
        });
    if (activate) keyInput();
    LinearLayout tools = add(body, box(true), 3);
    if (activate) button(tools, t("Colar", "Paste"), 0, this::paste);
    button(tools, t("Importar .key", "Import .key"), 0, () -> choose(false));
    fileLabel = text(body, source, 13, muted, 0);
    if (source.isEmpty()) fileLabel.setVisibility(View.GONE);
    warning = text(body, "", 15, color("#AB1736", "#FFA6B3"), 3);
    warning.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
    warn(error);
    if (busy) {
      ProgressBar bar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
      bar.setIndeterminate(!online || stage == 0);
      bar.setProgressTintList(ColorStateList.valueOf(accent));
      bar.setProgress(stage * 33);
      add(body, bar, 6);
    }
    button(
        body,
        busy
            ? t("Processando…", "Processing…")
            : activate ? t("Ativar", "Activate") : t("Gerar", "Generate"),
        2,
        this::run);
    ticket = add(body, box(false), 16);
    preview();
    button(
        body,
        t("Limpar campos", "Clear fields"),
        0,
        () -> {
          user = key = source = error = invalid = "";
          if (!activate) result = owner = "";
          stage = 0;
          go(0);
        });
  }

  private void keyInput() {
    keyField =
        field(
            t("Chave demonstrativa", "Demo key"),
            "XXXX-XXXX-XXXX-XXXX-XXXX",
            key,
            InputType.TYPE_CLASS_TEXT
                | InputType.TYPE_TEXT_FLAG_CAP_CHARACTERS
                | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
    keyField.setTypeface(Typeface.MONOSPACE);
    keyField.setTextSize(15 * scale);
    keyField.setOnEditorActionListener(
        (v, id, event) -> {
          run();
          return true;
        });
    keyField.addTextChangedListener(
        new Watch() {
          boolean updating;

          public void afterTextChanged(Editable s) {
            if (updating) return;
            updating = true;
            String input = s.toString();
            int pos = Math.max(0, Selection.getSelectionEnd(s));
            if (count == 0
                && replaced == 1
                && start > 0
                && key.length() > start
                && key.charAt(start) == '-') {
              input = input.substring(0, start - 1) + input.substring(start);
              pos = start - 1;
            }
            boolean trailing =
                count == 1
                    && input.endsWith("-")
                    && input.length() <= 20
                    && input.length() % 5 == 0;
            changeKey(
                input,
                count == 0
                    || count == 1
                        && (start < input.length() && input.charAt(start) != '-' || trailing));
            int n = input.substring(0, Math.min(pos, input.length())).replace("-", "").length();
            if (!s.toString().equals(key)) {
              s.replace(0, s.length(), key);
              Selection.setSelection(s, Math.min(key.length(), n + Math.max(0, n - 1) / 4));
            }
            updating = false;
          }
        });
  }

  private void changeKey(String input, boolean edit) {
    source = invalid = "";
    fileLabel.setVisibility(View.GONE);
    try {
      key = Codes.format(input, edit);
    } catch (IllegalArgumentException e) {
      key = "";
      invalid = e.getMessage();
    }
    warn(invalid);
  }

  private void mode(boolean remote) {
    online = remote;
    stage = 0;
    error = invalid;
    go(0);
  }

  private String networkLabel() {
    return t("Serviço simulado", "Simulated service")
        + " · "
        + (!connected()
            ? t("Sem rede", "No network")
            : outage ? t("Indisponível", "Unavailable") : t("Disponível", "Available"));
  }

  private void connection() {
    service = text(body, networkLabel(), 14, ink, 12);
    service.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
    LinearLayout steps = add(body, box(true), 9);
    String[] phases = {t("Conexão", "Connect"), t("Consulta", "Query"), t("Resposta", "Response")};
    for (int i = 0; i < 3; i++) {
      TextView v = text(steps, phases[i], 13, i < stage ? buttonText : muted, 0);
      v.setGravity(Gravity.CENTER);
      v.setPadding(0, dp(6), 0, dp(6));
      v.setBackground(shape(i < stage ? accent : panel, 9, true));
    }
    button(
        body,
        outage
            ? t("Restaurar serviço", "Restore service")
            : t("Simular indisponibilidade", "Simulate outage"),
        3,
        () -> {
          outage = !outage;
          mode(true);
        });
  }

  private void preview() {
    ticket.removeAllViews();
    LinearLayout card = add(ticket, box(false), 0);
    GradientDrawable face =
        new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[] {panel, tint});
    face.setCornerRadius(dp(22));
    face.setStroke(dp(1), edge);
    card.setBackground(face);
    card.setElevation(dp(2));
    card.setPadding(dp(12), dp(16), dp(12), dp(16));
    LinearLayout top = add(card, box(true), 0);
    logo(top, 48);
    boolean has = !result.isEmpty();
    String status =
        activate
            ? (has
                ? t("Licença ativa", "Active license")
                : t("Licença inativa", "Inactive license"))
            : (has
                ? t("Código pronto", "Code ready")
                : t("Aguardando geração", "Awaiting generation"));
    TextView tag = text(top, status, 16, has ? accent : ink, 0);
    tag.setTypeface(Typeface.DEFAULT_BOLD);
    tag.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
    if (!has) return;
    TextView output = text(card, result, 17, ink, 10);
    output.setTypeface(Typeface.MONOSPACE);
    output.setTextIsSelectable(true);
    output.setGravity(Gravity.CENTER);
    output.setAutoSizeTextTypeUniformWithConfiguration(
        12, Math.round(17 * scale), 1, android.util.TypedValue.COMPLEX_UNIT_SP);
    output.setMaxLines(2);
    text(card, owner.isEmpty() ? t("Exemplo público", "Public sample") : owner, 15, muted, 10)
        .setGravity(Gravity.CENTER);
    LinearLayout tools = add(ticket, box(true), 12);
    button(tools, t("Copiar", "Copy"), 4, this::copy);
    button(tools, t("Exportar .key", "Export .key"), 4, () -> choose(true));
    if (activate)
      button(
          ticket,
          t("Redefinir ativação", "Reset activation"),
          0,
          () ->
              confirm(
                  t("Redefinir a licença ativa?", "Reset active license?"),
                  () -> {
                    store.edit().remove("owner").remove("result").apply();
                    result = owner = user = key = source = error = invalid = "";
                    stage = 0;
                    draw();
                  }));
  }

  private void run() {
    if (busy) return;
    hideKeyboard();
    user = user.trim();
    stage = 0;
    error =
        user.isEmpty() ? "name" : !invalid.isEmpty() ? invalid : activate ? codes.check(key) : "";
    if (!error.isEmpty()) {
      record(error);
      warn(error);
      toast(msg(error));
      return;
    }
    busy = true;
    stage = online ? 1 : 0;
    draw();
    ui.postDelayed(this::step, online ? 470 : 290);
  }

  private void step() {
    if (!ready) return;
    if (online) {
      if (!connected()) error = "network";
      else if (outage && stage == 2) error = "service";
      else if (stage < 3) {
        stage++;
        draw();
        ui.postDelayed(this::step, 470);
        return;
      }
    }
    busy = false;
    if (error.isEmpty()) {
      if (activate) store.edit().putString("owner", user).putString("result", key).apply();
      else {
        int index = store.getInt("index", 0);
        key = codes.samples.get(index);
        store.edit().putInt("index", (index + 1) % 4).apply();
        source = "";
      }
      owner = user;
      result = key;
    }
    record(error.isEmpty() ? "ok" : error);
    draw();
    if (error.isEmpty())
      scroll.post(
          () -> {
            if (page == 0) scroll.fullScroll(View.FOCUS_DOWN);
          });
    toast(msg(error.isEmpty() ? "ok" : error));
  }

  private void record(String status) {
    try {
      history.add(
          0,
          new JSONObject()
              .put("user", user)
              .put("key", codes.samples.contains(key) ? key : "")
              .put("status", status)
              .put("time", System.currentTimeMillis())
              .put("mode", activate ? (online ? "Online" : "Offline") : ""));
      if (history.size() > 100) history.remove(100);
      saveHistory();
    } catch (JSONException e) {
      toast(t("Falha ao registrar.", "Could not save entry."));
    }
  }

  private void saveHistory() {
    store.edit().putString("history", new JSONArray(history).toString()).apply();
  }

  private void log() {
    title(body, t("Histórico", "History"), 27);
    EditText filter =
        field(
            t("Pesquisar", "Search"),
            t("Nome ou código", "Name or code"),
            query,
            InputType.TYPE_CLASS_TEXT);
    filter.addTextChangedListener(
        new Watch() {
          public void afterTextChanged(Editable s) {
            query = s.toString();
            drawList();
          }
        });
    button(
        body,
        t("Limpar histórico", "Clear history"),
        0,
        () ->
            confirm(
                t("Apagar todo o histórico?", "Delete all history?"),
                () -> {
                  history.clear();
                  saveHistory();
                  drawList();
                }));
    list = add(body, box(false), 4);
    drawList();
  }

  private void drawList() {
    list.removeAllViews();
    DateFormat date =
        DateFormat.getDateTimeInstance(
            DateFormat.SHORT, DateFormat.SHORT, english ? Locale.US : new Locale("pt", "BR"));
    for (JSONObject item : history) {
      String u = item.optString("user"),
          k = item.optString("key"),
          s = msg(item.optString("status"));
      if (!(u + " " + k + " " + s)
          .toLowerCase(Locale.ROOT)
          .contains(query.trim().toLowerCase(Locale.ROOT))) continue;
      View line = add(list, new View(this), 8);
      line.setBackgroundColor(edge);
      line.getLayoutParams().height = dp(1);
      title(list, u.isEmpty() ? "—" : u, 16);
      text(
          list,
          date.format(new Date(item.optLong("time"))) + " · " + s + " " + item.optString("mode"),
          13,
          muted,
          3);
      if (!k.isEmpty()) text(list, k, 15, ink, 5).setTypeface(Typeface.MONOSPACE);
      LinearLayout controls = add(list, box(true), 2);
      if (!k.isEmpty()) button(controls, t("Usar", "Use"), 3, () -> use(item, ""));
      button(
          controls,
          t("Excluir", "Delete"),
          3,
          () -> {
            history.remove(item);
            saveHistory();
            drawList();
          });
    }
    if (list.getChildCount() == 0)
      text(list, t("Nenhum registro encontrado.", "No entries found."), 16, muted, 12);
  }

  private void confirm(String s, Runnable task) {
    new AlertDialog.Builder(
            this,
            dark
                ? android.R.style.Theme_Material_Dialog_Alert
                : android.R.style.Theme_Material_Light_Dialog_Alert)
        .setTitle(s)
        .setNegativeButton(t("Cancelar", "Cancel"), null)
        .setPositiveButton(t("Confirmar", "Confirm"), (d, id) -> task.run())
        .show();
  }

  private void option(String id, String label, boolean on) {
    Switch sw = new Switch(this);
    sw.setText(label);
    sw.setTextSize(16 * scale);
    sw.setTextColor(ink);
    sw.setChecked(store.getBoolean(id, on));
    sw.setMinHeight(dp(52));
    sw.setSwitchPadding(dp(12));
    sw.setThumbTintList(ColorStateList.valueOf(sw.isChecked() ? accent : muted));
    sw.setTrackTintList(ColorStateList.valueOf(edge));
    sw.setOnCheckedChangeListener(
        (v, checked) -> {
          store.edit().putBoolean(id, checked).apply();
          tap(v);
          int y = scroll.getScrollY();
          draw();
          scroll.post(() -> scroll.scrollTo(0, y));
        });
    add(body, sw, 3);
  }

  private void settings() {
    title(body, t("Ajustes", "Settings"), 27);
    title(body, t("Idioma", "Language"), 16);
    LinearLayout langs = add(body, box(true), 7);
    button(
            langs,
            "Português",
            english ? 4 : 1,
            () -> {
              store.edit().putBoolean("english", false).apply();
              draw();
            })
        .setSelected(!english);
    button(
            langs,
            "English",
            english ? 1 : 4,
            () -> {
              store.edit().putBoolean("english", true).apply();
              draw();
            })
        .setSelected(english);
    title(body, t("Tema", "Theme"), 16);
    LinearLayout themes = add(body, box(true), 7);
    String[] names = {t("Sistema", "System"), t("Claro", "Light"), t("Escuro", "Dark")};
    for (int i = 0; i < 3; i++) {
      final int idx = i;
      boolean selected = store.getInt("theme", 0) == i;
      button(
              themes,
              names[i],
              selected ? 1 : 4,
              () -> {
                store.edit().putInt("theme", idx).apply();
                draw();
              })
          .setSelected(selected);
    }
    option("haptic", t("Resposta tátil", "Haptic feedback"), true);
    option("motion", t("Animações", "Animations"), true);
    option("large", t("Texto ampliado", "Large text"), false);
    option("high", t("Alto contraste", "High contrast"), false);
    button(body, t("Sobre o KBS", "About KBS"), 4, () -> go(3));
    button(
        body,
        t("Restaurar preferências", "Restore defaults"),
        0,
        () ->
            confirm(
                t("Restaurar preferências?", "Restore defaults?"),
                () -> {
                  SharedPreferences.Editor ed = store.edit();
                  for (String k :
                      new String[] {"haptic", "motion", "large", "high", "english", "theme"})
                    ed.remove(k);
                  ed.apply();
                  online = outage = false;
                  stage = 0;
                  error = invalid;
                  draw();
                }));
  }

  private void about() {
    title(body, "Key Bulin Sindon " + app(), 25);
    text(body, "2.0.0  ·  Android 8.0+", 16, accent, 6);
    text(
        body,
        t(
            "Simulação gratuita para fins educacionais. O Inspector alterna entre quatro exemplos"
                + " públicos. O nome identifica a demonstração e não é uma senha. O Activate aceita"
                + " somente exemplos KBS.",
            "Free educational simulation. Inspector cycles through four public examples. The name"
                + " labels the demo and is not a password. Activate accepts KBS examples only."),
        16,
        ink,
        20);
    text(
        body,
        t(
            "Offline usa o catálogo local. Online verifica se existe uma rede e simula uma consulta"
                + " sem enviar dados. Você pode simular uma falha e depois restaurar o serviço.",
            "Offline uses the local catalog. Online checks network state and simulates a request"
                + " without sending data. You can simulate an outage and restore the service."),
        16,
        ink,
        18);
    text(
        body,
        t(
            "Os últimos 100 registros ficam neste dispositivo. O .key exportado inclui o nome"
                + " escolhido. Use um apelido.",
            "The last 100 entries stay on this device. Exported .key files include the chosen name."
                + " Use a nickname."),
        16,
        muted,
        18);
    button(body, t("Voltar", "Back"), 0, () -> go(2));
  }

  private ClipboardManager clipboard() {
    return (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
  }

  private void copy() {
    try {
      clipboard().setPrimaryClip(ClipData.newPlainText("KBS", result));
      toast(t("Código copiado.", "Code copied."));
    } catch (RuntimeException ex) {
      toast(t("Falha ao copiar.", "Cannot copy."));
    }
  }

  private void paste() {
    try {
      ClipData data = clipboard().getPrimaryClip();
      CharSequence value =
          data == null || data.getItemCount() == 0 ? null : data.getItemAt(0).getText();
      if (TextUtils.isEmpty(value)) {
        toast(t("Copie um código de texto primeiro.", "Copy a text code first."));
        return;
      }
      changeKey(value.toString(), false);
      go(0);
    } catch (RuntimeException ex) {
      toast(t("Falha ao colar.", "Cannot paste."));
    }
  }

  private void use(JSONObject data, String filename) {
    source = filename;
    key = data.optString("key");
    String u = data.optString("user");
    if (!activate || !u.isEmpty()) user = u;
    if (!activate) {
      owner = u;
      result = key;
    }
    invalid = error = "";
    stage = 0;
    go(0);
  }

  private void choose(boolean saving) {
    hideKeyboard();
    Intent i =
        new Intent(saving ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE);
    i.setType(saving ? "application/octet-stream" : "*/*");
    try {
      if (saving) {
        pending = codes.encode(owner, result);
        i.putExtra(Intent.EXTRA_TITLE, codes.filename(result));
      }
      startActivityForResult(i, saving ? SAVE : OPEN);
    } catch (Exception ex) {
      pending = "";
      toast(t("Seletor de arquivos indisponível.", "File picker unavailable."));
    }
  }

  private String filename(Uri uri) throws IOException {
    try (Cursor c =
        getContentResolver()
            .query(uri, new String[] {OpenableColumns.DISPLAY_NAME}, null, null, null)) {
      if (c != null && c.moveToFirst() && !c.isNull(0)) return c.getString(0);
      throw new IOException("file");
    }
  }

  @Override
  protected void onActivityResult(int request, int code, Intent data) {
    super.onActivityResult(request, code, data);
    String payload = pending;
    pending = "";
    if (code != RESULT_OK
        || data == null
        || data.getData() == null
        || (request != OPEN && request != SAVE)) return;
    Uri uri = data.getData();
    busy = true;
    stage = 0;
    draw();
    new Thread(
            () -> {
              try {
                String name = filename(uri);
                if (request == SAVE) {
                  if (!name.toLowerCase(Locale.ROOT).endsWith(".key") || payload.isEmpty())
                    throw new IOException("file");
                  try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out == null) throw new IOException("write");
                    out.write(payload.getBytes(StandardCharsets.UTF_8));
                  }
                  ui.post(
                      () -> {
                        if (!ready) return;
                        busy = false;
                        draw();
                        toast(t("Arquivo salvo", "File saved") + " · " + name);
                      });
                } else {
                  JSONObject item =
                      codes.decode(name, Codes.read(getContentResolver().openInputStream(uri)));
                  ui.post(
                      () -> {
                        if (!ready) return;
                        busy = false;
                        use(item, name);
                        toast(t("Arquivo importado.", "File imported."));
                      });
                }
              } catch (Exception ex) {
                ui.post(
                    () -> {
                      if (!ready) return;
                      busy = false;
                      if (request == OPEN) {
                        if (!activate) result = owner = "";
                        invalid = key = source = "";
                        stage = 0;
                        error =
                            ex instanceof IllegalArgumentException
                                ? ex.getMessage()
                                : "size".equals(ex.getMessage()) ? "size" : "file";
                        if (error == null) error = "file";
                        draw();
                        toast(msg(error));
                      } else {
                        draw();
                        toast(
                            t(
                                "Falha ao salvar. Mantenha a extensão .key.",
                                "Save failed. Keep the .key extension."));
                      }
                    });
              }
            },
            "KBS-document")
        .start();
  }
}
