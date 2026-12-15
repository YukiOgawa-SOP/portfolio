#target aftereffects
/*
  Podcast_UI_Templates.jsx
  ポッドキャスト用の画面演出テンプレート4種（UI_YouTube / UI_Memo / UI_Search / UI_Photo）を自動構築し、
  レンダーキューに追加する。
  実行: ファイル > スクリプト > スクリプトファイルを実行
*/
(function () {

    // ============================================================
    //  差し替えパラメータ（ここだけ編集すればOK）
    // ============================================================
    var SEARCH_WORD  = "ポッドキャスト 収録 コツ";           // UI_YouTube / UI_Search 共通
    var THUMB_TITLES = [                                      // UI_YouTube（6件。1番目がクリックされる）
        "【完全版】ポッドキャスト収録のコツを解説",
        "マイクの選び方 初心者向けガイド",
        "編集時間を半分にする音声編集術",
        "ゲストを呼ぶときの進行テンプレ",
        "配信プラットフォーム比較 2026",
        "収録部屋の防音をDIYでやってみた"
    ];
    var CHANNEL_NAME = "Studio SAMPLE";                       // UI_YouTube
    var VIDEO_TITLE  = "【完全版】ポッドキャスト収録のコツを解説";

    var MEMO_TITLE     = "収録当日の進行メモ";                // UI_Memo
    var MEMO_BODY      = "1. 機材チェック（マイク・ケーブル）\n2. ゲストの紹介文を読み合わせ\n3. オープニングトーク 3分\n4. 本編トーク 25分\n5. 告知とエンディング\n6. 収録後に素材をバックアップ";
    var HIGHLIGHT_LINE = 4;                                   // 1始まり（1=1行目）。最大9行まで表示

    var RESULT_TITLES = [                                     // UI_Search（5件。1番目がクリックされる）
        "ポッドキャスト収録のコツ10選｜初心者向け完全ガイド",
        "音声配信の始め方 機材からアプリまで",
        "声がきれいに録れるマイク設定とは",
        "収録後の編集フロー 時短テクニック",
        "リスナーが増える番組づくりの考え方"
    ];
    var INFO_TITLE = "ポッドキャスト収録のコツ10選";
    var INFO_BODY  = "ポッドキャストの音質は、機材よりも収録環境で大きく変わります。まずは静かな部屋を選び、マイクと口の距離を拳ひとつ分に保ちましょう。\n収録前に短いテスト録音を行い、音量の目安を確認します。声が割れる場合は入力ゲインを下げ、小さすぎる場合は少し近づけて調整します。\n編集では、無音部分のカットとノイズ除去を先に済ませ、最後に音量をそろえます。作業の順番を固定すると、毎回の編集時間が安定します。\n公開前には必ずヘッドホンで通して聴き、つなぎ目や言い間違いがないかを確認してください。";

    var FOLDER_NAME = "収録素材";                             // UI_Photo
    var FILE_NAMES  = ["収録風景_001.jpg", "収録風景_002.jpg", "ゲスト写真.jpg", "ジャケット案.png",
                       "オープニング.mp4", "告知バナー.png", "スタジオ全景.jpg", "ロゴ素材.png"];   // 最大8件
    var TARGET_INDEX = 4;                                     // 1始まり（1=1番目）
    var DESKTOP_FOLDERS = ["写真", "ドキュメント"];           // デスクトップの他2つのフォルダ名（FOLDER_NAMEは真ん中に表示）

    // --- 画像素材（パスが見つからない項目は図形で代用） ---
    var IMG_DIR       = "E:\\Podcast\\Grahpics\\";
    var CURSOR_IMAGE  = IMG_DIR + "mouse.png";
    var ICON_IMAGES   = { browser: IMG_DIR + "IE.png", folder: IMG_DIR + "folder.png",
                          youtube: IMG_DIR + "youtube.png", instagram: IMG_DIR + "instagram.png" };
    var WINDOW_IMAGE  = IMG_DIR + "window.png";
    var CURSOR_HEIGHT = 48;                                   // 画面上のカーソルの高さ(px)
    var CURSOR_TIP    = [0, 0];                               // 画像内のクリック位置（左上からのpx）
    var ICON_SIZE     = 96;                                   // アイコン画像の長辺(px)
    var SHOW_ICON_LABELS = true;                              // アイコン下の名前表示
    var SHOW_TASKBAR  = false;                                // XP風タスクバー（背景は透明のまま）
    var TITLE_H       = 44;                                   // ウィンドウ上部（タイトルバー）の高さ(px)
    var CLOSE_OFFSET  = [30, 22];                             // ×ボタン位置（右端から, 上端から）(px)
    var WINDOW_IMAGE_ON_TOP = true;                           // true: 枠画像を内容の手前に重ねる / false: 内容の奥に敷く
    var WINDOW_TITLE_TEXT   = true;                           // 枠画像の上にウィンドウ名を文字で描く
    var ALPHA_OUTPUT  = true;                                 // true: ProRes 4444（透過あり） / false: ProRes 422

    // ============================================================
    //  詳細設定
    // ============================================================
    var W = 1920, H = 1080, FPS = 30, LONG = 60;
    var PLAY_SEC = 5;      // UI_YouTube: 再生カットの長さ（秒）
    var ZOOM_SEC = 3;      // UI_Photo: ビューアのズーム時間（秒）
    var BUILD = { YouTube: true, Memo: true, Search: true, Photo: true };

    var isMac = ($.os.indexOf("Mac") >= 0);
    var FONT_REG  = isMac ? "HiraginoSans-W3" : "YuGothic-Medium";
    var FONT_BOLD = isMac ? "HiraginoSans-W6" : "YuGothic-Bold";

    var C_BG = "#0F0F0F", C_BAR = "#121212", C_LINE = "#303030", C_BTN = "#272727";
    var C_TXT = "#FFFFFF", C_SUB = "#AAAAAA", C_BLUE = "#3EA6FF", C_RED = "#FF0000", C_YEL = "#F2C230";
    var TH_COL = ["#2B3A67", "#6B2D5C", "#1F6F5C", "#8A4B2A", "#3B3B8F", "#5C6B2D", "#7A3B3B", "#2D5C6B"];

    var FOLDER = null, PH_VIDEO = null, PH_PHOTO = null, CURSOR_ITEM = null, ICON_ITEMS = {}, WINDOW_ITEM = null;

    // ============================================================
    //  基本ヘルパー
    // ============================================================
    function hex(h) {
        h = h.replace("#", "");
        return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255];
    }
    function rgba(h) { var c = hex(h); return [c[0], c[1], c[2], 1]; }
    function fr(t) { return Math.round(t * FPS) / FPS; }
    function key(prop, t, v) { prop.setValueAtTime(fr(t), v); }
    function TR(l, m) { return l.property("ADBE Transform Group").property(m); }
    function POS(l) { return TR(l, "ADBE Position"); }
    function SCL(l) { return TR(l, "ADBE Scale"); }
    function OPA(l) { return TR(l, "ADBE Opacity"); }
    function at(l, a, b) { l.inPoint = a; if (b !== undefined) l.outPoint = b; return l; }

    function easeAll(p) {
        var d = 1;
        if (!p.isSpatial) { var v = p.value; d = (v instanceof Array) ? v.length : 1; }
        for (var i = 1; i <= p.numKeys; i++) {
            p.setInterpolationTypeAtKey(i, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
            var a = [], j;
            for (j = 0; j < d; j++) a.push(new KeyframeEase(0, 33.333));
            try { p.setTemporalEaseAtKey(i, a, a); }
            catch (e) { try { p.setTemporalEaseAtKey(i, [a[0]], [a[0]]); } catch (e2) {} }
        }
    }

    function wrap(s, per, max) {
        var out = [], i = 0, line;
        for (line = 0; line < max && i < s.length; line++) {
            var chunk = s.substr(i, per);
            i += per;
            if (line == max - 1 && i < s.length) chunk = chunk.substr(0, per - 1) + "…";
            out.push(chunk);
        }
        return out.join("\r");
    }
    function fillArr(arr, n, prefix) {
        var o = [], i;
        for (i = 0; i < n; i++) o.push(arr[i] || (prefix + (i + 1)));
        return o;
    }

    function addText(comp, name, str, size, colHex, x, baseY, just, bold) {
        var l = comp.layers.addText(str);
        l.name = name;
        var tp = l.property("ADBE Text Properties").property("ADBE Text Document");
        var d = tp.value;
        d.fontSize = size;
        d.fillColor = hex(colHex);
        d.applyFill = true;
        d.applyStroke = false;
        try { d.font = bold ? FONT_BOLD : FONT_REG; } catch (e) {}
        d.justification = just || ParagraphJustification.LEFT_JUSTIFY;
        tp.setValue(d);
        POS(l).setValue([x, baseY]);
        return l;
    }
    var CENTER = ParagraphJustification.CENTER_JUSTIFY;

    function shapeBase(comp, name, x, y) {
        var l = comp.layers.addShape();
        l.name = name;
        POS(l).setValue([x, y]);
        var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        return { layer: l, c: g.property("ADBE Vectors Group") };
    }
    function addFill(c, colHex, op) {
        var f = c.addProperty("ADBE Vector Graphic - Fill");
        f.property("ADBE Vector Fill Color").setValue(rgba(colHex));
        if (op !== undefined && op !== null) f.property("ADBE Vector Fill Opacity").setValue(op);
        return f;
    }
    function addStroke(c, colHex, w) {
        var s = c.addProperty("ADBE Vector Graphic - Stroke");
        s.property("ADBE Vector Stroke Color").setValue(rgba(colHex));
        s.property("ADBE Vector Stroke Width").setValue(w);
        try { s.property("ADBE Vector Stroke Line Cap").setValue(2); } catch (e) {}
        return s;
    }
    function vecGroup(l) { return l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"); }
    function getFillColor(l) { return vecGroup(l).property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color"); }
    function getStrokeColor(l) { return vecGroup(l).property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Color"); }

    function rrect(comp, name, w, h, r, fillHex, x, y, strokeHex, strokeW, fillOp) {
        var b = shapeBase(comp, name, x, y);
        var rc = b.c.addProperty("ADBE Vector Shape - Rect");
        rc.property("ADBE Vector Rect Size").setValue([w, h]);
        rc.property("ADBE Vector Rect Roundness").setValue(r);
        if (fillHex) addFill(b.c, fillHex, fillOp);
        if (strokeHex) addStroke(b.c, strokeHex, strokeW);
        return b.layer;
    }
    function ellipse(comp, name, d, fillHex, x, y, fillOp) {
        var b = shapeBase(comp, name, x, y);
        var e = b.c.addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([d, d]);
        if (fillHex) addFill(b.c, fillHex, fillOp);
        return b.layer;
    }
    function pathOf(c, verts, closed) {
        var p = c.addProperty("ADBE Vector Shape - Group");
        var sh = new Shape();
        sh.vertices = verts;
        sh.closed = closed;
        p.property("ADBE Vector Shape").setValue(sh);
        return p;
    }
    function lineIcon(comp, name, x, y, segs, colHex, w) {
        var b = shapeBase(comp, name, x, y), i;
        for (i = 0; i < segs.length; i++) pathOf(b.c, [[segs[i][0], segs[i][1]], [segs[i][2], segs[i][3]]], false);
        addStroke(b.c, colHex, w);
        return b.layer;
    }
    function iconSearch(comp, name, x, y, s) {
        var b = shapeBase(comp, name, x, y);
        var e = b.c.addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([18 * s, 18 * s]);
        e.property("ADBE Vector Ellipse Position").setValue([-3 * s, -3 * s]);
        pathOf(b.c, [[3.6 * s, 3.6 * s], [10 * s, 10 * s]], false);
        addStroke(b.c, C_TXT, 3 * s);
        return b.layer;
    }
    function iconPlay(comp, name, x, y, s, colHex) {
        var b = shapeBase(comp, name, x, y);
        pathOf(b.c, [[-8 * s, -11 * s], [-8 * s, 11 * s], [11 * s, 0]], true);
        addFill(b.c, colHex || C_TXT);
        return b.layer;
    }
    function iconPause(comp, name, x, y, s) {
        var b = shapeBase(comp, name, x, y), i, r;
        for (i = 0; i < 2; i++) {
            r = b.c.addProperty("ADBE Vector Shape - Rect");
            r.property("ADBE Vector Rect Size").setValue([6 * s, 22 * s]);
            r.property("ADBE Vector Rect Position").setValue([(i == 0 ? -6 : 6) * s, 0]);
        }
        addFill(b.c, C_TXT);
        return b.layer;
    }
    function iconGlobe(comp, name, x, y) {
        var b = shapeBase(comp, name, x, y);
        var e1 = b.c.addProperty("ADBE Vector Shape - Ellipse");
        e1.property("ADBE Vector Ellipse Size").setValue([54, 54]);
        var e2 = b.c.addProperty("ADBE Vector Shape - Ellipse");
        e2.property("ADBE Vector Ellipse Size").setValue([24, 54]);
        pathOf(b.c, [[-27, 0], [27, 0]], false);
        addStroke(b.c, C_TXT, 4);
        return b.layer;
    }

    function fadeIn(l, t0, d) {
        var o = OPA(l);
        key(o, t0, 0);
        key(o, t0 + (d || 0.3), 100);
        easeAll(o);
    }

    // ============================================================
    //  共通パーツ: 波紋 / ハイライト / スクロール / タイピング
    // ============================================================
    function ripple(comp, name, x, y, t) {
        var l = ellipse(comp, name, 140, "#FFFFFF", x, y, 45);
        addStroke(vecGroup(l), "#FFFFFF", 6);
        at(l, t, t + 0.7);
        var s = SCL(l);
        key(s, t, [15, 15, 100]);
        key(s, t + 0.6, [100, 100, 100]);
        easeAll(s);
        var o = OPA(l);
        key(o, t, 90);
        key(o, t + 0.6, 0);
        easeAll(o);
        return l;
    }

    function highlight(comp, name, x, y, w, h, t, colHex) {
        var col = colHex || "#FFD54A";
        var l = rrect(comp, name, w, h, 10, col, x, y, col, 4, 18);
        l.inPoint = t;
        var s = SCL(l);
        key(s, t, [92, 92, 100]);
        key(s, t + 0.25, [103, 103, 100]);
        key(s, t + 0.4, [100, 100, 100]);
        easeAll(s);
        var o = OPA(l);
        key(o, t, 0);
        key(o, t + 0.2, 100);
        easeAll(o);
        return l;
    }

    function scrollY(layer, t0, dur, dy) {
        var p = POS(layer), v = p.value;
        key(p, t0, [v[0], v[1]]);
        key(p, t0 + dur, [v[0], v[1] - dy]);
        easeAll(p);
    }

    function typing(l, n, t0, dur) {
        var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
        an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
        var sels = an.property("ADBE Text Selectors");
        var sel = (sels.numProperties > 0) ? sels.property(1) : sels.addProperty("ADBE Text Selector");
        var i;
        for (i = 1; i <= sel.numProperties; i++) {
            var pp = sel.property(i);
            if (pp.matchName.indexOf("Smooth") >= 0) pp.setValue(0);
        }
        var st = sel.property("ADBE Text Percent Start");
        var step = dur / n, k;
        for (k = 0; k <= n; k++) key(st, t0 + k * step, k / n * 100);
        for (k = 1; k <= st.numKeys; k++)
            st.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);
    }
    function typeDur(n) { return Math.max(Math.min(1.2, Math.max(0.5, n * 0.09)), n / FPS); }

    function spinner(pc, name, x, y, t0, t1) {
        var b = shapeBase(pc, name, x, y);
        var e = b.c.addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([70, 70]);
        addStroke(b.c, C_BLUE, 8);
        try { b.c.addProperty("ADBE Vector Filter - Trim").property("ADBE Vector Trim End").setValue(30); } catch (e1) {}
        at(b.layer, t0, t1);
        var r = TR(b.layer, "ADBE Rotate Z");
        key(r, t0, 0);
        key(r, t1, 720);
        return b.layer;
    }

    // ============================================================
    //  共通パーツ: タイムライン管理（カーソル移動・クリック）
    // ============================================================
    function mark(c, name, t) {
        var tt = (t === undefined) ? c.t : t;
        try { c.comp.markerProperty.setValueAtTime(fr(tt), new MarkerValue(name)); } catch (e) {}
        c.markers.push([tt, name]);
    }
    function moveTo(c, x, y, d) {
        var last = c.path[c.path.length - 1];
        if (fr(last[0]) < fr(c.t)) c.path.push([c.t, c.x, c.y]);
        c.t += d;
        c.path.push([c.t, x, y]);
        c.x = x; c.y = y;
    }
    function mg(c, win, lx, ly, d) { moveTo(c, win.x + lx, win.y + TITLE_H + ly, d); }
    function click(c) {
        c.ripples.push(ripple(c.comp, "クリック波紋", c.x, c.y, c.t));
        c.clicks.push(c.t);
        c.t += 0.12;
    }
    function dblClick(c) { click(c); c.t += 0.06; click(c); }

    function makeCursor(comp) {
        var b = shapeBase(comp, "カーソル", 0, 0);
        pathOf(b.c, [[0, 0], [0, 26], [6, 20.5], [10.5, 30], [14.5, 28], [10, 18.5], [18, 18.5]], true);
        addFill(b.c, "#FFFFFF");
        var st = addStroke(b.c, "#000000", 2);
        try { st.property("ADBE Vector Stroke Line Join").setValue(2); } catch (e) {}
        return b.layer;
    }

    function finishTemplate(c) {
        var comp = c.comp, k, CS = 130, cur;
        c.t += 0.8;
        c.path.push([c.t, c.x, c.y]);
        if (CURSOR_ITEM) {
            cur = comp.layers.add(CURSOR_ITEM);
            cur.name = "カーソル";
            cur.startTime = 0;
            TR(cur, "ADBE Anchor Point").setValue([CURSOR_TIP[0], CURSOR_TIP[1]]);
            CS = CURSOR_HEIGHT / CURSOR_ITEM.height * 100;
        } else {
            cur = makeCursor(comp);
        }
        for (k = 0; k < c.path.length; k++) key(POS(cur), c.path[k][0], [c.path[k][1], c.path[k][2]]);
        easeAll(POS(cur));
        for (k = 0; k < c.clicks.length; k++) {
            var tt = c.clicks[k];
            key(SCL(cur), tt - 0.02, [CS, CS, 100]);
            key(SCL(cur), tt + 0.05, [CS * 0.8, CS * 0.8, 100]);
            key(SCL(cur), tt + 0.15, [CS, CS, 100]);
        }
        if (c.clicks.length == 0) SCL(cur).setValue([CS, CS, 100]); else easeAll(SCL(cur));
        for (k = 0; k < c.ripples.length; k++) c.ripples[k].moveToBeginning();
        cur.moveToBeginning();
        comp.duration = c.t;
        mark(c, "終了", c.t - 0.05);
    }

    // ============================================================
    //  共通シーン: デスクトップ
    // ============================================================
    function newTemplate(name) {
        var c = { name: name, t: 0, x: 1500, y: 900, path: [[0, 1500, 900]], clicks: [], ripples: [], markers: [], icons: {} };
        c.comp = app.project.items.addComp(name, W, H, 1, LONG, FPS);
        c.comp.bgColor = hex("#000000");
        buildDesktop(c);
        return c;
    }

    function blob(comp, name, x, y, w, h, col, op, blur) {
        var b = shapeBase(comp, name, x, y);
        var e = b.c.addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([w, h]);
        addFill(b.c, col, op);
        if (blur) {
            try { b.layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2").property("ADBE Gaussian Blur 2-0001").setValue(blur); } catch (e1) {}
        }
        return b.layer;
    }

    function iconLabel(comp, name, x, y) {
        addText(comp, "ラベル影_" + name, name, 18, "#000000", x + 1, y + 1, CENTER, false);
        addText(comp, "ラベル_" + name, name, 18, "#FFFFFF", x, y, CENTER, false);
    }

    function drawIcon(comp, kind, x, y) {
        var l;
        if (ICON_ITEMS[kind]) {
            var it = ICON_ITEMS[kind];
            l = comp.layers.add(it);
            l.name = "アイコン_" + kind;
            l.startTime = 0;
            POS(l).setValue([x, y]);
            var sc = ICON_SIZE / Math.max(it.width, it.height) * 100;
            SCL(l).setValue([sc, sc, 100]);
            return;
        }
        if (kind == "browser") {
            addText(comp, "アイコン_ブラウザ", "e", 92, "#1F6FD8", x, y + 24, CENTER, true);
            var rb = shapeBase(comp, "アイコン_ブラウザ_輪", x, y);
            var re = rb.c.addProperty("ADBE Vector Shape - Ellipse");
            re.property("ADBE Vector Ellipse Size").setValue([100, 38]);
            addStroke(rb.c, "#F2C230", 6);
            TR(rb.layer, "ADBE Rotate Z").setValue(-28);
        } else if (kind == "memo") {
            rrect(comp, "アイコン_メモ", 70, 80, 6, "#FFF6C2", x, y, "#8A7A2A", 2);
            lineIcon(comp, "アイコン_メモ_線", x, y + 4, [[-22, -16, 22, -16], [-22, 0, 22, 0], [-22, 16, 8, 16]], "#6B5200", 4);
            rrect(comp, "アイコン_メモ_上部", 70, 14, 4, "#E5B93C", x, y - 33);
        } else if (kind == "folder") {
            rrect(comp, "アイコン_フォルダ_タブ", 36, 16, 5, "#E5B93C", x - 20, y - 30);
            rrect(comp, "アイコン_フォルダ", 84, 56, 8, "#F2CF63", x, y + 2);
            rrect(comp, "アイコン_フォルダ_前面", 84, 44, 8, "#FFE38A", x, y + 10);
        } else if (kind == "youtube") {
            rrect(comp, "アイコン_YouTube", 92, 54, 10, "#F4F4F4", x, y, "#9A9A9A", 2);
            addText(comp, "アイコン_YouTube_You", "You", 20, "#333333", x - 40, y + 7, null, true);
            rrect(comp, "アイコン_YouTube_Tube枠", 48, 28, 7, C_RED, x + 24, y);
            addText(comp, "アイコン_YouTube_Tube", "Tube", 17, "#FFFFFF", x + 24, y + 6, CENTER, true);
        } else {
            rrect(comp, "アイコン_Instagram", 84, 72, 12, "#E8DCC4", x, y + 2, "#6B5A45", 3);
            rrect(comp, "アイコン_Instagram_上部", 84, 28, 10, "#6B5A45", x, y - 20);
            var cols = ["#E24B3A", "#F2A33A", "#6BBF4A", "#3A7DE2"], q;
            for (q = 0; q < 4; q++) rrect(comp, "アイコン_Instagram_虹" + (q + 1), 20, 7, 0, cols[q], x - 31 + q * 21, y - 2);
            ellipse(comp, "アイコン_Instagram_レンズ外", 36, "#2B2B2B", x, y + 14);
            ellipse(comp, "アイコン_Instagram_レンズ内", 20, "#5B7A99", x, y + 14);
        }
    }

    function buildDesktop(c) {
        var comp = c.comp, i;
        var defs = [["browser", "ブラウザ"], ["memo", "メモ"], ["folderA", DESKTOP_FOLDERS[0] || "フォルダ"],
                    ["folder", FOLDER_NAME], ["folderC", DESKTOP_FOLDERS[1] || "フォルダ"],
                    ["youtube", "YouTube"], ["instagram", "Instagram"]];
        for (i = 0; i < defs.length; i++) {
            var k = defs[i][0], x = 90, y = 100 + i * 135;
            c.icons[k] = { x: x, y: y };
            drawIcon(comp, k.indexOf("folder") == 0 ? "folder" : k, x, y);
            if (SHOW_ICON_LABELS) iconLabel(comp, defs[i][1], x, y + 68);
        }

        if (!SHOW_TASKBAR) return;
        rrect(comp, "タスクバー", W, 48, 0, "#245EDC", W / 2, H - 24);
        rrect(comp, "タスクバー_光沢", W, 4, 0, "#5C9BF5", W / 2, H - 46);
        rrect(comp, "スタートボタン", 170, 48, 14, "#3C9A3A", 85, H - 24);
        addText(comp, "スタートボタン_文字", "スタート", 24, "#FFFFFF", 85, H - 24 + 8, CENTER, true);
        rrect(comp, "通知領域", 200, 48, 0, "#0F8BE8", W - 100, H - 24);
        addText(comp, "通知領域_時計", "12:34", 20, "#FFFFFF", W - 100, H - 24 + 7, CENTER, false);
    }

    function clickIcon(c, k, dbl) {
        var ic = c.icons[k];
        moveTo(c, ic.x, ic.y, 0.9);
        var sel = rrect(c.comp, "アイコン選択ハイライト", 120, 130, 4, "#316AC5", ic.x, ic.y + 20, null, 0, 45);
        at(sel, c.t, c.t + 1.0);
        fadeIn(sel, c.t, 0.12);
        if (dbl) dblClick(c); else click(c);
        c.t += 0.2;
    }

    // ============================================================
    //  共通パーツ: ウィンドウ（開く / 閉じる）
    //  内容エリアは「…_内容」プリコンポ。スクショに差し替える場合はこのレイヤーを置き換える
    // ============================================================
    function openWindow(c, o) {
        var comp = c.comp, i;
        var w = { x: o.x, y: o.y, w: o.w, h: o.h, cx: o.x + o.w / 2, cy: o.y + o.h / 2, entries: [] };
        w.nul = comp.layers.addNull();
        w.nul.name = "ウィンドウ制御_" + o.title;
        TR(w.nul, "ADBE Anchor Point").setValue([w.cx, w.cy]);
        POS(w.nul).setValue([w.cx, w.cy]);

        var e = w.entries, bx = o.x + o.w - CLOSE_OFFSET[0], by = o.y + CLOSE_OFFSET[1];
        var useImg = !!WINDOW_ITEM;
        if (!useImg) {
            e.push(rrect(comp, "ウィンドウ枠_" + o.title, o.w, o.h, 8, "#0831D9", w.cx, w.cy));
            e.push(rrect(comp, "タイトルバー", o.w, 44, 8, "#0A58E6", w.cx, o.y + 22));
            e.push(rrect(comp, "タイトルバー下地", o.w, 22, 0, "#0A58E6", w.cx, o.y + 33));
            e.push(rrect(comp, "タイトルバー_光沢", o.w - 8, 14, 6, "#6FA8FF", w.cx, o.y + 11, null, 0, 55));
            e.push(addText(comp, "ウィンドウタイトル影", o.title, 20, "#0A2A8A", o.x + 21, o.y + 30, null, true));
            e.push(addText(comp, "ウィンドウタイトル", o.title, 20, "#FFFFFF", o.x + 20, o.y + 29, null, true));
            e.push(rrect(comp, "最小化ボタン", 32, 30, 5, "#2F6FE8", bx - 76, by, "#FFFFFF", 2));
            e.push(lineIcon(comp, "最小化アイコン", bx - 76, by, [[-7, 6, 7, 6]], "#FFFFFF", 3));
            e.push(rrect(comp, "最大化ボタン", 32, 30, 5, "#2F6FE8", bx - 38, by, "#FFFFFF", 2));
            e.push(lineIcon(comp, "最大化アイコン", bx - 38, by, [[-7, -7, 7, -7], [7, -7, 7, 7], [7, 7, -7, 7], [-7, 7, -7, -7]], "#FFFFFF", 2));
            w.closeBtn = rrect(comp, "×ボタン", 32, 30, 5, "#E04A2C", bx, by, "#FFFFFF", 2);
            e.push(w.closeBtn);
            e.push(lineIcon(comp, "×アイコン", bx, by, [[-7, -7, 7, 7], [-7, 7, 7, -7]], "#FFFFFF", 3));
        }

        var ch = o.h - TITLE_H;
        w.pre = app.project.items.addComp(o.title + "_内容", o.w, ch, 1, LONG, FPS);
        w.pre.parentFolder = FOLDER;
        var pbg = w.pre.layers.addSolid(hex(o.bg || "#121212"), "内容背景", o.w, ch, 1, LONG);
        POS(pbg).setValue([o.w / 2, ch / 2]);
        w.preLayer = comp.layers.add(w.pre);
        w.preLayer.name = "内容_" + o.title + "（スクショ差し替え可）";
        POS(w.preLayer).setValue([w.cx, o.y + TITLE_H + ch / 2]);
        w.preLayer.startTime = 0;
        e.push(w.preLayer);
        if (useImg) {
            var wl = comp.layers.add(WINDOW_ITEM);
            wl.name = "ウィンドウ枠画像_" + o.title;
            wl.startTime = 0;
            POS(wl).setValue([w.cx, w.cy]);
            SCL(wl).setValue([o.w / WINDOW_ITEM.width * 100, o.h / WINDOW_ITEM.height * 100, 100]);
            if (!WINDOW_IMAGE_ON_TOP) wl.moveAfter(w.preLayer);
            e.push(wl);
            if (WINDOW_TITLE_TEXT) {
                e.push(addText(comp, "ウィンドウタイトル影", o.title, 20, "#000000", o.x + 21, by + 8, null, true));
                e.push(addText(comp, "ウィンドウタイトル", o.title, 20, "#FFFFFF", o.x + 20, by + 7, null, true));
            }
        } else {
            e.push(rrect(comp, "ウィンドウ枠_左", 4, ch, 0, "#0831D9", o.x + 2, o.y + TITLE_H + ch / 2));
            e.push(rrect(comp, "ウィンドウ枠_右", 4, ch, 0, "#0831D9", o.x + o.w - 2, o.y + TITLE_H + ch / 2));
            e.push(rrect(comp, "ウィンドウ枠_下", o.w, 4, 0, "#0831D9", w.cx, o.y + o.h - 2));
        }

        for (i = 0; i < e.length; i++) e[i].parent = w.nul;
        w.tOpen = c.t;
        var s = SCL(w.nul);
        key(s, c.t, [88, 88, 100]);
        key(s, c.t + 0.35, [100, 100, 100]);
        easeAll(s);
        c.t += 0.45;
        return w;
    }

    function closeWindowAt(c, w, t) {
        var i, e = w.entries;
        w.tClose = t;
        w.tEnd = t + 0.35;
        var s = SCL(w.nul);
        key(s, t, [100, 100, 100]);
        key(s, w.tEnd, [88, 88, 100]);
        easeAll(s);
        for (i = 0; i < e.length; i++) {
            at(e[i], w.tOpen, w.tEnd);
            var o = OPA(e[i]);
            key(o, w.tOpen, 0);
            key(o, w.tOpen + 0.3, 100);
            key(o, t, 100);
            key(o, w.tEnd, 0);
            easeAll(o);
        }
    }

    function closeWindow(c, w) {
        mark(c, "×クリック→ウィンドウを閉じる");
        moveTo(c, w.x + w.w - CLOSE_OFFSET[0], w.y + CLOSE_OFFSET[1], 0.7);
        var th = c.t;
        if (w.closeBtn) {
            var fc = getFillColor(w.closeBtn);
            key(fc, th - 0.01, rgba("#E04A2C"));
            key(fc, th + 0.1, rgba("#FF8060"));
        }
        click(c);
        c.t += 0.1;
        closeWindowAt(c, w, c.t);
        c.t = w.tEnd;
    }

    // ============================================================
    //  共通パーツ: ブラウザ / 動画
    // ============================================================
    function browserBar(pc, url, cw) {
        rrect(pc, "ブラウザ_ツールバー", cw, 64, 0, "#ECE9D8", cw / 2, 32);
        addText(pc, "ブラウザ_メニュー", "ファイル(F)  編集(E)  表示(V)  お気に入り(A)  ツール(T)  ヘルプ(H)", 15, "#000000", 14, 19, null, false);
        addText(pc, "ブラウザ_アドレス見出し", "アドレス(D)", 15, "#555555", 14, 53, null, false);
        rrect(pc, "ブラウザ_アドレスバー", cw - 300, 28, 2, "#FFFFFF", 114 + (cw - 300) / 2, 46, "#7F9DB9", 1);
        addText(pc, "ブラウザ_URL", "http://" + url, 17, "#000000", 126, 52, null, false);
        rrect(pc, "ブラウザ_移動ボタン", 70, 28, 3, "#3C9A3A", cw - 130, 46);
        addText(pc, "ブラウザ_移動文字", "移動", 15, "#FFFFFF", cw - 130, 51, CENTER, true);
    }

    function makePlaceholder(name, w, h, dur, sub) {
        var p = app.project.items.addComp(name, w, h, 1, dur, FPS);
        p.parentFolder = FOLDER;
        var bg = p.layers.addSolid(hex("#1E1E2C"), "背景", w, h, 1, dur);
        POS(bg).setValue([w / 2, h / 2]);
        addText(p, "文字_" + name, name, Math.round(h / 10), "#FFFFFF", w / 2, h / 2, CENTER, true);
        addText(p, "文字_説明", sub, Math.round(h / 22), "#9A9AB0", w / 2, h / 2 + h / 8, CENTER, false);
        var ball = ellipse(p, "動き確認用ボール", 40, C_BLUE, 100, h - 100);
        key(POS(ball), 0, [100, h - 100]);
        key(POS(ball), 20, [w - 100, h - 100]);
        return p;
    }

    function setupVideo(layer, tStart, tPlay, sec) {
        layer.startTime = tStart;
        try {
            layer.timeRemapEnabled = true;
            var tr = layer.property("ADBE Time Remapping");
            key(tr, tStart, 0);
            key(tr, tPlay, 0);
            key(tr, tPlay + sec, sec);
            var keep = [fr(tStart), fr(tPlay), fr(tPlay + sec)], k, j;
            for (k = tr.numKeys; k >= 1; k--) {
                var kt = tr.keyTime(k), ok = false;
                for (j = 0; j < 3; j++) if (Math.abs(kt - keep[j]) < 0.001) ok = true;
                if (!ok) tr.removeKey(k);
            }
            layer.outPoint = LONG - 1;
        } catch (e) {
            try { layer.timeRemapEnabled = false; } catch (e2) {}
            layer.startTime = tPlay;
        }
    }

    // ============================================================
    //  テンプレート1: UI_YouTube
    // ============================================================
    function buildYouTube() {
        var c = newTemplate("UI_YouTube");
        var CW = 1600, i, k;
        var titles = fillArr(THUMB_TITLES, 6, "サムネイルタイトル ");
        var DURS = ["12:34", "8:21", "15:02", "24:10", "6:48", "31:55"];
        var VIEWS = ["128万 回視聴・3日前", "54万 回視聴・1週間前", "8.2万 回視聴・2日前",
                     "312万 回視聴・1か月前", "15万 回視聴・5日前", "76万 回視聴・2週間前"];
        var ALT = [CHANNEL_NAME, "Motion Lab", "Visual Works", "Night Signal", "Frame Craft", "Studio Nine"];

        c.t = 0.8;
        mark(c, "①デスクトップ");
        clickIcon(c, "youtube", false);
        var win = openWindow(c, { title: "YouTube", x: 160, y: 60, w: 1600, h: 960, bg: C_BG });
        var pc = win.pre;
        mark(c, "②ブラウザ表示");

        browserBar(pc, "youtube.com", CW);
        addText(pc, "ロゴ文字", "YouTube", 34, C_TXT, 40, 112, null, true);
        var bar = rrect(pc, "検索バー", 760, 50, 25, C_BAR, 800, 100, C_LINE, 2);
        var btn = rrect(pc, "検索ボタン", 100, 44, 22, C_BTN, 1126, 100);
        iconSearch(pc, "検索アイコン", 1126, 100, 1.0);
        var phd = addText(pc, "検索プレースホルダー", "検索", 22, "#717171", 440, 108, null, false);
        var typed = addText(pc, "検索ワード", SEARCH_WORD, 24, C_TXT, 440, 108, null, false);

        c.t += 0.3;
        mg(c, win, 600, 100, 0.8);
        var tc = c.t;
        click(c);
        phd.outPoint = tc + 0.1;
        var bs = getStrokeColor(bar);
        key(bs, tc - 0.01, rgba(C_LINE));
        key(bs, tc + 0.1, rgba(C_BLUE));

        c.t += 0.15;
        mark(c, "③タイピング");
        var n = Math.max(1, SEARCH_WORD.length), td = typeDur(n);
        typing(typed, n, c.t, td);
        c.t += td + 0.25;

        mg(c, win, 1126, 100, 0.5);
        var tb = c.t;
        click(c);
        var bc = getFillColor(btn);
        key(bc, tb - 0.01, rgba(C_BTN));
        key(bc, tb + 0.15, rgba(C_BLUE));
        c.t += 0.3;

        var tR = c.t;
        mark(c, "④検索結果");
        var colsX = [330, 800, 1270], rowsY = [283, 648], resL = [], th1, bd1, bt1;
        for (i = 0; i < 6; i++) {
            var cx = colsX[i % 3], cy = rowsY[Math.floor(i / 3)], no = i + 1, left = cx - 210, t0 = tR + i * 0.07;
            var th = rrect(pc, "サムネイル" + no, 420, 236, 14, TH_COL[i], cx, cy);
            var bd = rrect(pc, "サムネイル" + no + "_時間枠", 56, 24, 5, "#000000", cx + 174, cy + 98, null, 0, 80);
            var bt = addText(pc, "サムネイル" + no + "_時間", DURS[i], 16, C_TXT, cx + 174, cy + 104, CENTER, true);
            var av = ellipse(pc, "アイコン" + no, 40, TH_COL[i], left + 20, cy + 146);
            var ti = addText(pc, "タイトル" + no, wrap(titles[i], 16, 2), 22, C_TXT, left + 54, cy + 148, null, true);
            var ch = addText(pc, "チャンネル名" + no, ALT[i], 18, C_SUB, left + 54, cy + 206, null, false);
            var vw = addText(pc, "再生数" + no, VIEWS[i], 18, C_SUB, left + 54, cy + 230, null, false);
            var grp = [th, bd, bt, av, ti, ch, vw];
            for (k = 0; k < grp.length; k++) { at(grp[k], tR); fadeIn(grp[k], t0, 0.3); resL.push(grp[k]); }
            if (i == 0) { th1 = th; bd1 = bd; bt1 = bt; }
        }

        c.t += 0.9;
        mg(c, win, 350, 292, 0.9);
        var tH = c.t, HS = 106, f = HS / 100;
        key(SCL(th1), tH - 0.35, [100, 100, 100]);
        key(SCL(th1), tH, [HS, HS, 100]);
        easeAll(SCL(th1));
        var fol = [[bd1, 174, 98], [bt1, 174, 104]];
        for (k = 0; k < 2; k++) {
            key(POS(fol[k][0]), tH - 0.35, [colsX[0] + fol[k][1], rowsY[0] + fol[k][2]]);
            key(POS(fol[k][0]), tH, [colsX[0] + fol[k][1] * f, rowsY[0] + fol[k][2] * f]);
            easeAll(POS(fol[k][0]));
            key(SCL(fol[k][0]), tH - 0.35, [100, 100, 100]);
            key(SCL(fol[k][0]), tH, [HS, HS, 100]);
            easeAll(SCL(fol[k][0]));
        }
        c.t += 0.3;
        click(c);
        c.t += 0.25;
        var tSw = c.t;
        for (k = 0; k < resL.length; k++) resL[k].outPoint = tSw;

        mark(c, "⑤再生画面", tSw);
        var tPlay = tSw + 0.5;
        var vid = pc.layers.add(PH_VIDEO);
        vid.name = "動画エリア（VIDEO_PLACEHOLDER）";
        POS(vid).setValue([560, 442]);
        SCL(vid).setValue([81.25, 81.25, 100]);
        setupVideo(vid, tSw, tPlay, PLAY_SEC);

        at(rrect(pc, "コントロール背景", 1040, 90, 0, "#000000", 560, 690, null, 0, 45), tSw);
        at(rrect(pc, "プログレス_トラック", 1000, 5, 0, "#6A6A6A", 560, 700), tSw);
        var prog = at(rrect(pc, "プログレス_進行", 1000, 5, 0, C_RED, 60, 700), tSw);
        vecGroup(prog).property("ADBE Vector Shape - Rect").property("ADBE Vector Rect Position").setValue([500, 0]);
        key(SCL(prog), tPlay, [0, 100, 100]);
        key(SCL(prog), tPlay + PLAY_SEC, [100, 100, 100]);
        var dot = at(ellipse(pc, "プログレス_つまみ", 16, C_RED, 60, 700), tSw);
        key(POS(dot), tPlay, [60, 700]);
        key(POS(dot), tPlay + PLAY_SEC, [1060, 700]);
        var tcode = at(addText(pc, "時間表示", "0:00 / 3:30", 18, C_TXT, 120, 729, null, false), tSw);
        tcode.property("ADBE Text Properties").property("ADBE Text Document").expression =
            "var p=Math.min(Math.max((time-" + tPlay + ")/" + PLAY_SEC + ",0),1);" +
            "var s=Math.floor(p*210);var m=Math.floor(s/60);var ss=s%60;m+':'+(ss<10?'0':'')+ss+' / 3:30';";
        at(iconPlay(pc, "再生アイコン", 82, 722, 0.9), tSw, tPlay);
        at(iconPause(pc, "一時停止アイコン", 82, 722, 0.9), tPlay);

        var bigC = at(ellipse(pc, "中央再生_円", 96, "#000000", 560, 442, 55), tSw, tPlay + 0.2);
        var bigT = at(iconPlay(pc, "中央再生_アイコン", 563, 442, 2.2), tSw, tPlay + 0.2);
        var bigs = [bigC, bigT];
        for (k = 0; k < 2; k++) {
            key(OPA(bigs[k]), tPlay, 100);
            key(OPA(bigs[k]), tPlay + 0.15, 0);
            key(SCL(bigs[k]), tPlay, [100, 100, 100]);
            key(SCL(bigs[k]), tPlay + 0.15, [140, 140, 100]);
            easeAll(OPA(bigs[k]));
            easeAll(SCL(bigs[k]));
        }

        var p3 = [];
        p3.push(addText(pc, "動画タイトル", wrap(VIDEO_TITLE, 34, 1), 30, C_TXT, 40, 800, null, true));
        p3.push(ellipse(pc, "チャンネルアイコン", 44, C_BLUE, 62, 846));
        p3.push(addText(pc, "チャンネル名", CHANNEL_NAME, 22, C_TXT, 100, 854, null, true));
        p3.push(rrect(pc, "登録ボタン", 170, 38, 19, "#FFFFFF", 980, 846));
        p3.push(addText(pc, "登録ボタン_文字", "チャンネル登録", 17, "#000000", 980, 852, CENTER, true));
        for (i = 0; i < 4; i++) {
            var ry = 215 + i * 130, tt = titles[(i + 1) % 6];
            p3.push(rrect(pc, "関連動画" + (i + 1) + "_サムネ", 170, 96, 8, TH_COL[(i + 1) % 6], 1205, ry));
            p3.push(addText(pc, "関連動画" + (i + 1) + "_タイトル", wrap(tt, 14, 2), 18, C_TXT, 1305, ry - 16, null, true));
            p3.push(addText(pc, "関連動画" + (i + 1) + "_チャンネル", ALT[(i + 1) % 6], 16, C_SUB, 1305, ry + 36, null, false));
        }
        for (k = 0; k < p3.length; k++) { at(p3[k], tSw); fadeIn(p3[k], tSw, 0.3); }

        c.t = tSw + 0.2;
        mg(c, win, 560, 420, 0.8);
        mark(c, "⑥再生中（この区間の尺を伸縮）", tPlay);
        c.t = tPlay + PLAY_SEC + 0.4;
        closeWindow(c, win);
        mark(c, "⑦デスクトップに戻る");
        finishTemplate(c);
        return c;
    }

    // ============================================================
    //  テンプレート2: UI_Memo
    // ============================================================
    function buildMemo() {
        var c = newTemplate("UI_Memo");
        var i, k;
        var lines = MEMO_BODY.split("\n");
        if (lines.length > 9) lines = lines.slice(0, 9);
        var hl = Math.min(Math.max(HIGHLIGHT_LINE, 1), lines.length) - 1;
        var list = ["企画アイデア", MEMO_TITLE, "収録スケジュール", "ゲスト候補リスト", "編集メモ"];
        var dates = ["今日 09:12", "今日 08:40", "昨日", "昨日", "12月10日"];

        c.t = 0.8;
        mark(c, "①デスクトップ");
        clickIcon(c, "memo", false);
        var win = openWindow(c, { title: "メモ", x: 360, y: 120, w: 1200, h: 840, bg: "#1C1C1E" });
        var pc = win.pre;
        mark(c, "②メモ一覧");
        var T0 = c.t, listL = [];
        listL.push(addText(pc, "一覧_見出し", "メモ", 46, C_YEL, 60, 80, null, true));
        listL.push(addText(pc, "一覧_件数", list.length + "件のメモ", 20, C_SUB, 60, 116, null, false));
        for (i = 0; i < list.length; i++) {
            var y = 190 + i * 120;
            listL.push(rrect(pc, "メモ行" + (i + 1), 1080, 100, 16, "#2A2A2C", 600, y));
            listL.push(addText(pc, "メモ行" + (i + 1) + "_タイトル", list[i], 30, C_TXT, 90, y - 4, null, true));
            listL.push(addText(pc, "メモ行" + (i + 1) + "_日付", dates[i], 20, C_SUB, 90, y + 28, null, false));
        }
        for (k = 0; k < listL.length; k++) fadeIn(listL[k], T0 + Math.floor(k / 3) * 0.08, 0.3);

        c.t += 1.0;
        mg(c, win, 600, 190 + 120, 0.9);
        var tH = c.t;
        var sel = at(rrect(pc, "メモ行_選択", 1080, 100, 16, C_YEL, 600, 310, null, 0, 25), tH);
        fadeIn(sel, tH, 0.15);
        listL.push(sel);
        c.t += 0.3;
        click(c);
        c.t += 0.3;

        var tSw = c.t;
        mark(c, "③メモ本文", tSw);
        for (k = 0; k < listL.length; k++) listL[k].outPoint = tSw;
        var nl = [];
        nl.push(addText(pc, "本文_戻る", "‹ メモ", 26, C_YEL, 50, 60, null, true));
        nl.push(addText(pc, "本文_タイトル", MEMO_TITLE, 44, C_TXT, 60, 150, null, true));
        nl.push(addText(pc, "本文_日付", "今日 08:40", 20, C_SUB, 60, 190, null, false));
        nl.push(rrect(pc, "本文_区切り線", 1080, 2, 0, "#3A3A3C", 600, 212));
        for (i = 0; i < lines.length; i++) nl.push(addText(pc, "本文_" + (i + 1) + "行目", lines[i], 30, C_TXT, 70, 260 + i * 60, null, false));
        for (k = 0; k < nl.length; k++) { at(nl[k], tSw); fadeIn(nl[k], tSw + (k < 4 ? 0 : (k - 3) * 0.08), 0.3); }

        c.t += 1.2;
        var ly = 260 + hl * 60 - 10;
        mg(c, win, 500, ly, 0.8);
        mark(c, "④指定行ハイライト");
        highlight(pc, "行ハイライト", 600, ly, 1120, 54, c.t);
        c.t += 2.0;

        closeWindow(c, win);
        mark(c, "⑤デスクトップに戻る");
        finishTemplate(c);
        return c;
    }

    // ============================================================
    //  テンプレート3: UI_Search
    // ============================================================
    function buildSearch() {
        var c = newTemplate("UI_Search");
        var CW = 1600, CH = 916, i, k;
        var results = fillArr(RESULT_TITLES, 5, "検索結果タイトル ");
        var paras = INFO_BODY.split("\n");

        c.t = 0.8;
        mark(c, "①デスクトップ");
        clickIcon(c, "browser", false);
        var win = openWindow(c, { title: "ブラウザ", x: 160, y: 60, w: 1600, h: 960, bg: "#202124" });
        var pc = win.pre;
        mark(c, "②ブラウザ表示");

        browserBar(pc, "search.example.com", CW);
        var toolbar = [];
        var p1 = [];
        p1.push(addText(pc, "ホーム_ロゴ文字", "Search", 110, C_TXT, 800, 260 + 38, CENTER, true));
        var bar = rrect(pc, "検索バー", 900, 72, 36, "#303134", 800, 400, "#5F6368", 2);
        p1.push(bar);
        p1.push(iconSearch(pc, "検索アイコン", 1194, 400, 1.2));
        var phd = addText(pc, "検索プレースホルダー", "検索", 30, "#9AA0A6", 390, 411, null, false);
        p1.push(phd);
        var typed = addText(pc, "検索ワード", SEARCH_WORD, 30, "#E8EAED", 390, 411, null, false);
        p1.push(typed);

        c.t += 0.3;
        mg(c, win, 600, 400, 0.8);
        var tc = c.t;
        click(c);
        phd.outPoint = tc + 0.1;
        var bs = getStrokeColor(bar);
        key(bs, tc - 0.01, rgba("#5F6368"));
        key(bs, tc + 0.1, rgba(C_BLUE));
        c.t += 0.15;
        mark(c, "③タイピング");
        var n = Math.max(1, SEARCH_WORD.length), td = typeDur(n);
        typing(typed, n, c.t, td);
        c.t += td + 0.25;
        mg(c, win, 1194, 400, 0.5);
        click(c);
        c.t += 0.2;

        var tL = c.t, tR = tL + 1.4;
        mark(c, "④読み込み", tL);
        for (k = 0; k < p1.length; k++) p1[k].outPoint = tL;
        var hd = [];
        hd.push(at(rrect(pc, "ヘッダー背面", CW, 72, 0, "#202124", 800, 100), tL));
        hd.push(at(addText(pc, "ヘッダー_ロゴ文字", "Search", 32, C_TXT, 40, 112, null, true), tL));
        hd.push(at(rrect(pc, "ヘッダー_検索バー", 760, 48, 24, "#303134", 800, 100), tL));
        hd.push(at(addText(pc, "ヘッダー_検索ワード", SEARCH_WORD, 22, "#E8EAED", 440, 108, null, false), tL));
        hd.push(at(iconSearch(pc, "ヘッダー_検索アイコン", 1140, 100, 0.9), tL));
        var spin = spinner(pc, "読み込み_スピナー", 800, 420, tL, tR);
        var lt = at(addText(pc, "読み込み_文字", "読み込み中…", 24, "#9AA0A6", 800, 528, CENTER, false), tL, tR);
        c.t = tR;

        mark(c, "⑤検索結果", tR);
        var rl = [];
        rl.push(addText(pc, "結果_件数", "約 1,230,000 件（0.42 秒）", 18, "#9AA0A6", 200, 176, null, false));
        for (i = 0; i < results.length; i++) {
            var y0 = i * 140;
            rl.push(addText(pc, "結果" + (i + 1) + "_URL", "example.com › article › " + (i + 1), 16, "#9AA0A6", 200, 218 + y0, null, false));
            rl.push(addText(pc, "結果" + (i + 1) + "_タイトル", wrap(results[i], 34, 1), 30, "#8AB4F8", 200, 252 + y0, null, true));
            rl.push(addText(pc, "結果" + (i + 1) + "_説明", wrap("ここに検索結果の説明文が入ります。内容を要約した文章が表示され、ページの概要を確認できます。", 48, 2), 20, "#BDC1C6", 200, 290 + y0, null, false));
        }
        for (k = 0; k < rl.length; k++) { at(rl[k], tR); fadeIn(rl[k], tR + Math.floor(k / 3) * 0.08, 0.3); }

        c.t += 0.9;
        mg(c, win, 380, 244, 0.9);
        var hlr = highlight(pc, "対象結果ハイライト", 800, 258, 1280, 150, c.t);
        rl.push(hlr);
        c.t += 0.35;
        click(c);
        c.t += 0.3;

        var tI = c.t;
        mark(c, "⑥情報ページ", tI);
        for (k = 0; k < rl.length; k++) rl[k].outPoint = tI;
        var nul = pc.layers.addNull();
        nul.name = "スクロール用ヌル";
        TR(nul, "ADBE Anchor Point").setValue([0, 0]);
        POS(nul).setValue([0, 0]);
        var il = [];
        var tl = wrap(INFO_TITLE, 24, 2), tlines = tl.split("\r").length;
        il.push(addText(pc, "情報_見出し", tl, 46, C_TXT, 160, 240, null, true));
        var yy = 240 + (tlines - 1) * 56;
        var imgTop = yy + 40, imgH = 420;
        il.push(rrect(pc, "画像差し替え枠", 1280, imgH, 12, "#2B2B2D", 800, imgTop + imgH / 2, "#5F6368", 2));
        il.push(addText(pc, "画像差し替え枠_文字", "画像差し替え枠", 30, "#80868B", 800, imgTop + imgH / 2 + 10, CENTER, false));
        yy = imgTop + imgH + 70;
        for (i = 0; i < paras.length; i++) {
            var pw = wrap(paras[i], 44, 99), nlines = pw.split("\r").length;
            il.push(addText(pc, "情報_本文" + (i + 1), pw, 26, "#E8EAED", 160, yy, null, false));
            yy += nlines * 40 + 26;
        }
        for (k = 0; k < il.length; k++) { at(il[k], tI); fadeIn(il[k], tI, 0.3); il[k].parent = nul; }
        var all = [], t0;
        for (i = 1; i <= pc.numLayers; i++) {
            var nm = pc.layer(i).name;
            if (nm.indexOf("ブラウザ_") == 0) all.push(pc.layer(i));
        }
        for (k = 0; k < hd.length; k++) all.push(hd[k]);
        for (k = 0; k < all.length; k++) all[k].moveToBeginning();
        var dist = Math.max(0, yy - (CH - 40));

        c.t += 0.9;
        mg(c, win, 1100, 600, 0.8);
        c.t += 0.3;
        mark(c, "⑦スクロール");
        if (dist > 0) scrollY(nul, c.t, 2.2, dist);
        c.t += 2.2 + 0.8;

        closeWindow(c, win);
        mark(c, "⑧デスクトップに戻る");
        finishTemplate(c);
        return c;
    }

    // ============================================================
    //  テンプレート4: UI_Photo
    // ============================================================
    function buildPhoto() {
        var c = newTemplate("UI_Photo");
        var i, k;
        var files = [];
        for (i = 0; i < 8 && i < FILE_NAMES.length; i++) files.push(FILE_NAMES[i]);
        if (files.length == 0) files.push("ファイル_001.jpg");
        var tg = Math.min(Math.max(TARGET_INDEX, 1), files.length) - 1;

        c.t = 0.8;
        mark(c, "①デスクトップ");
        clickIcon(c, "folder", true);
        var win = openWindow(c, { title: "フォルダ - " + FOLDER_NAME, x: 300, y: 150, w: 1320, h: 780, bg: "#1E1E1E" });
        var pc = win.pre;
        mark(c, "②フォルダ表示");
        var T0 = c.t;
        var BLK = "#000000", XPB = "#215DC6";
        rrect(pc, "メニュー背景", 1320, 28, 0, "#ECE9D8", 660, 14);
        addText(pc, "メニュー文字", "ファイル(F)  編集(E)  表示(V)  お気に入り(A)  ツール(T)  ヘルプ(H)", 15, BLK, 12, 19, null, false);
        rrect(pc, "ツールバー背景", 1320, 52, 0, "#ECE9D8", 660, 54);
        ellipse(pc, "戻るボタン", 34, "#3C9A3A", 36, 54);
        lineIcon(pc, "戻る矢印", 36, 54, [[6, 0, -6, 0], [-1, -6, -7, 0], [-1, 6, -7, 0]], "#FFFFFF", 3);
        addText(pc, "ツールバー文字", "戻る          検索          フォルダ", 16, BLK, 70, 60, null, false);
        rrect(pc, "アドレス背景", 1320, 32, 0, "#ECE9D8", 660, 96);
        addText(pc, "アドレス見出し", "アドレス(D)", 15, "#555555", 12, 102, null, false);
        rrect(pc, "アドレス欄", 1000, 26, 2, "#FFFFFF", 650, 96, "#7F9DB9", 1);
        addText(pc, "アドレス文字", "C:\\" + FOLDER_NAME, 16, BLK, 160, 102, null, false);
        rrect(pc, "移動ボタン", 70, 26, 3, "#3C9A3A", 1230, 96);
        addText(pc, "移動文字", "移動", 15, "#FFFFFF", 1230, 101, CENTER, true);
        rrect(pc, "タスクペイン", 260, 608, 0, "#7BA2E7", 130, 432);
        rrect(pc, "タスク見出し1", 230, 28, 4, "#FFFFFF", 130, 150);
        addText(pc, "タスク見出し1_文字", "ファイルとフォルダのタスク", 15, XPB, 130, 156, CENTER, true);
        rrect(pc, "タスク本体1", 230, 90, 4, "#D6DFF7", 130, 209);
        addText(pc, "タスク1_項目1", "新しいフォルダを作成する", 14, XPB, 26, 200, null, false);
        addText(pc, "タスク1_項目2", "このフォルダを共有する", 14, XPB, 26, 228, null, false);
        rrect(pc, "タスク見出し2", 230, 28, 4, "#FFFFFF", 130, 290);
        addText(pc, "タスク見出し2_文字", "その他の場所", 15, XPB, 130, 296, CENTER, true);
        rrect(pc, "タスク本体2", 230, 90, 4, "#D6DFF7", 130, 349);
        addText(pc, "タスク2_項目1", "デスクトップ", 14, XPB, 26, 340, null, false);
        addText(pc, "タスク2_項目2", "マイ コンピュータ", 14, XPB, 26, 368, null, false);
        rrect(pc, "ファイル領域", 1060, 608, 0, "#FFFFFF", 790, 432);

        var cells = [], tgt = null, hlx = 0, hly = 0, nameLen = 1;
        for (i = 0; i < files.length; i++) {
            var cx = 400 + (i % 4) * 240, cy = 270 + Math.floor(i / 4) * 250, no = i + 1;
            var g = [];
            var th = rrect(pc, "ファイル" + no + "_サムネ", 150, 104, 4, TH_COL[i], cx, cy, "#9A9A9A", 1);
            g.push(th);
            if (/\.(mp4|mov)$/i.test(files[i])) g.push(iconPlay(pc, "ファイル" + no + "_再生マーク", cx + 3, cy, 2.2));
            g.push(addText(pc, "ファイル" + no + "_名前", wrap(files[i], 14, 1), 17, BLK, cx, cy + 80, CENTER, false));
            for (k = 0; k < g.length; k++) { fadeIn(g[k], T0 + i * 0.06, 0.3); cells.push(g[k]); }
            if (i == tg) { tgt = th; hlx = cx; hly = cy; nameLen = wrap(files[i], 14, 1).length; }
        }

        c.t += 1.0;
        mg(c, win, hlx, hly, 1.0);
        var tH = c.t;
        key(SCL(tgt), tH - 0.3, [100, 100, 100]);
        key(SCL(tgt), tH, [106, 106, 100]);
        easeAll(SCL(tgt));
        var nb = at(rrect(pc, "対象ファイル_名前背景", nameLen * 17 + 16, 24, 2, "#316AC5", hlx, hly + 74), tH);
        fadeIn(nb, tH, 0.1);
        var nw = at(addText(pc, "対象ファイル_名前（選択）", wrap(files[tg], 14, 1), 17, "#FFFFFF", hlx, hly + 80, CENTER, false), tH);
        fadeIn(nw, tH, 0.1);
        highlight(pc, "対象ファイル_ハイライト", hlx, hly, 190, 150, tH);
        c.t += 0.4;
        dblClick(c);
        c.t += 0.3;

        var tV = c.t;
        mark(c, "③ビューア表示", tV);
        var vw = openWindow(c, { title: files[tg], x: 0, y: 0, w: 1920, h: 1080, bg: "#000000" });
        var vp = vw.pre;
        var ph = vp.layers.add(PH_PHOTO);
        ph.name = "写真・動画差し替え枠（PHOTO_PLACEHOLDER）";
        POS(ph).setValue([960, 518]);
        var tZ = c.t + 0.4;
        mark(c, "④ズーム（この区間の尺を伸縮）", tZ);
        key(SCL(ph), tZ, [100, 100, 100]);
        key(SCL(ph), tZ + ZOOM_SEC, [115, 115, 100]);
        easeAll(SCL(ph));
        c.t = tZ + ZOOM_SEC + 0.5;

        closeWindow(c, vw);
        closeWindowAt(c, win, vw.tClose);
        mark(c, "⑤デスクトップに戻る");
        finishTemplate(c);
        return c;
    }

    // ============================================================
    //  レンダーキュー
    // ============================================================
    function queueAll(comps) {
        var msg = "", i, j;
        var outDir = app.project.file ? app.project.file.parent : Folder.desktop;
        for (i = 0; i < comps.length; i++) {
            var rqi = app.project.renderQueue.items.add(comps[i].comp);
            var om = rqi.outputModule(1);
            var tpl = null, names = om.templates;
            for (j = 0; j < names.length; j++) {
                if (ALPHA_OUTPUT ? (/ProRes\s*4444/i.test(names[j]) && !/XQ/i.test(names[j]))
                                 : (/ProRes\s*422/i.test(names[j]) && !/HQ|LT|Proxy/i.test(names[j]))) { tpl = names[j]; break; }
            }
            if (tpl) om.applyTemplate(tpl);
            else if (msg.indexOf("ProRes") < 0) msg += "\n※ ProRes " + (ALPHA_OUTPUT ? "4444" : "422") + " の出力テンプレートが見つかりません。レンダーキューで手動指定してください。";
            if (ALPHA_OUTPUT) { try { om.setSettings({ "Channels": "RGB + Alpha" }); } catch (e5) {} }
            var offs = [false, "Off", 0], ok = false;
            for (j = 0; j < offs.length && !ok; j++) {
                try {
                    om.setSettings({ "Output Audio": offs[j] });
                    if (String(om.getSettings(GetSettingsFormat.STRING)["Output Audio"]).toLowerCase() == "off") ok = true;
                } catch (e) {}
            }
            if (!ok && msg.indexOf("音声") < 0) msg += "\n※ 音声OFFを確認できませんでした（音声レイヤーは無いので実質無音です）。";
            om.file = new File(outDir.absoluteURI + "/" + comps[i].name + ".mov");
        }
        return msg;
    }

    function run() {
        FOLDER = app.project.items.addFolder("PodcastUI_素材");
        var made = [], info = "", cmsg = "";
        var miss = [];
        function imp(path, label) {
            if (!path) return null;
            try {
                var f = new File(path.replace(/\\/g, "/"));
                if (f.exists) {
                    var it = app.project.importFile(new ImportOptions(f));
                    it.parentFolder = FOLDER;
                    return it;
                }
            } catch (ie) {}
            miss.push(label);
            return null;
        }
        CURSOR_ITEM = imp(CURSOR_IMAGE, "カーソル");
        WINDOW_ITEM = imp(WINDOW_IMAGE, "ウィンドウ枠");
        for (var ik in ICON_IMAGES) { var itm = imp(ICON_IMAGES[ik], "アイコン(" + ik + ")"); if (itm) ICON_ITEMS[ik] = itm; }
        if (miss.length) cmsg = "\n※ 画像が見つからず図形で代用: " + miss.join("、");
        if (BUILD.YouTube) PH_VIDEO = makePlaceholder("VIDEO_PLACEHOLDER", 1280, 720, 30, "このプリコンポを動画に差し替えてください");
        if (BUILD.Photo) PH_PHOTO = makePlaceholder("PHOTO_PLACEHOLDER", 1920, 1036, 30, "このプリコンポを写真・動画に差し替えてください");
        if (BUILD.YouTube) made.push(buildYouTube());
        if (BUILD.Memo) made.push(buildMemo());
        if (BUILD.Search) made.push(buildSearch());
        if (BUILD.Photo) made.push(buildPhoto());
        var msg = queueAll(made), i;
        for (i = 0; i < made.length; i++) info += "\n・" + made[i].name + "（" + made[i].t.toFixed(1) + "秒）";
        made[0].comp.openInViewer();
        return "生成しました:" + info + cmsg + (msg || "");
    }

    app.beginUndoGroup("ポッドキャスト画面演出テンプレートを生成");
    try {
        alert(run());
    } catch (err) {
        alert("エラー: " + err.toString() + "\n行: " + err.line);
    }
    app.endUndoGroup();

})();
