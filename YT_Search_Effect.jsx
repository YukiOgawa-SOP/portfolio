#target aftereffects
/*
  YT_Search_Effect.jsx
  疑似YouTube検索演出（ダークテーマ）を自動構築し、レンダーキューに追加する。
  実行: ファイル > スクリプト > スクリプトファイルを実行
*/
(function () {

    // ============================================================
    //  差し替えパラメータ（ここだけ編集すればOK）
    // ============================================================
    var SEARCH_WORD  = "ビジュアル 映像演出 入門";
    var THUMB_TITLES = [                      // 1番目がクリックされる動画（6件）
        "【完全版】映像演出の基本を30分で学ぶ",
        "リアルタイム映像の作り方 入門",
        "モーショングラフィックス 超基礎講座",
        "VJ向け素材の組み方を徹底解説",
        "3D演出で見せるカット割りのコツ",
        "フリーランス映像作家の1日に密着"
    ];
    var CHANNEL_NAME = "Studio SAMPLE";
    var VIDEO_TITLE  = "【完全版】映像演出の基本を30分で学ぶ";

    // ============================================================
    //  詳細設定
    // ============================================================
    var COMP_NAME = "YT_Search_Effect";
    var W = 1920, H = 1080, FPS = 30, DUR = 10;
    var T_CUT2 = 3, T_CUT3 = 6;     // カット切替の秒数
    var PLAY_T = 6.7;               // 再生ボタンをクリックする秒数（再生開始）
    var PROGRESS_END = 0.8;         // プログレスバーが最終的に到達する割合(0〜1)
    var OUT_NAME = "YT_Search_Effect.mov";

    var isMac = ($.os.indexOf("Mac") >= 0);
    var FONT_REG  = isMac ? "HiraginoSans-W3" : "YuGothic-Medium";
    var FONT_BOLD = isMac ? "HiraginoSans-W6" : "YuGothic-Bold";

    var C_BG = "#0F0F0F", C_BAR = "#121212", C_LINE = "#303030", C_BTN = "#272727";
    var C_TXT = "#FFFFFF", C_SUB = "#AAAAAA", C_BLUE = "#3EA6FF", C_RED = "#FF0000";

    // ============================================================
    //  ヘルパー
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

    function span(l, a, b) { l.inPoint = a; l.outPoint = b; }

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
        if (op !== undefined) f.property("ADBE Vector Fill Opacity").setValue(op);
        return f;
    }
    function addStroke(c, colHex, w) {
        var s = c.addProperty("ADBE Vector Graphic - Stroke");
        s.property("ADBE Vector Stroke Color").setValue(rgba(colHex));
        s.property("ADBE Vector Stroke Width").setValue(w);
        return s;
    }
    function getFillColor(l) {
        return l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group")
                .property("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color");
    }
    function getStrokeColor(l) {
        return l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group")
                .property("ADBE Vector Graphic - Stroke").property("ADBE Vector Stroke Color");
    }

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
    function iconSearch(comp, name, x, y, s) {
        var b = shapeBase(comp, name, x, y);
        var e = b.c.addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").setValue([18 * s, 18 * s]);
        e.property("ADBE Vector Ellipse Position").setValue([-3 * s, -3 * s]);
        var p = b.c.addProperty("ADBE Vector Shape - Group");
        var sh = new Shape();
        sh.vertices = [[3.6 * s, 3.6 * s], [10 * s, 10 * s]];
        sh.closed = false;
        p.property("ADBE Vector Shape").setValue(sh);
        var st = addStroke(b.c, C_TXT, 3 * s);
        try { st.property("ADBE Vector Stroke Line Cap").setValue(2); } catch (e1) {}
        return b.layer;
    }
    function iconPlay(comp, name, x, y, s, colHex) {
        var b = shapeBase(comp, name, x, y);
        var p = b.c.addProperty("ADBE Vector Shape - Group");
        var sh = new Shape();
        sh.vertices = [[-8 * s, -11 * s], [-8 * s, 11 * s], [11 * s, 0]];
        sh.closed = true;
        p.property("ADBE Vector Shape").setValue(sh);
        addFill(b.c, colHex || C_TXT);
        return b.layer;
    }
    function iconPause(comp, name, x, y, s) {
        var b = shapeBase(comp, name, x, y);
        var i, r;
        for (i = 0; i < 2; i++) {
            r = b.c.addProperty("ADBE Vector Shape - Rect");
            r.property("ADBE Vector Rect Size").setValue([6 * s, 22 * s]);
            r.property("ADBE Vector Rect Position").setValue([(i == 0 ? -6 : 6) * s, 0]);
        }
        addFill(b.c, C_TXT);
        return b.layer;
    }

    function fadeIn(l, t0, d) {
        var o = OPA(l);
        key(o, t0, 0);
        key(o, t0 + (d || 0.3), 100);
        easeAll(o);
    }

    function ripple(comp, name, x, y, t) {
        var l = ellipse(comp, name, 140, "#FFFFFF", x, y, 45);
        addStroke(l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"), "#FFFFFF", 6);
        span(l, t, t + 0.7);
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

    // ============================================================
    //  本処理
    // ============================================================
    function build() {
        var i, k, l;
        var titles = [];
        for (i = 0; i < 6; i++) titles.push(THUMB_TITLES[i] || ("サムネイルタイトル " + (i + 1)));

        // ---- 差し替え用プリコンポ ----
        var ph = app.project.items.addComp("VIDEO_PLACEHOLDER", 1280, 720, 1, 4, FPS);
        var pbg = ph.layers.addSolid(hex("#1E1E2C"), "背景", 1280, 720, 1, 4);
        POS(pbg).setValue([640, 360]);
        addText(ph, "文字_VIDEO_PLACEHOLDER", "VIDEO_PLACEHOLDER", 72, "#FFFFFF", 640, 360, ParagraphJustification.CENTER_JUSTIFY, true);
        addText(ph, "文字_説明", "このプリコンポを動画に差し替えてください", 32, "#9A9AB0", 640, 430, ParagraphJustification.CENTER_JUSTIFY, false);
        var ball = ellipse(ph, "動き確認用ボール", 40, C_BLUE, 100, 600);
        key(POS(ball), 0, [100, 600]);
        key(POS(ball), 4, [1180, 600]);

        // ---- メインコンポ ----
        var comp = app.project.items.addComp(COMP_NAME, W, H, 1, DUR, FPS);
        comp.bgColor = hex(C_BG);

        var bg = comp.layers.addSolid(hex(C_BG), "背景", W, H, 1, DUR);
        POS(bg).setValue([W / 2, H / 2]);

        // ===== カット1: 検索 (0-3s) =====
        var BX = 960, BY = 540, BW = 1200, BH = 88;
        var BTNX = BX + BW / 2 - 76, BTNY = BY;
        var n = SEARCH_WORD.length;
        var tArr1 = 0.85, tClick1 = 0.9, typeStart = 1.1;
        var typeDur = Math.max(Math.min(1.0, Math.max(0.5, n * 0.09)), n / FPS);
        var typeEnd = typeStart + typeDur;
        var tMoveS = typeEnd + 0.05, tMoveE = tMoveS + 0.35, tClick2 = tMoveE + 0.05;

        var logo1 = addText(comp, "ロゴ文字", "YouTube", 120, C_TXT, W / 2, 360 + 120 * 0.35, ParagraphJustification.CENTER_JUSTIFY, true);
        span(logo1, 0, T_CUT2);
        fadeIn(logo1, 0, 0.5);

        var bar1 = rrect(comp, "検索バー", BW, BH, 44, C_BAR, BX, BY, C_LINE, 2);
        span(bar1, 0, T_CUT2);
        var bs = getStrokeColor(bar1);
        key(bs, tClick1 - 0.01, rgba(C_LINE));
        key(bs, tClick1 + 0.1, rgba(C_BLUE));

        var btn1 = rrect(comp, "検索ボタン", 140, 76, 38, C_BTN, BTNX, BTNY);
        span(btn1, 0, T_CUT2);
        var bc = getFillColor(btn1);
        key(bc, tClick2 - 0.01, rgba(C_BTN));
        key(bc, tClick2 + 0.15, rgba(C_BLUE));

        var ico1 = iconSearch(comp, "検索アイコン", BTNX, BTNY, 1.6);
        span(ico1, 0, T_CUT2);

        var ph1 = addText(comp, "検索プレースホルダー", "検索", 40, "#717171", BX - BW / 2 + 48, BY + 40 * 0.35, null, false);
        span(ph1, 0, tClick1 + 0.1);

        var typed = addText(comp, "検索ワード", SEARCH_WORD, 40, C_TXT, BX - BW / 2 + 48, BY + 40 * 0.35, null, false);
        span(typed, 0, T_CUT2);
        typing(typed, n, typeStart, typeDur);

        // ===== ヘッダー (3-10s) =====
        var hLogo = addText(comp, "ヘッダー_ロゴ文字", "YouTube", 34, C_TXT, 60, 40 + 34 * 0.35, null, true);
        span(hLogo, T_CUT2, DUR);
        var hBar = rrect(comp, "ヘッダー_検索バー", 760, 52, 26, C_BAR, 960, 40, C_LINE, 2);
        span(hBar, T_CUT2, DUR);
        var hBtn = rrect(comp, "ヘッダー_検索ボタン", 94, 46, 23, C_BTN, 960 + 380 - 50, 40);
        span(hBtn, T_CUT2, DUR);
        var hIco = iconSearch(comp, "ヘッダー_検索アイコン", 960 + 380 - 50, 40, 1.0);
        span(hIco, T_CUT2, DUR);
        var hWord = addText(comp, "ヘッダー_検索ワード", SEARCH_WORD, 24, C_TXT, 960 - 380 + 28, 40 + 24 * 0.35, null, false);
        span(hWord, T_CUT2, DUR);
        var hAva = ellipse(comp, "ヘッダー_アカウント", 40, C_BLUE, 1840, 40);
        span(hAva, T_CUT2, DUR);

        // ===== カット2: 検索結果 (3-6s) =====
        var COLS = [360, 960, 1560], ROWY = [278, 748];
        var TH_COL = ["#2B3A67", "#6B2D5C", "#1F6F5C", "#8A4B2A", "#3B3B8F", "#5C6B2D"];
        var DURS = ["12:34", "8:21", "15:02", "24:10", "6:48", "31:55"];
        var VIEWS = ["128万 回視聴・3日前", "54万 回視聴・1週間前", "8.2万 回視聴・2日前",
                     "312万 回視聴・1か月前", "15万 回視聴・5日前", "76万 回視聴・2週間前"];
        var OTHER_CH = [CHANNEL_NAME, "Motion Lab", "Visual Works", "Night Signal", "Frame Craft", "Studio Nine"];

        var thumb1 = null, badge1 = null, badgeTxt1 = null;
        for (i = 0; i < 6; i++) {
            var cx = COLS[i % 3], cy = ROWY[Math.floor(i / 3)], no = i + 1;
            var left = cx - 280, t0 = T_CUT2 + i * 0.07;
            var parts = [];

            var th = rrect(comp, "サムネイル" + no, 560, 315, 16, TH_COL[i], cx, cy);
            var bd = rrect(comp, "サムネイル" + no + "_時間枠", 64, 28, 6, "#000000", cx + 236, cy + 133, null, 0, 80);
            var bt = addText(comp, "サムネイル" + no + "_時間", DURS[i], 18, C_TXT, cx + 236, cy + 133 + 6, ParagraphJustification.CENTER_JUSTIFY, true);
            var av = ellipse(comp, "アイコン" + no, 44, TH_COL[i], left + 22, cy + 158 + 34);
            var ti = addText(comp, "タイトル" + no, wrap(titles[i], 19, 2), 24, C_TXT, left + 60, cy + 184, null, true);
            var ch = addText(comp, "チャンネル名" + no, OTHER_CH[i], 20, C_SUB, left + 60, cy + 248, null, false);
            var vw = addText(comp, "再生数" + no, VIEWS[i], 20, C_SUB, left + 60, cy + 276, null, false);
            parts = [th, bd, bt, av, ti, ch, vw];
            for (k = 0; k < parts.length; k++) { span(parts[k], T_CUT2, T_CUT3); fadeIn(parts[k], t0, 0.3); }
            if (i == 0) { thumb1 = th; badge1 = bd; badgeTxt1 = bt; }
        }

        // ホバー拡大（サムネイル1）
        var tH0 = 4.2, tH1 = 4.5, HS = 106;
        var c1x = COLS[0], c1y = ROWY[0];
        key(SCL(thumb1), tH0, [100, 100, 100]);
        key(SCL(thumb1), tH1, [HS, HS, 100]);
        easeAll(SCL(thumb1));
        var follow = [badge1, badgeTxt1], dxy = [[236, 133], [236, 139]];
        for (k = 0; k < 2; k++) {
            var fl = follow[k], f = HS / 100;
            key(POS(fl), tH0, [c1x + dxy[k][0], c1y + dxy[k][1]]);
            key(POS(fl), tH1, [c1x + dxy[k][0] * f, c1y + dxy[k][1] * f]);
            easeAll(POS(fl));
            key(SCL(fl), tH0, [100, 100, 100]);
            key(SCL(fl), tH1, [HS, HS, 100]);
            easeAll(SCL(fl));
        }

        // ===== カット3: 再生 (6-10s) =====
        var VX = 700, VY = 456;
        var vid = comp.layers.add(ph);
        vid.name = "動画エリア（VIDEO_PLACEHOLDER）";
        POS(vid).setValue([VX, VY]);
        vid.startTime = T_CUT3;
        try {
            vid.timeRemapEnabled = true;
            var trp = vid.property("ADBE Time Remapping");
            key(trp, T_CUT3, 0);
            key(trp, PLAY_T, 0);
            key(trp, DUR, DUR - PLAY_T);
            for (k = trp.numKeys; k >= 1; k--) {
                var kt = trp.keyTime(k);
                if (Math.abs(kt - fr(T_CUT3)) > 0.001 && Math.abs(kt - fr(PLAY_T)) > 0.001 && Math.abs(kt - fr(DUR)) > 0.001) trp.removeKey(k);
            }
            vid.outPoint = DUR;
        } catch (e) {
            vid.timeRemapEnabled = false;
            vid.startTime = PLAY_T;
        }

        var shade = rrect(comp, "コントロール背景", 1280, 96, 0, "#000000", VX, 816 - 48, null, 0, 45);
        span(shade, T_CUT3, DUR);

        var PBX0 = 84, PBW = 1232, PBY = 758;
        var track = rrect(comp, "プログレス_トラック", PBW, 5, 0, "#6A6A6A", PBX0 + PBW / 2, PBY);
        span(track, T_CUT3, DUR);

        var prog = rrect(comp, "プログレス_進行", PBW, 5, 0, C_RED, PBX0, PBY);
        var pr = prog.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Shape - Rect");
        pr.property("ADBE Vector Rect Position").setValue([PBW / 2, 0]);
        span(prog, T_CUT3, DUR);
        key(SCL(prog), PLAY_T, [0, 100, 100]);
        key(SCL(prog), DUR, [PROGRESS_END * 100, 100, 100]);

        var dot = ellipse(comp, "プログレス_つまみ", 18, C_RED, PBX0, PBY);
        span(dot, T_CUT3, DUR);
        key(POS(dot), PLAY_T, [PBX0, PBY]);
        key(POS(dot), DUR, [PBX0 + PBW * PROGRESS_END, PBY]);

        var tcode = addText(comp, "時間表示", "0:00 / 3:30", 20, C_TXT, 150, 792 + 7, null, false);
        span(tcode, T_CUT3, DUR);
        tcode.property("ADBE Text Properties").property("ADBE Text Document").expression =
            "var p=Math.min(Math.max((time-" + PLAY_T + ")/" + (DUR - PLAY_T) + ",0),1)*" + PROGRESS_END + ";" +
            "var s=Math.floor(p*210);var m=Math.floor(s/60);var ss=s%60;" +
            "m+':'+(ss<10?'0':'')+ss+' / 3:30';";

        var icoPlay = iconPlay(comp, "再生アイコン", 104, 792, 1.1);
        span(icoPlay, T_CUT3, PLAY_T);
        var icoPause = iconPause(comp, "一時停止アイコン", 104, 792, 1.1);
        span(icoPause, PLAY_T, DUR);

        var bigCircle = ellipse(comp, "中央再生_円", 96, "#000000", VX, VY, 55);
        var bigTri = iconPlay(comp, "中央再生_アイコン", VX + 3, VY, 2.2);
        var bigs = [bigCircle, bigTri];
        for (k = 0; k < 2; k++) {
            span(bigs[k], T_CUT3, PLAY_T + 0.2);
            key(OPA(bigs[k]), PLAY_T, 100);
            key(OPA(bigs[k]), PLAY_T + 0.15, 0);
            key(SCL(bigs[k]), PLAY_T, [100, 100, 100]);
            key(SCL(bigs[k]), PLAY_T + 0.15, [140, 140, 100]);
            easeAll(OPA(bigs[k]));
            easeAll(SCL(bigs[k]));
        }

        var vt = addText(comp, "動画タイトル", wrap(VIDEO_TITLE, 34, 1), 34, C_TXT, 60, 870, null, true);
        span(vt, T_CUT3, DUR);
        var vAva = ellipse(comp, "チャンネルアイコン", 52, C_BLUE, 92, 915);
        span(vAva, T_CUT3, DUR);
        var vCh = addText(comp, "チャンネル名", CHANNEL_NAME, 24, C_TXT, 136, 915, null, true);
        span(vCh, T_CUT3, DUR);
        var vSub = addText(comp, "登録者数", "チャンネル登録者数 12.3万人", 18, C_SUB, 136, 942, null, false);
        span(vSub, T_CUT3, DUR);
        var sBtn = rrect(comp, "登録ボタン", 190, 44, 22, "#FFFFFF", 1220, 915);
        span(sBtn, T_CUT3, DUR);
        var sTxt = addText(comp, "登録ボタン_文字", "チャンネル登録", 20, "#000000", 1220, 915 + 7, ParagraphJustification.CENTER_JUSTIFY, true);
        span(sTxt, T_CUT3, DUR);
        var dBox = rrect(comp, "概要欄_枠", 1280, 84, 16, "#272727", VX, 1005);
        span(dBox, T_CUT3, DUR);
        var dT1 = addText(comp, "概要欄_再生数", VIEWS[0], 20, C_TXT, 84, 985, null, true);
        span(dT1, T_CUT3, DUR);
        var dT2 = addText(comp, "概要欄_説明", "動画の説明文がここに入ります。", 20, C_SUB, 84, 1018, null, false);
        span(dT2, T_CUT3, DUR);

        for (i = 0; i < 5; i++) {
            var ry = 163 + i * 150, rno = i + 1;
            var rt = titles[(i + 1) % 6];
            var r1 = rrect(comp, "関連動画" + rno + "_サムネ", 224, 126, 10, TH_COL[(i + 1) % 6], 1492, ry);
            var r2 = addText(comp, "関連動画" + rno + "_タイトル", wrap(rt, 12, 2), 20, C_TXT, 1620, ry - 38, null, true);
            var r3 = addText(comp, "関連動画" + rno + "_チャンネル", OTHER_CH[(i + 1) % 6], 17, C_SUB, 1620, ry + 22, null, false);
            var r4 = addText(comp, "関連動画" + rno + "_再生数", VIEWS[(i + 1) % 6], 17, C_SUB, 1620, ry + 46, null, false);
            var rl = [r1, r2, r3, r4];
            for (k = 0; k < 4; k++) span(rl[k], T_CUT3, DUR);
        }

        // ===== クリック波紋 =====
        var tClick3 = 5.0, tClick4 = PLAY_T;
        var CP = { barX: 720, barY: 540, th: [420, 330], play: [100, 786] };
        ripple(comp, "クリック波紋_検索バー", CP.barX, CP.barY, tClick1);
        ripple(comp, "クリック波紋_検索ボタン", BTNX, BTNY, tClick2);
        ripple(comp, "クリック波紋_サムネイル1", CP.th[0], CP.th[1], tClick3);
        ripple(comp, "クリック波紋_再生ボタン", CP.play[0], CP.play[1], tClick4);

        // ===== カーソル（最前面） =====
        var cb = shapeBase(comp, "カーソル", 0, 0);
        var cp = cb.c.addProperty("ADBE Vector Shape - Group");
        var csh = new Shape();
        csh.vertices = [[0, 0], [0, 26], [6, 20.5], [10.5, 30], [14.5, 28], [10, 18.5], [18, 18.5]];
        csh.closed = true;
        cp.property("ADBE Vector Shape").setValue(csh);
        addFill(cb.c, "#FFFFFF");
        var cst = addStroke(cb.c, "#000000", 2);
        try { cst.property("ADBE Vector Stroke Line Join").setValue(2); } catch (e3) {}
        var cur = cb.layer;
        var CS = 130;

        var path = [
            [0, 1500, 900], [0.15, 1500, 900],
            [tArr1, CP.barX, CP.barY], [tMoveS, CP.barX, CP.barY],
            [tMoveE, BTNX, BTNY], [T_CUT2 + 0.4, BTNX, BTNY],
            [4.3, CP.th[0], CP.th[1]], [6.1, CP.th[0], CP.th[1]],
            [6.6, CP.play[0], CP.play[1]], [7.3, CP.play[0], CP.play[1]],
            [8.0, 760, 500]
        ];
        for (k = 0; k < path.length; k++) key(POS(cur), path[k][0], [path[k][1], path[k][2]]);
        easeAll(POS(cur));

        var clicks = [tClick1, tClick2, tClick3, tClick4];
        for (k = 0; k < clicks.length; k++) {
            key(SCL(cur), clicks[k] - 0.02, [CS, CS, 100]);
            key(SCL(cur), clicks[k] + 0.05, [CS * 0.8, CS * 0.8, 100]);
            key(SCL(cur), clicks[k] + 0.15, [CS, CS, 100]);
        }
        easeAll(SCL(cur));
        key(OPA(cur), 8.0, 100);
        key(OPA(cur), 8.4, 0);
        easeAll(OPA(cur));

        // ===== レンダーキュー =====
        var msg = "";
        var rqi = app.project.renderQueue.items.add(comp);
        var om = rqi.outputModule(1);
        var tpl = null, names = om.templates;
        for (i = 0; i < names.length; i++) {
            var nm = names[i];
            if (/ProRes\s*422/i.test(nm) && !/HQ|LT|Proxy/i.test(nm)) { tpl = nm; break; }
        }
        if (tpl) {
            om.applyTemplate(tpl);
        } else {
            msg += "\n※ ProRes 422 の出力テンプレートが見つかりません。レンダーキューで手動指定してください。";
        }
        var offs = [false, "Off", 0], ok = false;
        for (i = 0; i < offs.length && !ok; i++) {
            try {
                om.setSettings({ "Output Audio": offs[i] });
                var cs = om.getSettings(GetSettingsFormat.STRING)["Output Audio"];
                if (String(cs).toLowerCase() == "off") ok = true;
            } catch (e4) {}
        }
        if (!ok) msg += "\n※ 音声出力のOFFを確認できませんでした（コンポに音声が無いため実質無音です）。";
        var outDir = app.project.file ? app.project.file.parent : Folder.desktop;
        om.file = new File(outDir.absoluteURI + "/" + OUT_NAME);

        comp.openInViewer();
        return msg;
    }

    app.beginUndoGroup("YT検索演出を生成");
    try {
        var m = build();
        alert("YT_Search_Effect を生成し、レンダーキューに追加しました。" + (m || ""));
    } catch (err) {
        alert("エラー: " + err.toString() + "\n行: " + err.line);
    }
    app.endUndoGroup();

})();
