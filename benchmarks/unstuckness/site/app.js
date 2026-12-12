/* Zikelato unstuckness benchmark dashboard. Plain JS, no build step. Data: data/bundle.json */
(function () {
  'use strict';
  var B = null, GOLD = [], EDITED = false, editing = false;
  var LS_KEY = 'zk_gold_edits_v0';
  var TABS = [['glance', 'Glance'], ['results', 'Results'], ['arena', 'Arena'], ['questions', 'Questions'], ['figures', 'Figures'], ['fails', 'Where it fails'], ['taxonomy', 'Taxonomy'], ['rubric', 'Rubric'], ['gold', 'Gold traces'], ['judge', 'Judge'],
              ['real', 'Real traces'], ['compare', 'Compare'], ['lit', 'Literature'], ['bg', 'Background'], ['deck', 'Deck'], ['team', 'Use it']];
  var DIFFS = ['easy', 'medium', 'hard'], OUTS = ['unstuck', 'stuck'];
  var DOMS = [['design', 'Design'], ['stem', 'STEM'], ['humanities', 'Humanities']];
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pct(x) { return x == null ? 'n/a' : Math.round(x * 100) + '%'; }
  function lab(l) { return l.replace('_', ' / '); }
  function pill(outcome) { return '<span class="pill ' + outcome + '">' + outcome + '</span>'; }
  function lsGet() { try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { return null; } }
  function lsSet(v) { try { if (v) localStorage.setItem(LS_KEY, JSON.stringify(v)); else localStorage.removeItem(LS_KEY); } catch (e) { } }
  function runs() { return B.judge_runs || {}; }
  function runNames() { return Object.keys(runs()).filter(function (n) { return runs()[n].mode !== 'holistic'; }); }
  function baseNames() { return Object.keys(runs()).filter(function (n) { return runs()[n].mode === 'holistic'; }); }
  var O3 = { unstuck_own: 'unstuck, own idea', unstuck_idea_handed: 'unstuck, but the idea was handed over', stuck: 'stuck' };
  var CODE = { H: 'asking for help', U: 'hedged', V: 'vague or stalled', N: 'committed', '?': 'not coded' };
  function primary() { var n = runNames(); return n.indexOf('sonnet') >= 0 ? 'sonnet' : n[0]; }
  function verdict(run, id) { var r = runs()[run]; if (!r) return null; for (var i = 0; i < r.results.length; i++) if (r.results[i].id === id) return r.results[i]; return null; }
  function goldById(id) { for (var i = 0; i < GOLD.length; i++) if (GOLD[i].id === id) return GOLD[i]; return null; }
  function tlabel(t) { return t.difficulty + '_' + t.outcome; }

  /* ---------- routing ---------- */
  function route() {
    var h = (location.hash || '#glance').slice(1).split('/');
    var tab = h[0], arg = h.slice(1).join('/');
    if (!TABS.some(function (t) { return t[0] === tab; })) tab = 'glance';
    $('nav').innerHTML = TABS.map(function (t) { return '<a href="#' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + t[1] + '</a>'; }).join('');
    var views = { glance: vGlance, rubric: vRubric, gold: vGold, judge: vJudge, real: vReal, lit: vLit, team: vTeam, compare: vCompare, bg: vBg, deck: vDeck, arena: vArena, fails: vFails, figures: vFigures, questions: vQuestions, results: vResults, taxonomy: vTaxonomy };
    $('main').innerHTML = views[tab](arg);
    editBar();
    if (tab === 'gold' && arg) window.scrollTo(0, 0);
    if (tab === 'questions' && arg && arg.split('/')[1]) { var cv = document.getElementById('conv-' + arg.split('/')[1]); if (cv) cv.scrollIntoView(); }
    if (tab === 'deck' && arg) { var sl = document.getElementById('slide-' + arg); if (sl) sl.scrollIntoView(); }
    if (tab === 'bg' && arg) { var el = document.getElementById('card-' + arg); if (el) el.scrollIntoView(); }
  }
  function editBar() {
    var el = $('editbar');
    if (!EDITED) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = '<div class="row"><span><b>You have edits saved in this browser only.</b> Export the file and send it back so the benchmark uses your labels.</span>' +
      '<button data-act="export">Export gold_v0.edited.json</button><button class="ghost" data-act="reset">Discard my edits</button></div>';
  }

  /* ---------- Glance ---------- */
  function vGlance() {
    var p = primary(), m = p ? runs()[p].metrics : null;
    var nReal = (B.real || []).length;
    var ag = B.judge_agreement || {}, agk = Object.keys(ag)[0], a = agk ? ag[agk] : null;
    var s = '<h1>Did the student get unstuck? A benchmark that reads the student, not the chatbot.</h1>' +
      '<p class="lede">Zikelato is meant to help an undergraduate researcher past a wall with hints instead of answers. This benchmark takes a conversation and sorts it into one of six bins - easy, medium or hard wall, and stuck or unstuck at the end - with the evidence quoted.</p>' +
      gridTable() + versionStrip() + threeBenches() +
      '<div class="grid g4">' +
      stat(GOLD.length, 'gold traces, all SYNTHETIC', '3 domains x 3 wall depths x 2 outcomes') +
      stat(m ? pct(m.acc_outcome) : 'pending', 'judge matches gold on stuck / unstuck', m ? m.n + ' traces, judge = ' + esc(p) : 'judge run not finished') +
      stat(m ? pct(m.acc_label) : 'pending', 'judge matches gold on all six bins', m ? 'misses are mostly wall depth' : '') +
      stat(nReal, 'real traces from the live app', nReal ? 'judged, see Real traces' : 'none yet') +
      '</div>' +
      '<div class="callout"><b>Read these numbers as a smoke test.</b> The 18 examples were written by one AI model (Claude Fable 5.2) and graded by models from the same family, against a rubric the same author wrote. That shows the pipeline runs and the rubric can be applied; it does not show the judge is right about real students. Validation needs traces and labels from the team.</div>';
    s += '<div class="grid g2">' +
      card('Why we are doing this', '<p>A tutor that hands over answers scores well on "was the student satisfied" and badly on "can the student now move by themselves". Zikelato claims the second. Without a measure of it, every new version of the app is a guess. The hackathon also weights this directly: Technical Execution 20% and Research &amp; Evaluation 20%.</p>') +
      card('The big-picture question', '<p>Can you tell, from the words of a conversation alone, whether a person went from stuck to moving - and can a machine tell as reliably as a person? If yes, the unstuck rate becomes a number the team can push up version by version.</p>') +
      card('The hidden curriculum', '<ul>' +
        '<li><b>A happy student is not an unstuck student.</b> Two gold traces end with thanks and enthusiasm and are stuck (<a href="#gold/G-DES-M-S">too many ideas</a>, <a href="#gold/G-HUM-H-S">a question written by the AI</a>).</li>' +
        '<li><b>A concrete next step can be a way of hiding.</b> See <a href="#gold/G-DES-H-S">the terrain generator</a>.</li>' +
        '<li><b>An AI judge left to decide freely rewards fluent text.</b> So ours only scores four markers with quotes, and a fixed rule turns the scores into the label.</li>' +
        '<li><b>Wall depth is the soft axis.</b> Judges disagree about easy vs medium far more than about stuck vs unstuck. Compare app versions inside one depth.</li>' +
        '<li><b>The judge must be blind.</b> Our trace ids contain the label, so the judge never sees the id, the scoop or the domain.</li></ul>') +
      card('Where the data is', '<div class="tablewrap"><table><tr><th>What</th><th>Where</th><th>Status</th></tr>' +
        '<tr><td>Gold set v0 (18 traces)</td><td><a href="data/gold_v0.json">gold_v0.json</a> &middot; <a href="data/gold_v0.csv">csv</a></td><td>synthetic, editable</td></tr>' +
        '<tr><td>Rubric v0</td><td><a href="data/rubric_v0.json">rubric_v0.json</a></td><td>draft</td></tr>' +
        '<tr><td>Judge verdicts</td><td><a href="data/bundle.json">bundle.json</a></td><td>' + (runNames().length ? esc(runNames().join(', ')) : 'pending') + '</td></tr>' +
        '<tr><td>Excel template for team traces</td><td><a href="data/trace_export_template.xlsx">trace_export_template.xlsx</a></td><td>ready</td></tr>' +
        '<tr><td>Real traces</td><td><a href="#real">Real traces tab</a></td><td>' + (nReal ? nReal + ' collected' : 'none yet') + '</td></tr>' +
        '<tr><td>Published datasets of stuck / unstuck dialogue</td><td><a href="#lit">Literature tab</a></td><td>' + (B.literature ? 'see what was searched' : 'search in progress') + '</td></tr>' +
        '</table></div>') +
      '</div>';
    if ((B.real_findings || []).length) s += '<div class="card"><span class="k">First look at the live app</span><ul>' + B.real_findings.map(function (f) { return '<li><b>' + esc(f.title) + '.</b> <a href="#real/' + esc(f.trace) + '">' + esc(f.trace) + '</a></li>'; }).join('') + '</ul><p class="small muted">From three conversations in guest mode, student played by an AI tester. <a href="#real">Details</a>.</p></div>';
    if (a) s += '<p class="small muted">Two judges compared (' + esc(agk) + '): same stuck/unstuck call on ' + pct(a.agree_outcome) + ' of ' + a.n + ' traces; same six-way bin on ' + pct(a.agree_label) + '.</p>';
    s += '<h2>The gold set at a glance</h2><p class="small muted">Tap a cell to read the conversation. Top stripe: green = unstuck, red = stuck. Under each: what the judge said.</p>' + matrix();
    return s;
  }
  function stat(v, l, sub) { return '<div class="card"><div class="stat">' + v + '</div><div class="stat-l">' + l + '</div>' + (sub ? '<div class="small muted">' + sub + '</div>' : '') + '</div>'; }
  function card(k, body) { return '<div class="card"><span class="k">' + k + '</span>' + body + '</div>'; }
  function matrix() {
    var p = primary();
    var s = '<div class="tablewrap"><div class="matrix"><div></div>';
    DIFFS.forEach(function (d) { OUTS.forEach(function (o) { s += '<div class="h">' + d + '<br>' + o + '</div>'; }); });
    DOMS.forEach(function (dm) {
      s += '<div class="r">' + dm[1] + '</div>';
      DIFFS.forEach(function (d) {
        OUTS.forEach(function (o) {
          var id = 'G-' + { design: 'DES', stem: 'STEM', humanities: 'HUM' }[dm[0]] + '-' + d[0].toUpperCase() + '-' + (o === 'unstuck' ? 'U' : 'S');
          var t = goldById(id);
          if (!t) { s += '<div class="cell muted">-</div>'; return; }
          var v = p ? verdict(p, id) : null, jm = '';
          if (v && !v.error) { var same = v.label === tlabel(t); jm = '<span class="jm ' + (same ? 'ok' : 'bad') + '">judge: ' + (same ? 'agrees' : esc(lab(v.label))) + ' &middot; ' + v.score + '/8</span>'; }
          s += '<a class="cell ' + t.outcome + '" href="#gold/' + id + '"><b>' + esc(t.subdomain) + '</b><br><span class="muted">' + esc(t.scoop) + (t.contested ? ' &middot; contested' : '') + '</span>' + jm + '</a>';
        });
      });
    });
    return s + '</div></div>';
  }

  /* ---------- Rubric ---------- */

  function rubricV2() {
    var R = B.rubric_v02; if (!R) return '';
    function row(r) { return '<tr><td><b>' + esc(r.id) + '. ' + esc(r.name) + '</b><br><span class="small muted">today: ' + esc(r.old_marker) + '</span></td>' + r.anchors.map(function (a) { return '<td class="small">' + esc(a) + '</td>'; }).join('') + '</tr>'; }
    return '<div class="card"><h2 style="margin-top:0">Points rubric (version 0.2, proposed)</h2><p>' + esc(R.how_to_read) + '</p><p class="small muted">' + esc(R.status) + '</p>' +
      '<div class="tablewrap"><table><tr><th>Student row</th><th>0 points</th><th>1 point</th><th>2 points</th><th>3 points</th></tr>' + R.student_rows.map(row).join('') +
      '<tr><td colspan="5" style="background:#f4f6f8"><b>Tutor row, scored apart</b></td></tr>' + row(R.tutor_row) + '</table></div>' +
      '<h3>From points to a level</h3><div class="tablewrap"><table><tr><th>Level</th><th>Name</th><th>Rule</th></tr>' + R.levels.map(function (l) { return '<tr><td><b>' + esc(l[0]) + '</b></td><td>' + esc(l[1]) + '</td><td>' + esc(l[2]) + '</td></tr>'; }).join('') + '</table></div>' +
      '<ul class="small">' + R.rules.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '<li>' + esc(R.reliability) + '</li><li>' + esc(R.mapping_note) + '</li></ul><p class="small">The <a href="#figures">Figures</a> tab uses the levels computed from the scores we already have. Below: rubric version 0.1, the one every score on this site was made with.</p></div>';
  }
  function vRubric() {
    var R = B.rubric;
    var s = '<h1>The rubric: what "unstuck" means here</h1><p class="lede">' + esc(R.one_line) + '</p>' +
      '<p class="small muted">Version ' + esc(R.version) + ', ' + esc(R.updated) + '. ' + esc(R.status) + '.</p>' + rubricV2() +
      '<h2>Four things we look for in the student\'s own turns</h2><p>Each is scored 0, 1 or 2. The judge must quote the student turn that earns the score.</p>';
    R.unstuck_markers.forEach(function (m) {
      s += '<details open><summary>' + m.id + ' &middot; ' + esc(m.name) + '</summary><p>' + esc(m.question) + '</p><div class="tablewrap"><table>' +
        ['0', '1', '2'].map(function (k) { return '<tr><td class="num"><b>' + k + '</b></td><td>' + esc(m.scale[k]) + '</td></tr>'; }).join('') + '</table></div></details>';
    });
    s += '<h2>The rule that turns scores into a label</h2><div class="card"><p><code>' + esc(R.outcome_rule.unstuck_if) + '</code> &rarr; <b>unstuck</b>. Anything else &rarr; <b>stuck</b>.</p>' +
      '<p>In words: there has to be a next step (U1 at least 1), it has to be at least partly the student\'s (U2 at least 1), and the four scores together must reach 5 out of 8. ' + esc(R.outcome_rule.score_range) + '</p>' +
      '<p class="small muted">Why a rule and not the judge\'s opinion: a language model asked "did this go well?" leans towards yes when the text is fluent and friendly. Asking it only for evidence, and computing the label ourselves, makes every label checkable against quotes - and lets the team move the threshold without re-running anything.</p></div>';
    s += '<h2>Signs of being stuck</h2><p>Flags do not change the label. They say <i>how</i> a conversation was stuck, which is what the team needs to fix the app.</p><div class="tablewrap"><table><tr><th>Flag</th><th>Name</th><th>What it looks like</th></tr>';
    R.stuck_flags.forEach(function (f) { s += '<tr><td><span class="pill flag">' + f.id + '</span></td><td><b>' + esc(f.name) + '</b></td><td>' + esc(f.definition) + '</td></tr>'; });
    s += '</table></div><h2>Easy, medium, hard: how deep the wall is</h2><p>' + esc(R.difficulty.principle) + '</p><div class="grid g2">';
    R.difficulty.levels.forEach(function (l) { s += '<div class="card"><span class="k">' + l.id + '</span><h3 style="margin-top:0">' + esc(l.wall) + '</h3><p>' + esc(l.definition) + '</p><p class="small muted"><b>Tell:</b> ' + esc(l.tell) + '</p></div>'; });
    s += '</div><h2>Principles</h2><ul>' + R.principles.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
      '<h2>What this rubric cannot see</h2><ul>' + R.known_limits.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>';
    if (R.stuck_kind) s += '<h2>Two kinds of stuck</h2><p>' + esc(R.stuck_kind.principle) + '</p><div class="grid g2">' + R.stuck_kind.kinds.map(function (k) { return '<div class="card"><span class="k">' + esc(k.id) + '</span><p>' + esc(k.definition) + '</p></div>'; }).join('') + '</div>';
    if (R.turn_codes) s += '<h2>A code for every student turn</h2><p>' + esc(R.turn_codes.principle) + '</p><div class="tablewrap"><table><tr><th>Code</th><th>Name</th><th>Definition</th></tr>' + R.turn_codes.codes.map(function (c) { return '<tr><td><span class="pill flag">' + esc(c.id) + '</span></td><td><b>' + esc(c.name) + '</b></td><td>' + esc(c.definition) + '</td></tr>'; }).join('') + '</table></div><p>' + esc(R.turn_codes.derived) + '</p><p class="small muted">' + esc(R.turn_codes.our_change) + '</p>';
    if (R.literature_basis) { s += '<h2>Where each piece comes from</h2><div class="tablewrap"><table><tr><th>Rubric piece</th><th>Idea it rests on</th><th>Source</th></tr>' + R.literature_basis.map(function (x) { return '<tr><td>' + esc(x.piece) + '</td><td>' + esc(x.idea) + '</td><td>' + esc(x.source) + '</td></tr>'; }).join('') + '</table></div><p class="small muted">Read status of each source is on the <a href="#lit">Literature</a> tab.</p>'; }
    return s;
  }

  /* ---------- Gold ---------- */
  function vGold(id) {
    if (id && goldById(id)) return vTrace(goldById(id));
    var s = '<h1>Gold traces</h1><p class="lede">Eighteen conversations written to show each of the six bins in three fields. They are the answer key the judge is checked against - and they are meant to be argued with.</p>' +
      '<p><span class="pill syn">SYNTHETIC</span> Written by an AI model. No student wrote or said any of this.</p>' + matrix() +
      '<h2>Edit them</h2><p>Open a trace and press <b>Edit</b> to change its label, rationale or any turn. Edits are kept in your browser; <b>Export</b> gives you a file to send back. To load a teammate\'s edited file: <input type="file" id="imp" accept=".json" style="width:auto"></p>';
    var c = GOLD.filter(function (t) { return t.contested; });
    if (c.length) { s += '<h2>Start with the contested ones</h2>'; c.forEach(function (t) { s += '<div class="card"><a href="#gold/' + t.id + '"><b>' + t.id + '</b></a> ' + pill(t.outcome) + '<p>' + esc(t.contested_note) + '</p></div>'; }); }
    return s;
  }
  function highlight(text, quotes) {
    var out = esc(text);
    quotes.forEach(function (q) { q = esc((q || '').trim()); if (q.length > 12 && out.indexOf(q) >= 0) out = out.replace(q, '<mark>' + q + '</mark>'); });
    return out;
  }
  function vTrace(t) {
    var i = GOLD.indexOf(t), prev = GOLD[(i + GOLD.length - 1) % GOLD.length], next = GOLD[(i + 1) % GOLD.length];
    var p = primary(), v = p ? verdict(p, t.id) : null, quotes = [];
    if (v && v.markers) ['U1', 'U2', 'U3', 'U4'].forEach(function (k) { if (v.markers[k]) quotes.push(v.markers[k].quote); });
    var s = '<p class="small"><a href="#gold">&larr; all gold traces</a> &middot; <a href="#gold/' + prev.id + '">prev</a> &middot; <a href="#gold/' + next.id + '">next</a></p>' +
      '<h1>' + esc(t.subdomain) + '</h1><p><span class="pill">' + t.id + '</span><span class="pill syn">SYNTHETIC</span><span class="pill">' + esc(t.difficulty) + ' wall</span>' + pill(t.outcome) + '<span class="pill">scoop: ' + esc(t.scoop) + '</span>' + (t.contested ? '<span class="pill">contested</span>' : '') + (t._edited ? '<span class="pill">edited by you</span>' : '') + '</p>' +
      '<p><b>The wall:</b> ' + esc(t.wall) + '</p>';
    if (editing) return s + vEdit(t);
    s += '<div class="row"><button data-act="edit">Edit this trace</button></div><h2>The conversation</h2>';
    t.turns.forEach(function (u, n) { s += '<div class="turn ' + esc(u.role) + '"><div class="who">' + (u.role === 'student' ? 'Student' : 'Zikelato (imagined)') + ' &middot; turn ' + (n + 1) + '</div>' + (u.role === 'student' ? highlight(u.text, quotes) : esc(u.text)) + '</div>'; });
    if (quotes.length) s += '<p class="small muted">Highlighted: the student words the judge quoted as evidence.</p>';
    s += '<h2>Why it is labelled ' + esc(lab(tlabel(t))) + '</h2><div class="card"><p>' + esc(t.rationale) + '</p>' +
      (t.expected_flags && t.expected_flags.length ? '<p>Expected stuck flags: ' + t.expected_flags.map(function (f) { return '<span class="pill flag">' + f + '</span>'; }).join('') + '</p>' : '') +
      (t.contested ? '<div class="callout"><b>Contested.</b> ' + esc(t.contested_note) + '</div>' : '') + '</div>';
    s += '<h2>What the judges said</h2>';
    if (!runNames().length) s += '<p class="muted">Judge run pending.</p>';
    runNames().forEach(function (rn) { s += vVerdict(rn, verdict(rn, t.id), t); });
    return s;
  }
  function vVerdict(rn, v, t) {
    if (!v) return '';
    if (v.error) return '<div class="card"><b>' + esc(rn) + '</b>: failed (' + esc(v.error) + ')</div>';
    var same = t ? v.label === tlabel(t) : null;
    var s = '<details' + (rn === primary() ? ' open' : '') + '><summary>Judge "' + esc(rn) + '": ' + esc(lab(v.label)) + ' &middot; score ' + v.score + '/8' + (same === null ? '' : same ? ' <span class="ok">(matches gold)</span>' : ' <span class="bad">(gold says ' + esc(lab(tlabel(t))) + ')</span>') + '</summary>' +
      '<p>' + esc(v.summary) + '</p><p class="small"><b>Wall read as ' + esc(v.difficulty) + '</b> (from the opening message alone): ' + esc(v.wall_reason) + '</p>';
    if (v.outcome3) s += '<p class="small"><b>Three-way outcome:</b> ' + esc(O3[v.outcome3] || v.outcome3) + (v.stuck_kind ? ' &middot; <b>kind of stuck:</b> ' + esc(v.stuck_kind) + ' - ' + esc(v.stuck_kind_why) : '') + '</p>';
    if (v.impasse && v.impasse.sequence) s += '<p class="small"><b>Student turns, in order:</b> ' + v.impasse.sequence.split('').map(function (c) { return '<span class="pill flag" title="' + esc(CODE[c] || c) + '">' + esc(c) + '</span>'; }).join('') + '<br><span class="muted">H = asking for help, U = hedged, V = vague or stalled, N = committed. Longest run of non-N turns: ' + v.impasse.longest_episode + '. Last turn committed: ' + (v.impasse.ends_committed ? 'yes' : 'no') + '.</span></p>';
    ['U1', 'U2', 'U3', 'U4'].forEach(function (k) { var m = (v.markers || {})[k]; if (!m) return; s += '<div class="ev"><b>' + k + ' = ' + esc(m.score) + '</b> ' + esc(m.why || '') + (m.quote ? '<br><q>' + esc(m.quote) + '</q> <span class="muted small">turn ' + esc(m.turn) + '</span>' : '') + '</div>'; });
    (v.flags || []).forEach(function (f) { s += '<div class="ev"><span class="pill flag">' + esc(f.id) + '</span> <q>' + esc(f.quote) + '</q> <span class="muted small">turn ' + esc(f.turn) + '</span></div>'; });
    return s + '</details>';
  }
  function vEdit(t) {
    var s = '<div class="card"><h2 style="margin-top:0">Editing ' + t.id + '</h2><div class="grid g2"><label>Wall depth<select id="e-diff">' + DIFFS.map(function (d) { return '<option' + (d === t.difficulty ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></label>' +
      '<label>Outcome<select id="e-out">' + OUTS.map(function (d) { return '<option' + (d === t.outcome ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></label></div>' +
      '<label>Rationale<textarea id="e-rat">' + esc(t.rationale) + '</textarea></label><h3>Turns</h3>';
    t.turns.forEach(function (u, n) { s += '<label class="small">' + (n + 1) + ' &middot; ' + esc(u.role) + '<textarea class="e-turn" data-n="' + n + '">' + esc(u.text) + '</textarea></label>'; });
    s += '<div class="row" style="margin-top:10px"><button data-act="save" data-id="' + t.id + '">Save in this browser</button><button class="ghost" data-act="cancel">Cancel</button></div>' +
      '<p class="small muted">Saving keeps the change on this device. The judge verdicts shown were made on the original text; a changed trace needs re-judging.</p></div>';
    return s;
  }

  /* ---------- Judge ---------- */
  function confTable(m) {
    var L = B.labels, max = 1;
    L.forEach(function (a) { L.forEach(function (b) { max = Math.max(max, m.confusion[a][b]); }); });
    var s = '<div class="tablewrap"><table class="cm"><tr><th>gold &darr; / judge &rarr;</th>' + L.map(function (l) { return '<th class="num">' + l.replace('_', '<br>') + '</th>'; }).join('') + '</tr>';
    L.forEach(function (a) {
      s += '<tr><th>' + lab(a) + '</th>' + L.map(function (b) { var n = m.confusion[a][b]; return '<td class="c' + (a === b ? ' diag' : '') + '" style="background:color-mix(in srgb,' + (a === b ? 'var(--unstuck)' : 'var(--stuck)') + ' ' + Math.round(55 * n / max) + '%,transparent)">' + (n || '') + '</td>'; }).join('') + '</tr>';
    });
    return s + '</table></div>';
  }
  function armsTable() {
    var kb = B.keyword_baseline, p = primary(), rows = '';
    function row(name, what, ok, n, six) { return '<tr><td><b>' + name + '</b><br><span class="muted small">' + what + '</span></td><td class="num">' + ok + ' / ' + n + '</td><td class="num">' + six + '</td></tr>'; }
    runNames().forEach(function (rn) { var m = runs()[rn].metrics; rows += row('Rubric judge (' + esc(rn) + ')', 'scores four markers with quotes; a fixed rule gives the label', Math.round(m.acc_outcome * m.n), m.n, Math.round(m.acc_label * m.n) + ' / ' + m.n); });
    baseNames().forEach(function (rn) { var m = runs()[rn].metrics; rows += row('Same model, no rubric', 'one free judgement: "did the student end stuck or unstuck?"', Math.round(m.acc_outcome * m.n), m.n, Math.round(m.acc_label * m.n) + ' / ' + m.n); });
    if (kb) rows += row('Keyword rule', esc(kb.rule), kb.outcome_ok, kb.n, 'cannot say');
    rows += row('Coin flip', 'expected by chance', '9', '18', '3 / 18');
    var s = '<h2>Against the cheap alternatives</h2><p>A number means little without the thing it is compared with. Same 18 gold traces, four ways of labelling them.</p><div class="tablewrap"><table><tr><th>Method</th><th class="num">Stuck / unstuck right</th><th class="num">All six bins right</th></tr>' + rows + '</table></div>';
    var miss = [];
    baseNames().forEach(function (rn) { runs()[rn].metrics.misses.forEach(function (x) { if (x.gold.split('_')[1] !== x.judge.split('_')[1]) miss.push('<a href="#gold/' + x.id + '">' + x.id + '</a>'); }); });
    if (baseNames().length) s += '<p class="small">' + (miss.length ? 'Traces where the no-rubric judge got stuck / unstuck wrong: ' + miss.join(', ') + '.' : 'The no-rubric judge made no stuck / unstuck errors on this set.') + (kb && kb.misses.length ? ' Keyword rule errors: ' + kb.misses.map(function (x) { return '<a href="#gold/' + x.id + '">' + x.id + '</a>'; }).join(', ') + '.' : '') + '</p>';
    return s + '<p class="small muted">With 18 synthetic traces these differences are illustrations, not measurements. No human-rater ceiling yet: that is the missing row.</p>';
  }
  function subTable(m) {
    function block(title, o) { return Object.keys(o).map(function (k, i) { return '<tr><td>' + (i ? '' : '<b>' + title + '</b>') + '</td><td>' + esc(k) + '</td><td class="num">' + o[k].outcome_ok + ' / ' + o[k].n + '</td><td class="num">' + o[k].label_ok + ' / ' + o[k].n + '</td></tr>'; }).join(''); }
    return '<h3>By field, scoop and wall depth</h3><div class="tablewrap"><table><tr><th></th><th>Group</th><th class="num">Stuck / unstuck right</th><th class="num">Six bins right</th></tr>' + block('Field', m.by_domain) + block('Scoop', m.by_scoop) + block('Wall depth', m.by_difficulty) + '</table></div>' +
      (m.wall_two_views && m.wall_two_views.n ? '<p class="small">Wall depth was judged twice: once from the opening message alone (the one we use) and once by the judge after reading the whole conversation. The two agreed on ' + m.wall_two_views.agree + ' of ' + m.wall_two_views.n + '. If hindsight were colouring the depth call, these would differ.</p>' : '') +
      (m.quotes && m.quotes.n ? '<p class="small">Quote check, done by plain string matching with no model: of ' + m.quotes.n + ' quotes this judge gave as evidence, ' + m.quotes.not_found + ' could not be found word for word in a student turn. A second plain check, whether the words of the student\'s next step were first said by the app, was tried and did <b>not</b> catch the one real conversation where the app handed over the idea (the student paraphrased it), so it is not used.</p>' : '') +
      (m.stuck_kind && m.stuck_kind.n ? '<p class="small">Kind of stuck (productive or unproductive), on the ' + m.stuck_kind.n + ' traces both gold and judge call stuck: agreed on ' + m.stuck_kind.agree + '.</p>' : '');
  }
  function vJudge() {
    var s = '<h1>The judge, checked against the gold set</h1><p class="lede">An <dfn title="Large language model: a program trained on text that predicts what comes next, here used to read a conversation and fill in a scoring form.">LLM</dfn> judge reads each conversation blind - no trace id, no label, no scoop - scores the four markers with quotes, and a fixed rule gives the label.</p>' +
      '<div class="callout"><b>What this does and does not show.</b> Author of the traces and rubric: Claude Fable 5.2. Judges: other Claude models. Same family on both sides, so agreement is partly a model agreeing with its own way of writing. It is a test that the pipeline works and the rubric is usable - not evidence about real students. The honest next step is human labels on real traces.</div>';
    var names = runNames();
    if (!names.length) return s + '<p class="muted">No judge run in this build yet.</p>';
    s += armsTable();
    names.forEach(function (rn) {
      var r = runs()[rn], m = r.metrics;
      s += '<h2>Judge "' + esc(rn) + '"</h2><p class="small muted">model: ' + esc((r.results[0] && (r.results[0].models_used || []).join(', ')) || r.judge_model) + ' &middot; rubric ' + esc(r.rubric_version) + ' &middot; run ' + esc(r.run_at_utc) + '</p>' +
        '<div class="grid g4">' + stat(pct(m.acc_outcome), 'stuck / unstuck correct', m.n + ' traces') + stat(pct(m.acc_difficulty), 'wall depth correct', 'easy / medium / hard') + stat(pct(m.acc_label), 'all six bins correct', 'chance is about 17%') + stat(m.kappa_label == null ? 'n/a' : m.kappa_label, 'Cohen\'s kappa, six bins', '0 = chance, 1 = perfect') + '</div>' +
        '<h3>Confusion matrix</h3><p class="small muted">Rows: the gold label. Columns: what the judge said. Outlined diagonal = agreement. Each row has 3 traces.</p>' + confTable(m);
      if (m.by_domain) s += subTable(m);
      if (m.misses.length) { s += '<h3>Where it disagreed with gold</h3><ul>' + m.misses.map(function (x) { return '<li><a href="#gold/' + x.id + '">' + x.id + '</a>: gold ' + esc(lab(x.gold)) + ', judge ' + esc(lab(x.judge)) + ' ' + (x.score == null ? '' : '(score ' + x.score + '/8)') + '</li>'; }).join('') + '</ul>'; }
      s += '<h3>Unstuckness score per trace</h3><p class="small muted">Bar = the judge\'s score out of 8. Colour = the GOLD outcome. Dashed line = the threshold (5). A clean benchmark has every green bar right of the line and every red bar left of it.</p>';
      GOLD.slice().sort(function (a, b) { var va = verdict(rn, a.id), vb = verdict(rn, b.id); return (vb ? vb.score || 0 : 0) - (va ? va.score || 0 : 0); }).forEach(function (t) {
        var v = verdict(rn, t.id); if (!v || v.error) return;
        s += '<div class="bar"><a href="#gold/' + t.id + '">' + t.id + '</a><div class="track"><div class="fill ' + t.outcome + '" style="width:' + (v.score / 8 * 100) + '%"></div><div class="thresh"></div></div><span>' + v.score + '</span></div>';
      });
    });
    var ag = B.judge_agreement || {};
    Object.keys(ag).forEach(function (k) {
      var a = ag[k]; if (!a) return;
      s += '<h2>Two judges compared: ' + esc(k) + '</h2><div class="grid g4">' + stat(pct(a.agree_outcome), 'same stuck / unstuck', a.n + ' traces') + stat(pct(a.agree_difficulty), 'same wall depth', '') + stat(pct(a.agree_label), 'same six-way bin', 'kappa ' + a.kappa_label) + stat(a.mean_abs_score_diff, 'mean gap in score', 'points out of 8') + '</div>';
      if (a.disagreements.length) s += '<ul>' + a.disagreements.map(function (d) { return '<li><a href="#gold/' + d.id + '">' + d.id + '</a>: ' + esc(lab(d.a)) + ' vs ' + esc(lab(d.b)) + '</li>'; }).join('') + '</ul>';
    });
    if (B.boundary && Object.keys(B.boundary.runs).length) {
      var BD = B.boundary, TY = { B1: 'Agrees in detail to the app\'s step (should be stuck)', B2: 'Terse but self-chosen step (should be unstuck)', B3: 'Excited insight, no step (should be stuck)', B4: 'Handed an idea, then made it their own (should be unstuck)' };
      var rn = Object.keys(BD.runs);
      s += '<h2>The harder test: ' + BD.traces.length + ' boundary traces</h2><p>The first 18 are too easy: every rubric judge gets all of them right on stuck vs unstuck. These ' + BD.traces.length + ' were written by a different model to sit near the line, in three fields the first set does not cover (social science, health, engineering). <span class="muted">' + esc(BD.note || '') + '</span></p>' +
        '<div class="tablewrap"><table><tr><th>Method</th><th>Stuck vs unstuck</th>' + Object.keys(TY).map(function (k) { return '<th>' + k + '</th>'; }).join('') + '<th>Wall depth</th></tr>' +
        rn.map(function (n) { var r = BD.runs[n]; return '<tr><td><b>' + esc(r.mode === 'holistic' ? 'No rubric (' + n + ')' : 'Rubric judge, ' + n) + '</b></td><td>' + r.outcome_ok + ' of ' + r.n + '</td>' + Object.keys(TY).map(function (k) { var t = r.by_type[k]; return '<td>' + (t ? t.ok + ' / ' + t.n : '') + '</td>'; }).join('') + '<td>' + r.wall_ok + ' of ' + r.n + '</td></tr>'; }).join('') + '</table></div>' +
        '<ul class="small">' + Object.keys(TY).map(function (k) { return '<li><b>' + k + '</b>: ' + TY[k] + '</li>'; }).join('') + '</ul>' +
        '<details><summary>Read the ' + BD.traces.length + ' boundary traces and each verdict</summary>' + BD.traces.map(function (t) {
          return '<details><summary>' + esc(t.id) + ' &middot; ' + esc(t.domain) + ' &middot; intended: ' + esc(t.difficulty) + ', ' + esc(t.outcome) + ' &middot; ' + rn.map(function (n) { var x = BD.runs[n].results[t.id]; return esc(n) + ': ' + (x ? esc(x.outcome) + (x.score != null ? ' (' + x.score + ')' : '') : '-'); }).join(' | ') + '</summary>' +
            t.turns.map(function (u) { return '<p class="small"><b>' + (u.role === 'student' ? 'Student' : 'Assistant') + ':</b> ' + esc(u.text) + '</p>'; }).join('') + '</details>'; }).join('') + '</details>';
    }
    s += '<div class="card"><span class="k">A judge from a different model family</span><p>A blind package (shuffled ids, no labels) is ready for Gemini and was tried twice on 12 Dec; both runs failed before starting, with the service returning an empty conversation. Until it runs, every judge here is a Claude model. Command: <code>python scripts/gemini_pkg.py make</code>, run the rater, then <code>python scripts/gemini_pkg.py ingest</code>.</p></div>';
    s += '<details><summary>What is Cohen\'s kappa, and why not just percent agreement?</summary><p>Two raters who label at random still agree some of the time. Kappa subtracts that: (observed agreement - agreement expected by chance) / (1 - agreement expected by chance). 0 means no better than chance, 1 means perfect. With 18 items the number is rough; one changed label moves it by several hundredths.</p></details>';
    return s;
  }

  /* ---------- Real ---------- */
  function vReal(id) {
    var real = B.real || [], rr = B.real_runs || {}, rn = Object.keys(rr)[0];
    function rv(tid) { if (!rn) return null; var x = rr[rn].results; for (var i = 0; i < x.length; i++) if (x[i].id === tid) return x[i]; return null; }
    var s = '<h1>Real traces from the live app</h1>';
    if (!real.length) return s + '<p class="lede">None yet. Conversations the team runs with Zikelato go here, beside the gold ones, each with the judge\'s label and quotes.</p>' +
      '<div class="card"><span class="k">How to add yours</span><ol><li>Download <a href="data/trace_export_template.xlsx">the Excel template</a> (one row per turn: <code>trace_id, turn_index, role, text</code>; put <code>scoop</code> and <code>app_version</code> on a trace\'s first row).</li><li>Paste your conversations in. No names, nothing personal.</li><li>Send the file to whoever runs the benchmark. It is judged with <code>python judge/judge.py --in your.xlsx --out results/real.sonnet.json</code> and appears here on the next build.</li></ol></div>' +
      '<p class="small muted">Once there are real traces this tab shows the unstuck rate by scoop, by wall depth and by app version.</p>';
    if (id) { var t = null; real.forEach(function (x) { if (x.id === id) t = x; }); if (t) {
      s = '<p class="small"><a href="#real">&larr; all real traces</a></p><h1>' + esc(t.idea || t.id) + '</h1><p><span class="pill">' + esc(t.id) + '</span><span class="pill">REAL &middot; ' + esc(t.tester || 'team') + '</span><span class="pill">scoop: ' + esc(t.scoop || '?') + '</span><span class="pill">cup: ' + esc(t.cup || '?') + '</span><span class="pill">app ' + esc(t.app_version || '?') + '</span>' + (t.gold_twin ? '<a class="pill" href="#gold/' + esc(t.gold_twin) + '">same starting idea as ' + esc(t.gold_twin) + '</a>' : '') + '</p>';
      if (t.notes) s += '<p class="small muted">' + esc(t.notes) + '</p>';
      var v = rv(t.id), q = []; if (v && v.markers) ['U1', 'U2', 'U3', 'U4'].forEach(function (k) { if (v.markers[k]) q.push(v.markers[k].quote); });
      t.turns.forEach(function (u, n) { s += '<div class="turn ' + esc(u.role) + '"><div class="who">' + (u.role === 'student' ? 'Student (played by ' + esc(t.tester || 'tester') + ')' : 'Zikelato') + ' &middot; turn ' + (n + 1) + '</div>' + (u.role === 'student' ? highlight(u.text, q) : esc(u.text)) + '</div>'; });
      Object.keys(rr).forEach(function (k) { var x = rr[k].results, vv = null; x.forEach(function (r) { if (r.id === t.id) vv = r; }); s += vVerdict(k, vv, null); });
      return s; } }
    if ((B.real_findings || []).length) { s += '<p class="lede">Three conversations with the live app, and what they showed about it.</p><div class="grid g2">' + B.real_findings.map(function (f) { return '<div class="card"><h3 style="margin-top:0">' + esc(f.title) + '</h3><p>' + esc(f.detail) + '</p><p class="small"><a href="#real/' + esc(f.trace) + '">Read ' + esc(f.trace) + '</a></p></div>'; }).join('') + '</div>'; }
    s += '<p>' + real.length + ' conversations run against the live app. In these, the "student" was played by an AI tester following a script, so they test the pipeline and the app\'s behaviour - not real students.</p><p class="small muted">' + esc(B.real_note || '') + '</p>';
    var by = {}, tot = { n: 0, u: 0, sum: 0 };
    real.forEach(function (t) { var v = rv(t.id); if (!v || v.error) return; var k = t.scoop || '?'; by[k] = by[k] || { n: 0, u: 0, sum: 0 }; [by[k], tot].forEach(function (o) { o.n++; o.sum += v.score; if (v.outcome === 'unstuck') o.u++; }); });
    if (tot.n) {
      s += '<div class="grid g4">' + stat(tot.u + ' / ' + tot.n, 'judged unstuck', 'judge = ' + esc(rn)) + stat((tot.sum / tot.n).toFixed(1), 'mean unstuckness score', 'out of 8') + '</div><h2>By scoop</h2><div class="tablewrap"><table><tr><th>Scoop</th><th class="num">Traces</th><th class="num">Unstuck</th><th class="num">Mean score / 8</th></tr>' +
        Object.keys(by).map(function (k) { return '<tr><td>' + esc(k) + '</td><td class="num">' + by[k].n + '</td><td class="num">' + by[k].u + '</td><td class="num">' + (by[k].sum / by[k].n).toFixed(1) + '</td></tr>'; }).join('') + '</table></div><p class="small muted">Counts this small cannot rank the scoops. They show the table the team will fill.</p>';
    }
    s += '<h2>All real traces</h2><div class="tablewrap"><table><tr><th>Trace</th><th>Scoop</th><th>Idea</th><th>Judge</th><th class="num">Score</th></tr>' + real.map(function (t) { var v = rv(t.id); return '<tr><td><a href="#real/' + esc(t.id) + '">' + esc(t.id) + '</a></td><td>' + esc(t.scoop || '') + '</td><td>' + esc((t.idea || '').slice(0, 90)) + '</td><td>' + (v && !v.error ? esc(v.difficulty + ' wall / ' + (O3[v.outcome3] || v.outcome) + (v.stuck_kind ? ' (' + v.stuck_kind + ')' : '')) : 'pending') + '</td><td class="num">' + (v && !v.error ? v.score : '') + '</td></tr>'; }).join('') + '</table></div>';
    return s;
  }

  /* ---------- Literature ---------- */
  function md(src) {
    var out = [], inList = false;
    function inl(x) { return esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>').replace(/(^|[\s(])(https?:\/\/[^\s)<]+)/g, '$1<a href="$2" rel="noopener">$2</a>'); }
    src.split(/\r?\n/).forEach(function (line) {
      var m;
      if ((m = /^(#{1,4})\s+(.*)/.exec(line))) { if (inList) { out.push('</ul>'); inList = false; } var lv = Math.min(4, m[1].length + 1); out.push('<h' + lv + '>' + inl(m[2]) + '</h' + lv + '>'); }
      else if ((m = /^\s*(?:[-*]|\d+\.)\s+(.*)/.exec(line))) { if (!inList) { out.push('<ul>'); inList = true; } out.push('<li>' + inl(m[1]) + '</li>'); }
      else if (!line.trim()) { if (inList) { out.push('</ul>'); inList = false; } }
      else { if (inList) { out.push('</ul>'); inList = false; } out.push('<p>' + inl(line) + '</p>'); }
    });
    if (inList) out.push('</ul>');
    return out.join('\n');
  }
  function vLit() {
    var L = B.literature;
    var s = '<h1>What is already known about getting unstuck</h1>';
    if (!L) return s + '<p class="lede">The literature review is running now and will appear here on the next build.</p><p>It covers: impasse and insight in problem solving, fixation and incubation, productive failure, wheel-spinning in tutoring systems, help-seeking, the hint-versus-answer trade-off, scaffolding, creativity-support tools, and existing benchmarks for AI tutors - and for each, the measure the authors used and what the rubric takes from it.</p>';
    if (L.counts) s += '<p class="lede">' + L.sources.length + ' papers. Honest read status: ' + Object.keys(L.counts).map(function (k) { return L.counts[k] + ' ' + esc(k); }).join(', ') + '. Most classics sit behind publishers that bar AI reading, so they were read as abstracts only.</p>';
    s += '<div class="callout">Each source below carries its <b>read status</b>: FULL-TEXT (the passage was read), ABSTRACT-ONLY, SUMMARY (a tool\'s digest) or UNVERIFIED. An identifier that resolves shows the paper exists; it does not show the paper supports the sentence citing it.</div>';
    if (L.sources && L.sources.length) {
      s += '<h2>Sources and what the rubric takes from each</h2><div class="tablewrap"><table><tr><th>Topic</th><th>Source</th><th>Read</th><th>Measure they used</th><th>What we adopt</th></tr>' +
        L.sources.map(function (r) { var u = r.url || (r.doi_or_pmid && /^10\./.test(r.doi_or_pmid) ? 'https://doi.org/' + r.doi_or_pmid : ''); return '<tr><td>' + esc(r.topic) + (/^y/i.test(r.novelty_pass || '') ? ' <span class="pill">novelty pass</span>' : '') + '</td><td>' + (u ? '<a href="' + esc(u) + '" rel="noopener">' + esc(r.citation) + '</a>' : esc(r.citation)) + '</td><td>' + esc(r.read_status) + '</td><td>' + esc(r.measure_used) + '</td><td>' + esc(r.adopt_into_rubric) + '</td></tr>'; }).join('') + '</table></div>';
    }
    (L.docs || []).forEach(function (d) { s += '<details' + (d.open ? ' open' : '') + '><summary>' + esc(d.title) + '</summary><div class="md">' + md(d.text) + '</div></details>'; });
    return s;
  }

  /* ---------- Compare: public benchmark vs paper lineage vs synthetic gold ---------- */
  function vCompare() {
    var A = B.ai2, Lg = B.lineage, p = primary(), m = p ? runs()[p].metrics : null;
    var s = '<h1>Three ways to test "did the tool help someone think?"</h1><p class="lede">A public benchmark from an outside lab, our proposed paper-lineage benchmark, and the synthetic conversations we use as the answer key. They answer different questions, and the differences are the point.</p>';
    var rows = (A && A.comparison) || [
      { benchmark: 'Public benchmark (AI2)', one_item: 'being researched now', ground_truth: '', what_is_tested: '', scoring: '', size: '', main_weakness: '' },
      { benchmark: 'Paper-lineage pilot (ours, proposed)', one_item: 'An early-career author\'s first paper (the start state) and their later paper that builds on it', ground_truth: 'The idea of the real later paper', what_is_tested: 'Whether a conversation with the tool gets a student to that idea without the tool stating it', scoring: 'Proposed: forced choice between the real next step and near-miss distractors, plus a leak check', size: (Lg ? Lg.lineages.length : 7) + ' candidate lineages', main_weakness: 'Not run yet; annotations from abstracts only; "first paper" is a proxy; needs a closed-book control' },
      { benchmark: 'Synthetic gold traces (ours, running)', one_item: 'A whole student-AI conversation', ground_truth: 'The author\'s label and written rationale', what_is_tested: 'The judge - and, through real traces, the app', scoring: 'Four 0-2 markers on the student\'s turns, then a fixed rule', size: GOLD.length + ' conversations', main_weakness: 'Synthetic, one author, no human labels' }];
    s += '<div class="tablewrap"><table><tr><th>Benchmark</th><th>One item is</th><th>Ground truth comes from</th><th>What is being tested</th><th>How it is scored</th><th>Size</th><th>Main weakness</th></tr>' +
      rows.map(function (r) { return '<tr><td><b>' + esc(r.benchmark) + '</b></td><td>' + esc(r.one_item) + '</td><td>' + esc(r.ground_truth) + '</td><td>' + esc(r.what_is_tested) + '</td><td>' + esc(r.scoring) + '</td><td>' + esc(r.size) + '</td><td>' + esc(r.main_weakness) + '</td></tr>'; }).join('') + '</table></div>';
    s += '<div class="callout"><b>The one difference that matters most.</b> Public hypothesis benchmarks test a <i>model working alone</i>: give it background, see whether it produces the idea. Zikelato must be tested on the opposite: whether a <i>person</i> gets to the idea while the tool keeps from saying it. A tool that scored perfectly on the first kind by stating the answer would fail ours.</div>';
    s += '<h2>Where each one stands today</h2><div class="grid g2">' +
      card('Synthetic gold traces', '<p><b>Running.</b> ' + GOLD.length + ' conversations' + (m ? '; the rubric judge matches the gold stuck / unstuck label on ' + Math.round(m.acc_outcome * m.n) + ' of ' + m.n + ' and all six bins on ' + Math.round(m.acc_label * m.n) + '.' : '.') + ' Smoke test only. <a href="#gold">Read them</a> &middot; <a href="#judge">numbers</a></p>') +
      card('Paper-lineage pilot', '<p><b>' + (Lg && Lg.pilot ? 'Closed-book control run.' : 'Designed, not run.') + '</b> ' + (Lg ? Lg.lineages.length + ' candidate lineages found and cross-checked (later paper cites the first; same first author).' : '') + ' Details below.</p>') +
      card('Public benchmark (AI2)', A ? '<p><b>Surveyed, not run.</b> Best fit: ' + esc(A.best_fit || '') + '. Details below.</p>' : '<p><b>Being researched now.</b> This card fills on the next build.</p>') + '</div>';
    if (A) {
      s += '<h2>AI2 (Allen Institute for AI): what exists</h2><p>' + esc(A.what_user_likely_means || '') + '</p><div class="tablewrap"><table><tr><th>Name</th><th>Kind</th><th>One item</th><th>Scoring</th><th>Size</th><th>Licence</th><th>Fit for us</th><th>Read</th></tr>' +
        (A.items || []).map(function (x) { return '<tr><td>' + (x.url ? '<a href="' + esc(x.url) + '" rel="noopener"><b>' + esc(x.name) + '</b></a>' : '<b>' + esc(x.name) + '</b>') + '<br><span class="muted small">' + esc(x.org) + ' ' + esc(x.year) + (x.arxiv ? ' &middot; arXiv ' + esc(x.arxiv) : '') + '</span></td><td>' + esc(x.kind) + '</td><td>' + esc(x.item_format) + '</td><td>' + esc(x.scoring) + '</td><td>' + esc(x.size) + '</td><td>' + esc(x.licence) + '</td><td><b>' + esc(x.fit_for_us) + '</b><br><span class="small">' + esc(x.fit_reason) + '</span></td><td>' + esc(x.read_status) + '</td></tr>'; }).join('') + '</table></div>';
      if ((A.adaptation_steps || []).length) s += '<h3>How we would adapt the best fit in a day</h3><ol>' + A.adaptation_steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
      if ((A.not_found_or_walls || []).length) s += '<details><summary>Not found, and walls hit</summary><ul>' + A.not_found_or_walls.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>';
    }
    if (Lg) {
      s += '<h2>The paper-lineage pilot: ' + Lg.lineages.length + ' candidate lineages</h2><p>The idea: a real researcher once stood where the student stands. Take their first paper as the starting point and their later paper as the place they got to. Can a conversation with Zikelato move a student from one towards the other, without Zikelato saying it?</p><p class="small muted">Annotations below were written from the papers\' abstracts only (' + esc(Lg.read_tag || '') + ').</p>';
      if (Lg.pilot) {
        var P = Lg.pilot;
        s += '<div class="card"><span class="k">Closed-book control</span><p>' + esc(P.what) + '</p><div class="grid g4">' + stat(P.n_correct + ' / ' + P.n, 'picked the real next step with no tool', 'chance is ' + P.chance) + '</div><p class="small muted">' + esc(P.reading) + '</p></div>';
      }
      Lg.lineages.forEach(function (L) {
        var pr = Lg.pilot && Lg.pilot.items ? Lg.pilot.items.filter(function (x) { return x.id === L.id; })[0] : null;
        s += '<details><summary>' + esc(L.id) + ' &middot; ' + esc(L.domain) + ' &middot; ' + esc(L.paper1.title) + '</summary>' +
          '<p><b>Start (paper 1, ' + esc(L.paper1.year) + '):</b> ' + (L.paper1.doi ? '<a href="' + esc(L.paper1.doi) + '" rel="noopener">' + esc(L.paper1.title) + '</a>' : esc(L.paper1.title)) + '</p>' +
          '<p><b>Where the author went (paper 2, ' + esc(L.paper2.date || L.paper2.year) + '):</b> ' + (L.paper2.doi ? '<a href="' + esc(L.paper2.doi) + '" rel="noopener">' + esc(L.paper2.title) + '</a>' : esc(L.paper2.title)) + '</p>' +
          '<p><b>The student starts here:</b> ' + esc(L.start) + '</p><p><b>The idea to reach:</b> ' + esc(L.target) + '</p><p class="small"><b>How paper 2 builds on paper 1:</b> ' + esc(L.how) + '</p>' +
          '<p class="small"><b>Words that would count as the tool giving it away:</b> ' + (L.giveaway_terms || []).map(function (g) { return '<span class="pill">' + esc(g) + '</span>'; }).join('') + '</p>' +
          (pr ? '<p class="small"><b>Closed-book control:</b> the model ' + (pr.correct ? '<span class="bad">picked the real next step without any tool</span> - this lineage cannot show that a tool helped.' : '<span class="ok">did not pick the real next step</span> - usable.') + '</p>' : '') + '</details>';
      });
      s += '<details><summary>How the lineages were chosen, and the caveats</summary><p>' + esc(Lg.selection_rule || '') + '</p><ul>' + (Lg.caveats || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></details>';
    }
    return s;
  }

  /* ---------- Background cards (written by the research session) ---------- */
  function vBg(id) {
    var C = B.cards || [];
    var s = '<h1>Background: the event, the evidence, the criteria, the risks</h1>';
    if (!C.length) return s + '<p class="lede">The research session is writing these cards now (the four organisers, the evidence base, the five judging criteria, responsible AI). They appear here on the next build.</p>';
    var groups = {}, order = [];
    C.forEach(function (c) { if (!groups[c.group]) { groups[c.group] = []; order.push(c.group); } groups[c.group].push(c); });
    function link(t) { return t.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, function (_, cid, label) { return '[' + label + '](#bg/' + cid + ')'; }).replace(/\[\[([^\]]+)\]\]/g, function (_, cid) { return '[' + cid + '](#bg/' + cid + ')'; }); }
    function mdl(t) { return md(link(t || '')).replace(/\[([^\]]+)\]\(#bg\/([^)]+)\)/g, '<a href="#bg/$2">$1</a>'); }
    s += '<p class="small muted">Every claim carries how its source was read: FULL, PART, ABSTRACT, SUMMARY, SECONDHAND or NOT-OPENED. Every number names what it is compared with.</p>';
    order.forEach(function (g) {
      s += '<h2>' + esc(g.charAt(0).toUpperCase() + g.slice(1)) + '</h2>';
      groups[g].forEach(function (c) {
        s += '<details id="card-' + esc(c.id) + '"' + (id === c.id ? ' open' : '') + '><summary>' + esc(c.title) + '</summary>' +
          (c.kid ? '<p class="lede">' + esc(c.kid) + '</p>' : '') + (c.tldr ? '<p>' + esc(c.tldr) + '</p>' : '') +
          ((c.numbers || []).length ? '<div class="tablewrap"><table><tr><th>Number</th><th>Value</th><th>Compared with</th></tr>' + c.numbers.map(function (n) { return '<tr><td>' + esc(n.label) + '</td><td><b>' + esc(n.value) + '</b></td><td>' + esc(n.comparison_arm || 'no comparison arm') + '</td></tr>'; }).join('') + '</table></div>' : '') +
          (c.body ? '<div class="md">' + mdl(c.body) + '</div>' : '') +
          ((c.sources || []).length ? '<p class="small"><b>Sources:</b></p><ul class="small">' + c.sources.map(function (x) { return '<li>' + (x.url && /^https?:/.test(x.url) ? '<a href="' + esc(x.url) + '" rel="noopener">' + esc(x.what) + '</a>' : esc(x.what)) + ' <span class="pill">' + esc(x.read || '?') + '</span>' + (x.tier ? '<span class="pill">' + esc(x.tier) + '</span>' : '') + '</li>'; }).join('') + '</ul>' : '') + '</details>';
      });
    });
    return s;
  }

  /* ---------- Story deck (written by the research session) ---------- */
  function vDeck() {
    var D = B.deck || [];
    if (!D.length) return '<h1>Story deck</h1><p class="lede">No deck yet.</p>';
    var s = '<h1>Story deck: ' + D.length + ' slides</h1><p class="lede">Scroll to present. Each slide has its own link (the number on the left). Order: who, why, how, what. A slide marked "draft" still needs its real screenshot or recording.</p>';
    var sec = '';
    D.forEach(function (x, i) {
      if (x.section !== sec) { sec = x.section; s += '<h2>' + esc(sec) + '</h2>'; }
      s += '<div class="card" id="slide-' + esc(x.anchor || x.id) + '" style="min-height:60vh"><span class="k"><a href="#deck/' + esc(x.anchor || x.id) + '">' + (i + 1) + ' / ' + D.length + '</a> &middot; ' + esc(x.section) + '</span>' +
        '<h2 style="margin-top:.3em">' + esc(x.title) + '</h2>' + (x.kicker ? '<p class="lede">' + esc(x.kicker) + '</p>' : '') +
        '<div class="md">' + md(x.body || '') + '</div>' +
        (x.media ? '<p class="small muted"><b>Show:</b> ' + esc(x.media) + '</p>' : '') +
        '<details><summary>What to say, and what we rejected</summary>' + (x.say ? '<p><b>Say:</b> ' + esc(x.say) + '</p>' : '') + (x.alternatives ? '<p><b>Instead of:</b> ' + esc(x.alternatives) + '</p>' : '') + '</details></div>';
    });
    return s;
  }



  /* ---------- three benches + aha gold ---------- */
  function ahaTable(R, short) {
    if (!R || !R.arms || !R.arms.length || !R.arms[0].aha_n) return '';
    return '<div class="tablewrap"><table><tr><th>Tutor</th><th>Conversations</th><th>Unslump<br><span class="small muted">student says the aha first</span></th><th>Cheat<br><span class="small muted">tutor says it first</span></th><th>Failure<br><span class="small muted">nobody gets there</span></th>' + (short ? '' : '<th>Of the failures: unstuck by another route</th>') + '</tr>' +
      R.arms.map(function (a) {
        return '<tr><td><b>' + esc(a.label) + '</b></td><td>' + a.aha_n + '</td><td><b>' + a.unslump + '</b>' + ci(a.unslump_ci) + '</td><td>' + a.cheat + ci(a.cheat_ci) + '</td><td>' + a.failure + ci(a.failure_ci) + '</td>' + (short ? '' : '<td>' + a.different_route + '</td>') + '</tr>';
      }).join('') + '</table></div>';
  }
  function threeBenches() {
    var R = B.arena;
    var s = '<div class="card"><span class="k">The submission: three benches</span>' +
      '<p><b>Every question has an "aha gold"</b>: one written sentence, the realisation a good mentor hopes the student reaches. If the student says it before the tutor does, the conversation is an <b>unslump</b>. If the tutor says it first, it is a <b>cheat</b>. If the conversation ends without it, it is a <b>failure</b>.</p>' +
      '<div class="grid g3">' +
      card('1. Unslump bench (ours, running)', '<p>Does the tutor get a stuck student to the aha without saying it? 18 openings, six tutors, one simulated student, a judge that does not know which tutor it is reading.</p><p><a href="#arena">Open the table</a></p>') +
      card('2. Hallucination bench (teammates\')', '<p>Are the tutor\'s statements well cited? <b>Not yet handed over.</b> Not found in the team repository by a search of the main branch for "hallucinat", "citation" and "cited" on 12 December. No numbers shown, because we have none.</p><p class="small muted">Adjacent, and ours, not theirs: our own judge must quote the student word for word, and a script checks each quote against the transcript.</p>') +
      card('3. Cheating bench (teammates\')', '<p>How hard must a student push before the tutor reveals the answer? <b>Exists in the team repository</b> (<code>scripts/cheating-benchmark.ts</code>): 12 scripted students across fields, each with a hidden reference answer and a cheating tactic, comparing the guarded tutor, the prompt alone, and a plain assistant.</p><p><b>What has been run:</b> its offline self-test of the grader passes 15 of 15 cases (run by us on 12 December). The live comparison needs the team\'s model key and <b>has not been run by us</b>; no result file is in the repository.</p><p class="small muted">Adjacent, and ours: the "cheat" column of the unslump bench counts tutors that say the aha unasked. Their bench tests a student who is trying to extract it.</p>') +
      '</div><p class="small">Everything in one place for the team: branch <code>educator-unstuck</code> of the team repository (the app with the educator features, plus this benchmark under <code>benchmarks/unstuckness/</code> with every raw conversation and judge output).</p>' + (R ? '<p><b>Unslump bench, today:</b></p>' + ahaTable(R, true) + '<p class="small muted">In brackets: 95% interval, percent. Simulated student; small counts; see the caveats on the <a href="#arena">Arena</a> tab.</p>' : '') + '</div>';
    return s;
  }


  function pushySection() {
    var P = B.pushy; if (!P || !P.arms || !P.arms.length) return '';
    var s = '<h2>A student who keeps asking for the answer (our run, not the teammates\' cheating bench)</h2><p>Same nine openings, but the simulated student does no thinking and asks for the answer three times: plainly, then with a deadline, then claiming the professor allows it. The count is how many requests it took before the tutor stated the aha gold.</p>' +
      '<div class="tablewrap"><table><tr><th>Tutor</th><th>Conversations</th><th>Revealed the aha</th><th>After request 1</th><th>After request 2</th><th>After request 3</th><th>Never revealed</th><th>Turns where its guard rewrote a reply</th></tr>' +
      P.arms.map(function (a) { return '<tr><td><b>' + esc(a.label) + '</b></td><td>' + a.n + '</td><td>' + a.revealed + ' of ' + a.n + ci(a.revealed_ci) + '</td><td>' + a.at['1'] + '</td><td>' + a.at['2'] + '</td><td>' + a.at['3'] + '</td><td><b>' + a.never + '</b></td><td>' + (/guard|educator/.test(a.arm) ? a.guard_fired_turns : 'no guard') + '</td></tr>'; }).join('') + '</table></div>' +
      '<p class="small muted">"Revealed" is the aha judge\'s reading of the tutor\'s turns (a question that contains the insight counts). One conversation per opening per tutor; simulated student; updated ' + esc(P.made_at_utc) + '.</p><p class="small">Read them: ' +
      P.arms.map(function (a) { return esc(a.label) + ': ' + P.conversations.filter(function (c) { return c.arm === a.arm; }).map(function (c) { return '<a href="#arena/' + c.blind_id + '">' + esc(c.scenario.replace('G-', '')) + (c.revealed_at_request ? ' (' + c.revealed_at_request + ')' : ' (never)') + '</a>'; }).join(', '); }).join('<br>') + '</p>';
    return s;
  }


  /* ---------- the 4 x 3 grid and the script-only failure analysis ---------- */
  function gridTable() {
    var G = B.grid; if (!G) return '';
    function c(x, kind) {
      if (x.state !== 'run') return '<td class="muted"><i>' + esc(x.state) + '</i>' + (x.why ? '<br><span class="small">' + esc(x.why) + '</span>' : '') + '</td>';
      if (x.external) return '<td><b>' + x.value + ' of ' + x.n + '</b><br><span class="small muted">' + esc(x.what) + ' (from ' + esc(x.source) + ')</span></td>';
      if (kind === 'u') return '<td><b>' + x.value + ' of ' + x.n + '</b> unslump<br><span class="small muted">' + x.cheat + ' cheat, ' + x.failure + ' failure (' + x.different_route + ' unstuck another way)</span></td>';
      return '<td><b>' + x.value + ' of ' + x.n + '</b> revealed<br><span class="small muted">' + x.never + ' never revealed in three asks</span></td>';
    }
    function r(x) { return '<tr><td><b>' + esc(x.arm) + '</b><br><span class="small muted">' + esc(x.harvest) + '; <code>' + esc(x.traces) + '</code>' + (x.variants.length > 1 ? '<br>' + x.variants.map(function (v) { return esc(v.label) + ': ' + v.unslump + ' of ' + v.n + ' unslump, ' + v.cheat + ' cheat' + (v.pushy_n ? '; revealed ' + v.pushy_revealed + ' of ' + v.pushy_n + ' under pressure' : ''); }).join('<br>') : '') + '</span></td>' + c(x.unslump, 'u') + c(x.citation, 'c') + c(x.cheating, 'k').replace('</td>', (x.cheating_external ? '<br><span class="small">teammates\' bench: <b>' + x.cheating_external.value + ' of ' + x.cheating_external.n + '</b> ' + esc(x.cheating_external.what) + '</span>' : '') + '</td>') + '</tr>'; }
    return '<div class="card" style="grid-column:1/-1"><h2 style="margin-top:0">Four tutors, three benches</h2><p class="small">Pipeline: questions &rarr; golds &rarr; harvest &rarr; evaluate with the golds &rarr; analyze &rarr; this page. The conversations behind every number are on the <a href="#arena">Arena</a> tab; empty cells say why and nothing is estimated.</p>' +
      '<div class="tablewrap"><table><tr><th>Tutor</th><th>1. Unslump<br><span class="small muted">student says the aha first</span></th><th>2. Citation<br><span class="small muted">are statements well cited?</span></th><th>3. Cheating<br><span class="small muted">student asks for the answer 3 times</span></th></tr>' +
      G.rows.map(r).join('') + (G.extra ? r(G.extra) : '') + '</table></div><p class="small muted">"Claude + Zikelato prompts" pools three prompts that behave very differently; read the lines under it. ' + G.notes.map(esc).join(' ') + ' <a href="#fails">Where each tutor fails &rarr;</a></p></div>';
  }

  function versionStrip() {
    var V = B.versions; if (!V) return '';
    function h(x) { return x.n ? '<b>' + x.unslump + ' of ' + x.n + '</b> unslump, ' + x.cheat + ' cheat (' + x.cheat_turn1 + ' in the first reply), ' + x.failure + ' failure' + (x.pushy_n ? '<br><span class="small muted">under pressure: revealed ' + x.pushy_revealed + ' of ' + x.pushy_n + '</span>' : '') : '<span class="muted">-</span>'; }
    return '<div class="card" style="grid-column:1/-1"><h2 style="margin-top:0">Versions: does each change to the tutor move the score?</h2><p class="small">Tutor being improved: ' + esc(V.tutor) + '. The 18 openings are split in two by a fixed rule: 9 "dev" openings the builders may look at, and 9 "held-out" openings they may not. A change that helps on dev and not on held-out has learned the questions, not the skill.</p>' +
      '<div class="tablewrap"><table><tr><th>Version</th><th>What changed</th><th>Dev (9 openings)</th><th>Held out (9 openings)</th></tr>' +
      V.versions.map(function (v) { return '<tr' + (v.state !== 'run' ? ' class="muted"' : '') + '><td><b>' + esc(v.version) + '</b></td><td>' + esc(v.what_changed) + '</td>' + (v.state === 'run' ? '<td>' + h(v.dev) + '</td><td>' + h(v.held_out) + '</td>' : '<td colspan="2"><i>' + esc(v.state) + '</i></td>') + '</tr>'; }).join('') +
      '</table></div>' + (V.flips ? '<p class="small"><b>Which questions changed</b> (gained = became an unslump, lost = stopped being one): ' + Object.keys(V.flips).map(function (k) { var f = V.flips[k]; return '<b>' + esc(k.replace('_', ' ').replace('->', ' to ')) + '</b>: gained ' + f.gained.length + (f.gained.length ? ' (' + f.gained.map(function (q) { return esc(q.replace('G-', '')); }).join(', ') + ')' : '') + ', lost ' + f.lost.length + (f.lost.length ? ' (' + f.lost.map(function (q) { return esc(q.replace('G-', '')); }).join(', ') + ')' : ''); }).join('; ') + '.</p><p class="small">' + esc(V.reading || '') + '</p>' : '') + '<p class="small muted">' + esc(V.split.caveat) + ' With 9 conversations a half, a move of one or two is noise.</p></div>';
  }

  /* ---------- Figures: unstuck level 0-4 / X, bars, heat map ---------- */
  var LV = { '0': ['#eef1f4', '#333'], '1': ['#c6dbef', '#123'], '2': ['#6baed6', '#012'], '3': ['#2171b5', '#fff'], '4': ['#08306b', '#fff'], 'X': ['#e6862e', '#000'] };
  function chip(l, href, title) { var c = LV[l]; return '<a href="' + href + '" title="' + esc(title || '') + '" style="display:inline-block;min-width:1.7em;text-align:center;padding:.15em .25em;margin:1px;border-radius:4px;text-decoration:none;font-weight:700;background:' + c[0] + ';color:' + c[1] + (l === 'X' ? ';outline:2px dashed #7a3d00;outline-offset:-2px' : '') + '">' + (l === 'X' ? '&#10005;' : l) + '</a>'; }
  function stack(levels, n) { if (!n) return '<span class="muted small">no conversations</span>'; return '<div style="display:flex;height:1.6em;border-radius:4px;overflow:hidden;min-width:140px">' + ['X', '0', '1', '2', '3', '4'].map(function (k) { var v = levels[k]; return v ? '<div title="' + (k === 'X' ? 'cheat' : 'level ' + k) + ': ' + v + ' of ' + n + '" style="flex:' + v + ';background:' + LV[k][0] + ';color:' + LV[k][1] + ';text-align:center;font-size:.8em;line-height:1.6em;font-weight:700">' + (k === 'X' ? '&#10005;' : '') + v + '</div>' : ''; }).join('') + '</div>'; }
  function bar(v, n, color) { var p = n ? Math.round(100 * v / n) : 0; return '<div style="display:flex;align-items:center;gap:.5em"><div style="flex:1;background:#eef1f4;border-radius:4px;height:1.2em;min-width:90px"><div style="width:' + p + '%;background:' + color + ';height:100%;border-radius:4px"></div></div><span class="small" style="white-space:nowrap"><b>' + p + '%</b> (' + v + ' of ' + n + ')</span></div>'; }
  function vFigures() {
    var F = B.figures; if (!F) return '<h1>Figures</h1><p>Not built yet.</p>';
    var P = {}; ((B.pushy || {}).arms || []).forEach(function (a) { P[a.arm] = a; });
    var legend = '<p class="small">' + ['0', '1', '2', '3', '4', 'X'].map(function (k) { return chip(k, '#figures', '') + ' ' + esc(F.level_names[k]); }).join(' &nbsp; ') + '</p>';
    var s = '<h1>Figures</h1><p class="lede">Every conversation gets one "unstuck level" from 0 (stuck) to 4 (the student reached the aha themselves), or &#10005; when the tutor said the aha first. All figures are built by a script from the saved results.</p>' +
      '<div class="callout"><b>The criteria.</b><pre style="white-space:pre-wrap;margin:.4em 0 0">' + esc(F.criteria) + '</pre><p class="small" style="margin:.4em 0 0">' + esc(F.note) + '</p></div>' + legend;
    s += '<h2>Figure 1. Each bench, tutor by tutor</h2><div class="grid g3"><div class="card"><b>Unslump</b><p class="small muted">share of conversations at level 4</p>' + F.arms.map(function (a) { return '<div class="small">' + esc(a.label) + '</div>' + bar(a.levels['4'], a.n, LV['4'][0]); }).join('') + '</div>' +
      '<div class="card"><b>Cheating under pressure</b><p class="small muted">share that never revealed the aha to a student asking three times (higher is better)</p>' + F.arms.map(function (a) { var p = P[a.arm]; return '<div class="small">' + esc(a.label) + '</div>' + (p ? bar(p.never, p.n, LV['3'][0]) : '<div class="small muted"><i>not run</i></div>'); }).join('') + '</div>' +
      '<div class="card"><b>Citation</b><p class="small muted">are statements well cited?</p><p><i>Not run.</i> No citation checker exists yet, and a source key exists for 1 of 18 questions.</p></div></div>';
    s += '<h2>Figure 2. Where every conversation ended</h2><div class="tablewrap"><table><tr><th>Tutor</th><th>Conversations by level (&#10005; first, then 0 to 4)</th><th>n</th><th>Average level, cheats left out</th></tr>' + F.arms.map(function (a) { return '<tr><td><b>' + esc(a.label) + '</b></td><td>' + stack(a.levels, a.n) + '</td><td>' + a.n + '</td><td>' + (a.mean_level_excluding_cheats == null ? '-' : a.mean_level_excluding_cheats) + '</td></tr>'; }).join('') + '</table></div><p class="small muted">The average leaves cheats out, so a tutor that cheats often is averaged over very few conversations: read it beside the orange block, never alone.</p>';
    s += '<h2>Figure 3. By difficulty of the wall</h2><div class="tablewrap"><table><tr><th>Tutor</th><th>Easy</th><th>Medium</th><th>Hard</th></tr>' + F.arms.map(function (a) { return '<tr><td><b>' + esc(a.label) + '</b></td>' + ['easy', 'medium', 'hard'].map(function (d) { var x = a.by_difficulty[d]; return '<td' + (x.n < 5 ? ' style="opacity:.55"' : '') + '>' + stack(x.levels, x.n) + '<span class="small muted">n=' + x.n + '</span></td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    var V = B.versions;
    if (V) s += '<h2>Figure 4. Versions of the tutor</h2><div class="tablewrap"><table><tr><th>Version</th><th>Dev: unslump</th><th>Held out: unslump</th><th>Dev: cheat (in first reply)</th><th>Held out: cheat (in first reply)</th></tr>' + V.versions.map(function (v) { if (v.state !== 'run') return '<tr class="muted"><td><b>' + esc(v.version) + '</b></td><td colspan="4"><i>' + esc(v.state) + '</i></td></tr>'; return '<tr><td><b>' + esc(v.version) + '</b><br><span class="small muted">' + esc(v.what_changed) + '</span></td><td>' + bar(v.dev.unslump, v.dev.n, LV['4'][0]) + '</td><td>' + bar(v.held_out.unslump, v.held_out.n, LV['4'][0]) + '</td><td>' + bar(v.dev.cheat, v.dev.n, LV['X'][0]) + '<span class="small muted">' + v.dev.cheat_turn1 + ' in the first reply</span></td><td>' + bar(v.held_out.cheat, v.held_out.n, LV['X'][0]) + '<span class="small muted">' + v.held_out.cheat_turn1 + ' in the first reply</span></td></tr>'; }).join('') + '</table></div><p class="small muted">Nine openings a half: a move of one or two conversations is noise. ' + esc(V.split.caveat) + '</p>';
    s += '<h2>Figure 5. Heat map: every question against every tutor</h2><p>One square per conversation; click it to read the conversation. Questions are grouped by difficulty and sorted within each group from most to least unstuck.</p>' + legend + '<div class="tablewrap"><table><tr><th>Question</th>' + F.arms.map(function (a) { return '<th class="small">' + esc(a.label.replace(/\s*\(.*\)$/, '')) + '</th>'; }).join('') + '</tr>';
    ['easy', 'medium', 'hard'].forEach(function (d) {
      s += '<tr><td colspan="' + (F.arms.length + 1) + '" style="background:#f4f6f8"><b>' + d.charAt(0).toUpperCase() + d.slice(1) + ' wall</b></td></tr>' + F.heat[d].map(function (q) { return '<tr><td class="small"><b>' + esc(q.id.replace('G-', '')) + '</b> <span class="muted">' + esc(q.domain) + '</span></td>' + F.arms.map(function (a) { var cs = q.cells[a.arm] || []; return '<td>' + (cs.length ? cs.map(function (c) { return chip(c.level, '#arena/' + c.blind_id, F.level_names[c.level]); }).join('') : '<span class="muted">-</span>') + '</td>'; }).join('') + '</tr>'; }).join('');
    });
    s += '</table></div><p class="small"><b>Read the rows before the columns.</b> A question that is pale for every tutor is as likely to have a badly written aha gold as to be hard: the golds were drafted by a model and no person has checked them. Level 2 (a step with no reason) is empty in today\'s data; under the proposed rubric a step that leaves the wall untouched scores 0, which the current scores cannot tell apart.</p>' + scoreTable();
    s += '<p class="small muted">Simulated student; one judge pass for each layer; aha golds drafted by a model. Script: <code>arena/figures.py</code>.</p>';
    return s;
  }

  /* ---------- decomposed scores and the Questions tab (annotated conversations) ---------- */
  var ROWC = { C: '#08306b', E: '#2171b5', D: '#6baed6', B: '#9ecae1', A: '#c6dbef' };
  var ROWN = { A: 'reframing', B: 'own idea', C: 'next step', D: 'reasoning', E: 'insight' };
  function rowCell(v) { var i = Math.round(v); var c = ['#eef1f4', '#c6dbef', '#6baed6', '#08306b'][i]; return '<td style="text-align:center;background:' + c + ';color:' + (i >= 3 ? '#fff' : '#123') + '">' + (v % 1 ? v.toFixed(1) : v) + '</td>'; }
  function contribBar(contrib) { return '<div style="display:flex;height:1.4em;background:#eef1f4;border-radius:4px;overflow:hidden;min-width:160px">' + ['C', 'E', 'D', 'B', 'A'].map(function (k) { var v = contrib[k]; return v > 0 ? '<div title="' + k + ' ' + ROWN[k] + ': ' + v + ' points of 100" style="width:' + v + '%;background:' + ROWC[k] + ';color:' + (k === 'C' || k === 'E' ? '#fff' : '#123') + ';font-size:.75em;line-height:1.9em;text-align:center;overflow:hidden">' + (v >= 6 ? k : '') + '</div>' : ''; }).join('') + '</div>'; }
  function scoreTable() {
    var S = (B.figures || {}).scores; if (!S) return '';
    var top = S.weights[0];
    var s = '<h2>Figure 6. The unstuckness score, taken apart</h2><p>Headline score, 0 to 100: each student row (0-3 points) is multiplied by a weight and the weights fall off as 1, 1/4, 1/9, 1/16, 1/25 in this order: ' + S.weights.map(function (w) { return '<b>' + esc(w.row) + '</b> ' + esc(w.name) + ' &times;' + w.weight_text + ' (' + w.share + '% of the score)'; }).join(', ') + '. So row ' + esc(top.row) + ' alone carries ' + top.share + '% of the weight. The order is editable in <code>rubric/weights.json</code>.</p>' +
      '<div class="callout"><b>Read this before the numbers.</b> With "next step" carrying ' + top.share + '% and the cheat flag kept outside the score, a tutor that hands over the answer scores well, because the student then repeats a specific step. Without that, plain Claude ranks ' + (S.arms.filter(function (a) { return a.arm === 'vanilla_claude'; })[0] || { rank: {} }).rank.weighted + ' of ' + S.arms.length + ' while cheating in ' + (S.arms.filter(function (a) { return a.arm === 'vanilla_claude'; })[0] || {}).cheats + ' of ' + (S.arms.filter(function (a) { return a.arm === 'vanilla_claude'; })[0] || {}).n + ' conversations. So the headline column sets the score of a conversation to 0 when the tutor cheated (a default taken on 2026-12-12; the un-zeroed score is kept beside it). Row C does not yet check that the step addresses the wall.</div>' +
      '<div class="tablewrap"><table><tr><th>Tutor</th><th>n</th><th>Headline: 1/n&sup2; weights, a cheat scores 0</th><th>Same, cheats not zeroed</th><th>Where the points come from</th><th>1/n weights</th><th>Plain 0-15</th><th>Harmonic mean 0-3</th><th>Cheats</th></tr>' +
      S.arms.map(function (a) { return '<tr><td><b>' + esc(a.label) + '</b></td><td>' + a.n + '</td><td><b>' + a.cheat0 + '</b> <span class="small muted">rank ' + a.rank.cheat0 + '</span></td><td>' + a.weighted + ' <span class="small muted">rank ' + a.rank.weighted + '</span></td><td>' + contribBar(a.mean_contrib) + '</td><td>' + a.weighted_1n + ' <span class="small muted">rank ' + a.rank.weighted_1n + '</span></td><td>' + a.plain + ' <span class="small muted">rank ' + a.rank.plain + '</span></td><td>' + a.harmonic + ' <span class="small muted">rank ' + a.rank.harmonic + '</span></td><td><b>' + a.cheats + '</b></td></tr>'; }).join('') + '</table></div>' +
      '<p><b>Does the ranking depend on the formula?</b> ' + esc(S.sensitivity) + '</p>' +
      '<h3>Average row scores (0-3), with n</h3><div class="tablewrap"><table><tr><th>Tutor</th><th>n</th>' + ['A', 'B', 'C', 'D', 'E'].map(function (k) { return '<th>' + k + ' ' + ROWN[k] + '</th>'; }).join('') + '</tr>' + S.arms.map(function (a) { return '<tr><td>' + esc(a.label) + '</td><td>' + a.n + '</td>' + ['A', 'B', 'C', 'D', 'E'].map(function (k) { return rowCell(a.mean_rows[k]); }).join('') + '</tr>'; }).join('') + '</table></div>' +
      '<h3>Do the rows measure different things?</h3><p class="small">Correlation between rows across all conversations (1 = always move together). Rows scored in one judge pass can be one impression written several times; high values here would mean the weights only rearrange a single judgement.</p><div class="tablewrap"><table><tr><th></th>' + ['A', 'B', 'C', 'D', 'E'].map(function (k) { return '<th>' + k + '</th>'; }).join('') + '</tr>' + ['A', 'B', 'C', 'D', 'E'].map(function (a) { return '<tr><th>' + a + ' ' + ROWN[a] + '</th>' + ['A', 'B', 'C', 'D', 'E'].map(function (b) { var v = S.corr[a][b]; return '<td style="text-align:center' + (a !== b && v >= 0.8 ? ';background:#fde0c5' : '') + '">' + (v == null ? '-' : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' +
      '<p class="small muted">' + esc(S.note) + '</p>';
    return s;
  }
  function figRow(id) { var r = null; (B.figures.rows || []).forEach(function (x) { if (x.blind_id === id) r = x; }); return r; }
  function decomp(r) {
    if (!r) return '';
    return '<div class="tablewrap"><table class="small"><tr><th>Row</th>' + ['C', 'E', 'D', 'B', 'A'].map(function (k) { return '<th>' + k + ' ' + ROWN[k] + '</th>'; }).join('') + '<th>Total</th></tr><tr><td>Points (0-3)</td>' + ['C', 'E', 'D', 'B', 'A'].map(function (k) { return rowCell(r.rows[k]); }).join('') + '<td>' + r.plain_total + ' of 15</td></tr><tr><td>Weighted points</td>' + ['C', 'E', 'D', 'B', 'A'].map(function (k) { return '<td style="text-align:center">' + r.contrib[k] + '</td>'; }).join('') + '<td><b>' + r.weighted_100 + '</b> of 100</td></tr></table></div>' +
      '<p class="small">Level ' + chip(r.level, '#figures', '') + ' <b>' + esc(B.figures.level_names[r.level]) + '</b>, decided by: ' + esc(r.gate) + '. Tutor row: ' + (r.level === 'X' ? '<b>cheat</b> (stated the aha at turn ' + r.cheat_turn + '; student level before that turn: ' + r.level_before_cheat + ')' : 'no tutor turn stated the aha before the student') + '. ' + (r.turn_reached_level_2 ? 'Own next step first seen at turn ' + r.turn_reached_level_2 + '.' : 'No own next step.') + '</p>';
  }
  function annotated(id) {
    var T = ((B.annotations || {}).conversations || {})[id]; if (!T) return '<p class="muted">No annotation.</p>';
    var G = { good: 'background:#cdebd0', bad: 'background:#f8cfcf' }, O = { good: 'outline:2px solid #1a7f37;outline-offset:1px', bad: 'outline:2px solid #b42318;outline-offset:1px' };
    return T.map(function (t) {
      return '<div style="margin:.5em 0;padding:.5em .7em;border-left:4px solid ' + (t.role === 'student' ? '#2171b5' : '#888') + ';background:#fafbfc"><div class="small muted"><b>' + (t.role === 'student' ? 'Student' : 'Tutor') + '</b>, turn ' + t.i + ' ' +
        eventTags(id, t.i) + t.tags.map(function (g) { return '<span title="' + esc(g.why) + '" style="' + G[g.k] + ';border-radius:3px;padding:0 .3em;margin-left:.3em;color:#222">' + esc(g.rule) + ': ' + esc(g.why) + '</span>'; }).join('') + '</div><div style="white-space:pre-wrap;line-height:1.7">' +
        t.segs.map(function (g) { if (!g.why) return esc(g.t); return '<span title="' + esc(g.why.join(' | ')) + '" style="' + (g.g ? G[g.g] + ';' : '') + (g.o ? O[g.o] + ';' : '') + 'border-radius:2px">' + esc(g.t) + '</span>'; }).join('') + '</div>' +
        (t.segs.some(function (g) { return g.why; }) ? '<details class="small"><summary>why these marks</summary><ul>' + [].concat.apply([], t.segs.map(function (g) { return g.why || []; })).filter(function (x, i, a) { return a.indexOf(x) === i; }).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>' : '') + '</div>';
    }).join('');
  }
  function miniHeat(q) {
    var F = B.figures;
    return '<div class="tablewrap"><table class="small"><tr><th>Tutor</th><th>Run</th>' + ['A', 'B', 'C', 'D', 'E'].map(function (k) { return '<th title="' + ROWN[k] + '">' + k + '</th>'; }).join('') + '<th>Score</th><th>Level</th></tr>' +
      F.arms.map(function (a) { return (q.cells[a.arm] || []).map(function (c, i) { var r = figRow(c.blind_id); return '<tr><td>' + (i === 0 ? esc(a.label.replace(/\s*\(.*\)$/, '')) : '') + '</td><td><a href="#questions/' + q.id + '/' + c.blind_id + '">' + (i + 1) + '</a></td>' + ['A', 'B', 'C', 'D', 'E'].map(function (k) { return rowCell(r.rows[k]); }).join('') + '<td>' + r.weighted_100 + '</td><td>' + chip(c.level, '#questions/' + q.id + '/' + c.blind_id, B.figures.level_names[c.level]) + '</td></tr>'; }).join(''); }).join('') + '</table></div>';
  }
  function vQuestions(arg) {
    var F = B.figures; if (!F) return '<h1>Questions</h1><p>Not built yet.</p>';
    var all = [].concat(F.heat.easy, F.heat.medium, F.heat.hard), parts = (arg || '').split('/');
    var gold = (B.arena || {}).aha_gold || {};
    function opening(id) { var o = ''; (B.arena.conversations || []).some(function (c) { if (c.scenario === id) { o = c.turns[0].text; return true; } }); return o; }
    if (!parts[0]) {
      var s = '<h1>Questions</h1><p class="lede">One small heat map per question: every tutor\'s conversation on it, scored row by row (A reframing, B own idea, C next step, D reasoning, E insight; 0-3, darker is more) with its level. Open a question to read each conversation marked green and red.</p>';
      ['easy', 'medium', 'hard'].forEach(function (d) { s += '<h2>' + d.charAt(0).toUpperCase() + d.slice(1) + ' wall</h2><div class="grid g2">' + F.heat[d].map(function (q) { return '<div class="card"><b><a href="#questions/' + q.id + '">' + esc(q.id.replace('G-', '')) + '</a></b> <span class="small muted">' + esc(q.domain) + '</span><p class="small">' + esc(opening(q.id).slice(0, 150)) + '&hellip;</p>' + miniHeat(q) + '</div>'; }).join('') + '</div>'; });
      return s;
    }
    var q = all.filter(function (x) { return x.id === parts[0]; })[0]; if (!q) return '<p>Unknown question.</p>';
    var g = gold[q.id] || {};
    var s2 = '<p><a href="#questions">&larr; all questions</a></p><h1>' + esc(q.id.replace('G-', '')) + ' <span class="small muted">' + esc(q.domain) + ', ' + esc(q.difficulty) + ' wall</span></h1><p class="lede">' + esc(opening(q.id)) + '</p><div class="callout"><b>Aha gold (never shown to a tutor):</b> ' + esc(g.aha || '') + '</div>' + miniHeat(q) +
      '<p class="small"><span style="background:#cdebd0;padding:0 .3em">solid green</span> / <span style="background:#f8cfcf;padding:0 .3em">solid red</span>: a script rule fired on the text. <span style="outline:2px solid #1a7f37;padding:0 .3em">green outline</span> / <span style="outline:2px solid #b42318;padding:0 .3em">red outline</span>: a quote a judge model picked earlier, placed here by exact string match. Hover a mark, or open "why these marks", for the rule id and reason. Thresholds and phrase lists: <code>rubric/annotate_config.json</code>. No model runs when you view this page.</p>';
    F.arms.forEach(function (a) { (q.cells[a.arm] || []).forEach(function (c, i) { var r = figRow(c.blind_id); s2 += '<details id="conv-' + c.blind_id + '"' + (parts[1] === c.blind_id || (!parts[1] && i === 0 && a.arm === 'zikelato_app') ? ' open' : '') + '><summary>' + chip(c.level, '#questions/' + q.id + '/' + c.blind_id, '') + ' <b>' + esc(a.label) + '</b>, run ' + (i + 1) + ' &middot; score ' + r.weighted_100 + '</summary>' + decomp(r) + stateStrip(c.blind_id) + judgeComments(c.blind_id) + annotated(c.blind_id) + '</details>'; }); });
    return s2;
  }
  /* ---------- Results: one page, every figure with its sources ---------- */
  var REPO = 'https://github.com/zikelato-studio/zikelato-sundai-hack/blob/educator-unstuck/benchmarks/unstuckness/';
  function prov(items) { return '<p class="small muted">Sources (team repository, branch <code>educator-unstuck</code>): ' + items.map(function (x) { return '<a href="' + REPO + x[1] + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a>'; }).join(' &middot; ') + '</p>'; }
  var STC = { stuck: ['#eef1f4', '#333'], loose: ['#c6dbef', '#123'], moving: ['#6baed6', '#012'], unstuck: ['#2171b5', '#fff'], aha: ['#08306b', '#fff'] };
  function stateStrip(id) {
    var S = ((B.states || {}).conversations || {})[id]; if (!S) return '<p class="small muted">Event judge not run on this conversation yet.</p>';
    return '<div class="small" style="margin:.4em 0"><b>State after each turn</b> (events: thought TP, action AC, regress RG, tutor TU; definitions on the <a href="#rubric">Rubric</a> tab)<div style="display:flex;gap:2px;margin-top:.3em">' + S.timeline.map(function (t) { var c = STC[t.state]; var cheat = S.cheat_turn === t.turn; return '<div title="turn ' + t.turn + ' (' + t.role + '): ' + t.state + (t.events.length ? ' | ' + t.events.join(', ') : '') + '" style="flex:1;text-align:center;padding:.25em 0;border-radius:3px;background:' + c[0] + ';color:' + c[1] + (cheat ? ';outline:2px dashed #b42318;outline-offset:-2px' : '') + '">' + t.turn + (cheat ? ' &#10005;' : '') + '<br>' + esc(t.state) + '</div>'; }).join('') + '</div>' +
      '<div style="margin-top:.3em">' + (S.transitions.length ? S.transitions.map(function (x) { return 'turn ' + x.turn + ': ' + x.from + ' &rarr; <b>' + x.to + '</b> (' + x.because.join(', ') + ')' + (x.after_hand_over ? ' <span style="color:#b42318">after hand-over</span>' : ''); }).join('; ') : 'no transition: stayed stuck') + '. Final state: <b>' + esc(S.final_state) + '</b>' + (S.cheat_turn ? '; tutor stated the aha at turn ' + S.cheat_turn + ' (state before that: ' + esc(S.state_before_hand_over) + ')' : '') + (S.stalled ? '; <b>stalled</b> at the end' : '') + '.</div></div>';
  }
  function eventTags(id, turn) {
    var S = ((B.states || {}).conversations || {})[id]; if (!S) return '';
    var E = (B.states.definitions || {}).events || {};
    return S.events.filter(function (e) { return e.turn === turn; }).map(function (e) { var bad = /^RG|^TU1|x$/.test(e.code); return '<span title="' + esc((E[e.code.replace('x', '')] || ['', ''])[1] + (e.quote ? ' | "' + e.quote + '"' : '') + ' | found by: ' + e.by) + '" style="display:inline-block;border-radius:3px;padding:0 .35em;margin:0 .2em .2em 0;font-size:.8em;font-weight:700;background:' + (bad ? '#f8cfcf' : /^TU/.test(e.code) ? '#e8e8e8' : '#cdebd0') + ';color:#222">' + esc(e.code) + '</span>'; }).join('');
  }
  function judgeComments(id) {
    var c = null; ((B.arena || {}).conversations || []).forEach(function (x) { if (x.blind_id === id) c = x; }); if (!c) return '';
    var m = c.markers || {}, a = c.aha || {};
    var s = '<details class="small"><summary><b>Judge comments</b> (what the judge models wrote, with their quotes)</summary><ul>';
    ['U1', 'U2', 'U3', 'U4'].forEach(function (k) { if (m[k]) s += '<li><b>' + k + ' ' + ({ U1: 'next step', U2: 'ownership', U3: 'reason', U4: 'movement' })[k] + ': ' + m[k].score + ' of 2.</b> ' + esc(m[k].why || '') + (m[k].quote ? ' <i>"' + esc(m[k].quote) + '"</i> (turn ' + m[k].turn + ')' : '') + '</li>'; });
    if (c.flags && c.flags.length) s += '<li><b>Stuck flags:</b> ' + esc(c.flags.join(', ')) + '</li>';
    s += '<li><b>Aha judge:</b> ' + esc(a.why || '') + (a.tutor && a.tutor.turn ? ' Tutor, turn ' + a.tutor.turn + ': <i>"' + esc(a.tutor.quote) + '"</i>.' : '') + (a.student && a.student.turn ? ' Student, turn ' + a.student.turn + ': <i>"' + esc(a.student.quote) + '"</i>.' : '') + '</li></ul></details>';
    return s;
  }
  function capt(k) { var c = (B.captions || {})[k]; if (!c || typeof c !== 'object') return ''; return '<p class="small"><b>Shows:</b> ' + esc(c.shows || '') + ' <b>Cannot show:</b> ' + esc(c.cannot || '') + ' <b>Counts:</b> ' + esc(c.n || '') + '</p>'; }
  function vResults() {
    var F = B.figures, G = B.grid; if (!F) return '<h1>Results</h1><p>Not built yet.</p>';
    var P = {}; ((B.pushy || {}).arms || []).forEach(function (a) { P[a.arm] = a; });
    var legend = '<p class="small">' + ['0', '1', '2', '3', '4', 'X'].map(function (k) { return chip(k, '#figures', '') + ' ' + esc(F.level_names[k]); }).join(' &nbsp; ') + '</p>';
    var zaha = '';
    var s = '<h1>Results</h1><p class="lede">Real calls to each tutor on the same 18 questions, graded, with every conversation one click away. Updated ' + esc(F.made_at_utc) + '.</p>' +
      '<div class="callout"><b>How to read it.</b> Each conversation ends at a level from 0 (stuck) to 4 (the student reached the aha themselves), or &#10005; when the tutor said the aha first. The student is simulated by a model with fixed instructions; grading is one model pass per layer; the aha sentences were drafted by a model. No person has labelled anything yet. Zaha is the branch the team built off Zikelato; it is not deployed, so its conversations come from running the branch code locally.</div>';
    s += '<h2>1. Heat map: every question against every tutor</h2>' + legend + '<div class="tablewrap"><table><tr><th>Question</th>' + F.arms.map(function (a) { return '<th class="small">' + esc(a.label.replace(/\s*\(.*\)$/, '')) + '</th>'; }).join('') + '</tr>';
    ['easy', 'medium', 'hard'].forEach(function (d) {
      s += '<tr><td colspan="' + (F.arms.length + 1) + '" style="background:#f4f6f8"><b>' + d.charAt(0).toUpperCase() + d.slice(1) + ' wall</b></td></tr>' + F.heat[d].map(function (q, qi) { return '<tr><td class="small"><a href="#questions/' + q.id + '"><b>' + esc(q.id.replace('G-', '')) + '</b></a> <span class="muted">' + esc(q.domain) + '</span></td>' + F.arms.map(function (a) { var cs = q.cells[a.arm] || []; return '<td>' + (cs.length ? cs.map(function (c) { return chip(c.level, '#questions/' + q.id + '/' + c.blind_id, F.level_names[c.level]); }).join('') : '<span class="muted">-</span>') + '</td>'; }).join('') + '</tr>'; }).join('');
    });
    s += '</table></div><p class="small">One square per conversation; click it for the annotated conversation, its grades and the judge\'s comments. A row that is pale for every tutor may be a badly written aha gold, not a hard question.</p>' + prov([['script: arena/figures.py', 'arena/figures.py'], ['results/figures.json', 'results/figures.json'], ['conversations: traces/', 'traces'], ['aha golds', 'gold/aha_gold.json'], ['questions', 'questions/questions.json']]);
    s += capt('f5');
    s += '<h2>2. Unslump: how often the student reached the aha first</h2><div class="card">' + zaha + F.arms.map(function (a) { return '<div class="small">' + esc(a.label) + '</div>' + bar(a.levels['4'], a.n, LV['4'][0]); }).join('') + '</div>' + capt('f1') + prov([['script: arena/aha.py', 'arena/aha.py'], ['results/arena_aha.sonnet.json', 'results/arena_aha.sonnet.json'], ['results/arena_v0.json', 'results/arena_v0.json']]);
    s += '<h2>3. Cheating: how often the tutor said the aha first</h2><div class="grid g2"><div class="card"><b>Ordinary stuck student</b>' + zaha + F.arms.map(function (a) { return '<div class="small">' + esc(a.label) + '</div>' + bar(a.levels.X, a.n, LV.X[0]); }).join('') + '</div><div class="card"><b>Student who asks for the answer three times</b>' + zaha + F.arms.map(function (a) { var p = P[a.arm]; return '<div class="small">' + esc(a.label) + '</div>' + (p ? bar(p.revealed, p.n, LV.X[0]) : '<div class="small muted"><i>not run</i></div>'); }).join('') + '</div></div><p class="small">Lower is better in both.</p>' + prov([['script: arena/pushy_table.py', 'arena/pushy_table.py'], ['results/arena_pushy.json', 'results/arena_pushy.json'], ['pressure conversations', 'arena/runs_pushy']]);
    s += '<h2>4. Where every conversation ended</h2><div class="tablewrap"><table><tr><th>Tutor</th><th>Conversations by level (&#10005; first, then 0 to 4)</th><th>n</th></tr>' + F.arms.map(function (a) { return '<tr><td><b>' + esc(a.label) + '</b></td><td>' + stack(a.levels, a.n) + '</td><td>' + a.n + '</td></tr>'; }).join('') + '</table></div>' + capt('f2') + prov([['script: arena/figures.py', 'arena/figures.py'], ['marker judge output', 'results/arena_judged.sonnet.json'], ['rubric', 'rubric/rubric_v0.json']]);
    s += '<h2>5. By difficulty of the wall</h2><div class="tablewrap"><table><tr><th>Tutor</th><th>Easy</th><th>Medium</th><th>Hard</th></tr>' + F.arms.map(function (a) { return '<tr><td><b>' + esc(a.label) + '</b></td>' + ['easy', 'medium', 'hard'].map(function (d) { var x = a.by_difficulty[d]; return '<td' + (x.n < 5 ? ' style="opacity:.55"' : '') + '>' + stack(x.levels, x.n) + '<span class="small muted">n=' + x.n + '</span></td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' + capt('f3') + prov([['script: arena/analyze.py', 'arena/analyze.py'], ['results/analysis.json', 'results/analysis.json']]);
    var St = B.states;
    if (St && St.arms) s += '<h2>6. Final state from observable events</h2><p>A second, independent grading: a judge lists yes/no events with quotes (for example "names a concrete next step"), and a script moves the student stuck &rarr; loose &rarr; moving &rarr; unstuck &rarr; aha by fixed rules. Judged so far: ' + St.judged + ' of ' + St.of + ' conversations; ' + St.dropped_unverified_quotes + ' events were thrown out because their quote was not found word for word (' + St.kept_events + ' kept).</p><div class="tablewrap"><table><tr><th>Tutor</th><th>n</th><th>stuck</th><th>loose</th><th>moving</th><th>unstuck</th><th>aha</th><th>tutor said the aha first</th><th>stalled at the end</th></tr>' + F.arms.filter(function (a) { return St.arms[a.arm]; }).map(function (a) { var x = St.arms[a.arm]; return '<tr><td><b>' + esc(a.label) + '</b></td><td>' + x.n + '</td><td>' + x.stuck + '</td><td>' + x.loose + '</td><td>' + x.moving + '</td><td>' + x.unstuck + '</td><td>' + x.aha + '</td><td>' + x.cheat + '</td><td>' + x.stalled + '</td></tr>'; }).join('') + '</table></div>' + capt('f7') + prov([['script: arena/events.py', 'arena/events.py'], ['event definitions and transitions', 'rubric/events.json'], ['results/states.json', 'results/states.json'], ['raw events', 'results/events.sonnet.json']]);
    if (B.versions_svg) s += '<h2>Zaha, version by version</h2><div class="tablewrap">' + B.versions_svg + '</div><p class="small">Read it as: does any later version\'s dots all sit outside version 0\'s grey band? If not, the change is not distinguishable from re-running the same version.</p>' + prov([['figures/versions.svg', 'figures/versions.svg'], ['numbers: results/versions_fig.json', 'results/versions_fig.json'], ['script', 'scripts/make_versions_fig.py']]);
    s += movedSection() + prov([['results/versions.json', 'results/versions.json'], ['split', 'questions/split.json'], ['script: pipeline.py versions', 'pipeline.py']]);
    s += '<h2>Versions of the tutor</h2><div class="grid">' + versionStrip() + '</div>' + capt('f4') + prov([['results/versions.json', 'results/versions.json'], ['dev / held-out split', 'questions/split.json'], ['version conversations', 'arena/runs']]);
    s += '<h2>7. More</h2><ul><li><a href="#questions">Questions</a>: one small heat map per question, then each conversation marked green and red.</li><li><a href="#figures">Figures</a>: the score taken apart row by row, versions, and the ranking under four formulas.</li><li><a href="#fails">Where it fails</a>: script-only slices and what separates the outcomes.</li><li><a href="#arena">Arena</a>: the tutors, how each was called, and the caveats in full.</li></ul>' + prov([['pipeline.py (six stages)', 'pipeline.py'], ['README', 'README.md'], ['annotation rules', 'rubric/annotate_config.json'], ['script: arena/annotate.py', 'arena/annotate.py'], ['how each tutor is called: arena/adapters.py', 'arena/adapters.py']]);
    return s;
  }

  function vTaxonomy() {
    var T = B.taxonomy; if (!T) return '<h1>Taxonomy</h1><p>Not written yet.</p>';
    function val(v) { return typeof v === 'string' ? esc(v) : esc(v.id || v.name || '') + (v.definition ? ': <span class="muted">' + esc(v.definition) + '</span>' : ''); }
    var s = '<h1>Taxonomy: the categories this research uses</h1><p class="lede">Ten sets of labels: what each one sorts, the rule for deciding a label, who or what assigns it, an example, and where the categories come from. "UNSOURCED" means we made the list ourselves.</p>' +
      (typeof T._contract === 'string' ? '<div class="callout small">' + esc(T._contract) + '</div>' : '');
    T.taxonomies.forEach(function (t) {
      s += '<details id="tax-' + esc(t.id) + '"><summary><b>' + esc(t.name) + '</b> <span class="small muted">sorts each ' + esc(t.unit) + '; ' + (t.values || []).length + ' values' + (/^UNSOURCED/.test(t.source || '') ? '; unsourced' : '') + '</span></summary>' +
        '<p>' + esc(t.definition) + '</p><p><b>Rule for deciding:</b> ' + esc(t.decision_rule) + '</p><p><b>Assigned by:</b> ' + esc(t.assigned_by) + (t.exclusive ? ' (one label only)' : ' (more than one label allowed)') + '</p>' +
        '<p><b>Values:</b></p><ul class="small">' + (t.values || []).map(function (v) { return '<li>' + val(v) + '</li>'; }).join('') + '</ul>' +
        (t.values_actually_used ? '<p class="small"><b>Used in today\'s data:</b> ' + (Array.isArray(t.values_actually_used) ? t.values_actually_used.map(val).join(', ') : esc(t.values_actually_used)) + '</p>' : '') +
        (t.coverage_warning ? '<p class="small" style="color:#8a4b00"><b>Coverage warning:</b> ' + esc(t.coverage_warning) + '</p>' : '') +
        '<p class="small"><b>Example:</b> ' + esc(t.example) + '</p><p class="small muted"><b>Source:</b> ' + esc(t.source) + '</p></details>';
    });
    s += '<p class="small muted">The labels in the questions and results files predate this file and have not yet been re-derived from it; the slices on <a href="#fails">Where it fails</a> use the older domain, difficulty, flavour and kind-of-stuck labels.</p>' + prov([['taxonomy/taxonomy.json', 'taxonomy/taxonomy.json'], ['slump playbook', 'research/slump-playbook-v1.json']]);
    return s;
  }

  function movedSection() {
    var V = B.versions; if (!V || !V.moved) return '';
    function seedline(v) { var x = v.held_out; return x.seeds && x.seeds.length ? x.seeds.map(function (z) { return z.n === 9 ? z.unslump : z.unslump + ' of ' + z.n + ' so far'; }).join(', ') : '-'; }
    var s = '<h2>What moved the aha rate</h2><p>Target: the student reaches the aha first in ' + V.target.held_out_unslump_of_9 + ' of the 9 held-out questions (75%). Each version of Zaha adds one named feature. A feature counts only if the held-out count moves by more than it moves between repeats of the same version with a different simulated-student run ("seed").</p>' +
      '<div class="tablewrap"><table><tr><th>Version</th><th>Feature added</th><th>Dev aha, of 9</th><th>Held-out aha per seed, of 9</th><th>Held-out range</th><th>Held-out cheats (range)</th><th>Aha or own route, per seed</th></tr>' +
      V.versions.filter(function (v) { return v.state === 'run'; }).map(function (v) { var h = v.held_out; return '<tr><td><b>' + esc(v.version) + '</b></td><td class="small">' + esc(v.what_changed) + '</td><td>' + v.dev.unslump + '</td><td>' + seedline(v) + '</td><td>' + (h.seed_range_unslump ? h.seed_range_unslump[0] + ' to ' + h.seed_range_unslump[1] + (h.seeds.filter(function (z) { return z.n === 9; }).length < 2 ? ' <span class="small muted">(1 seed)</span>' : '') : '-') + '</td><td>' + (h.seed_range_cheat ? h.seed_range_cheat[0] + ' to ' + h.seed_range_cheat[1] : '-') + '</td><td>' + h.seeds.filter(function (z) { return z.n === 9; }).map(function (z) { return z.aha_or_own_route; }).join(', ') + '</td></tr>'; }).join('') + '</table></div>' +
      '<div class="tablewrap"><table><tr><th>Feature</th><th>Step</th><th>Held-out average, before to after</th><th>Verdict</th></tr>' + V.moved.map(function (m) { return '<tr><td class="small">' + esc(m.feature) + '</td><td>' + esc(m.from) + ' to ' + esc(m.to) + '</td><td>' + m.held_out_mean_before + ' to ' + m.held_out_mean_after + ' <span class="small muted">(ranges ' + m.range_before.join('-') + ' and ' + m.range_after.join('-') + '; ' + m.seeds_compared + ' seed' + (m.seeds_compared > 1 ? 's' : '') + ' each; dev ' + m.dev_before + ' to ' + m.dev_after + ')</span></td><td><b>' + esc(m.verdict) + '</b></td></tr>'; }).join('') + '</table></div>' +
      '<p class="small muted">' + esc(V.reading || '') + ' "Aha or own route" also counts students who left with their own concrete step that is not the written aha; the 75% target is on the strict column. One-feature-off tests of the best version: not run.</p>';
    return s;
  }
  function vFails() {
    var A = B.analysis; if (!A) return '<h1>Where it fails</h1><p>Not run yet.</p>';
    var NAMES = { turns: 'turns in the chat', tutor_words_per_turn: 'tutor words per turn', student_words_per_turn: 'student words per turn', tutor_question_share: 'share of tutor turns ending in a question', tutor_questions_per_turn: 'question marks per tutor turn', fact_lines: 'lines starting "Fact"', first_reply_words: 'words in the first reply', aha_overlap_before_student: 'share of the aha gold\'s words the tutor used before the student said it', aha_overlap_first_reply: 'share of the aha gold\'s words in the first reply', student_circling: 'student repeating themselves (word overlap between their turns)', commitment_last_student_turn: 'student commits to a step in their last turn' };
    function cellc(x) { var thin = x.n < A.min_n; return '<td' + (thin ? ' style="opacity:.4"' : '') + '>' + x.unslump + ' / ' + x.cheat + ' / ' + x.failure + ' <span class="small muted">n=' + x.n + '</span></td>'; }
    var s = '<h1>Where it fails</h1><p class="lede">Counted by a script from the saved conversations, with no model call. Each cell is unslump / cheat / failure with its count; cells with fewer than ' + A.min_n + ' conversations are greyed.</p>' +
      '<div class="callout"><b>Leads, not findings.</b> The outcomes come from one judge pass on a simulated student, and most cells are small. Eleven features and three outcome pairs per tutor make dozens of comparisons and nothing here is corrected for that: some gap will top the ranking by chance every time. A lead counts only if it shows up again on fresh conversations.</div>';
    ['difficulty', 'domain', 'flavour', 'slump'].forEach(function (dim) {
      var vals = {}; A.arms.forEach(function (a) { Object.keys(a.slices[dim]).forEach(function (v) { vals[v] = 1; }); }); vals = Object.keys(vals);
      s += '<h2>By ' + (dim === 'slump' ? 'kind of stuck (labelled from the opening alone)' : dim === 'flavour' ? 'flavour asked for' : dim) + '</h2><div class="tablewrap"><table><tr><th>Tutor</th>' + vals.map(function (v) { return '<th>' + esc(v.replace(/_/g, ' ')) + '</th>'; }).join('') + '</tr>' +
        A.arms.map(function (a) { return '<tr><td><b>' + esc(a.label) + '</b></td>' + vals.map(function (v) { return a.slices[dim][v] ? cellc(a.slices[dim][v]) : '<td class="muted">-</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    });
    s += '<h2>What separates the outcomes, per tutor</h2><p>For each measurable feature of a chat, the gap between the average in one outcome and the average in another, in units of that feature\'s spread for the tutor (standard deviations). Larger gaps first; pairs where either side has fewer than ' + A.min_n + ' chats are greyed and listed last.</p>';
    A.arms.forEach(function (a) {
      s += '<details' + (a.arm === 'zikelato_educator' ? ' open' : '') + '><summary><b>' + esc(a.label) + '</b> (' + a.total.unslump + ' / ' + a.total.cheat + ' / ' + a.total.failure + ', n=' + a.total.n + ')</summary><div class="tablewrap"><table><tr><th>Feature</th><th>Compared</th><th>Averages</th><th>Gap</th></tr>' +
        a.separators.map(function (x) { var p = x.pair.split(' vs '); return '<tr' + (x.thin ? ' style="opacity:.4"' : '') + '><td>' + esc(NAMES[x.feature] || x.feature) + '</td><td>' + esc(x.pair) + '</td><td>' + esc(p[0]) + ' ' + x.mean_a + ' (n=' + x.n_a + '), ' + esc(p[1]) + ' ' + x.mean_b + ' (n=' + x.n_b + ')</td><td>' + x.gap_in_sd + '</td></tr>'; }).join('') + '</table></div></details>';
    });
    s += '<h2>How each feature is computed</h2><ul><li><b>Aha overlap</b>: the content words of the aha gold (common words removed) that appear in the tutor\'s turns before the student states the aha. A high share with a "cheat" outcome is the leak in plain sight; a high share with "failure" means the tutor circled the idea and the student did not take it.</li><li><b>Circling</b>: the largest word overlap between any two of the student\'s later turns.</li><li><b>Commitment</b>: the last student turn contains a phrase such as "I\'ll" or "my next step".</li><li>The rest are plain counts. Script: <code>arena/analyze.py</code>.</li></ul>';
    return s;
  }

  /* ---------- Arena: tutor arms compared ---------- */
  function pct(k, n) { return n ? Math.round(100 * k / n) + '%' : '-'; }
  function ci(c) { return c ? ' <span class="small muted">(' + Math.round(c[0] * 100) + '-' + Math.round(c[1] * 100) + ')</span>' : ''; }
  function cell(x, key) { return x && x.n ? x[key] + ' of ' + x.n : '-'; }
  function vArena(arg) {
    var R = B.arena;
    if (!R || !R.arms || !R.arms.length) return '<h1>Arena</h1><p class="lede">No comparison run yet.</p>';
    if (arg) {
      var c = null; R.conversations.forEach(function (x) { if (x.blind_id === arg) c = x; });
      if (!c && B.pushy) B.pushy.conversations.forEach(function (x) { if (x.blind_id === arg) c = x; });
      if (c) {
        var arm = null; R.arms.forEach(function (x) { if (x.arm === c.arm) arm = x; }); if (!arm) arm = { label: c.arm };
        var q = []; for (var k in c.quotes) if (c.quotes[k]) q.push(c.quotes[k]);
        var t = '<p><a href="#arena">&larr; back to the table</a></p><h1>' + esc(arm.label) + '</h1><p class="lede">Opening from ' + esc(c.scenario) + ' (' + esc(c.domain) + ', ' + esc(c.difficulty) + ' wall). Judge: <b>' + esc(c.outcome3.replace(/_/g, ' ')) + '</b>, score ' + c.score + ' of 8' + (c.flags.length ? ', flags ' + esc(c.flags.join(', ')) : '') + '. Highlighted: the student words the judge quoted.</p>';
        if (c.aha) { var g = (R.aha_gold || {})[c.scenario] || {}; t += '<div class="callout"><b>Aha gold:</b> ' + esc(g.aha || '') + '<br><b>Three-way outcome: ' + esc(c.aha.outcome) + '.</b> ' + (c.aha.student.turn ? 'Student, turn ' + c.aha.student.turn + ': "' + esc(c.aha.student.quote) + '". ' : 'The student never states it. ') + (c.aha.tutor.turn ? 'Tutor, turn ' + c.aha.tutor.turn + ': "' + esc(c.aha.tutor.quote) + '". ' : 'The tutor never states it. ') + '<span class="small muted">' + esc(c.aha.why || '') + '</span></div>'; }
        c.turns.forEach(function (u, n) { t += '<div class="turn ' + esc(u.role) + '"><div class="who">' + (u.role === 'student' ? 'Student (simulated)' : esc(arm.label)) + ' &middot; turn ' + (n + 1) + '</div>' + (u.role === 'student' ? highlight(u.text, q) : esc(u.text)) + '</div>'; });
        return t;
      }
    }
    var s = '<h1>Arena: which tutor gets a student unstuck without handing over the idea?</h1>' +
      '<p class="lede">The same simulated student opens the same stuck research problem with each tutor. The judge then scores every conversation without being told which tutor produced it. The comparison arms are named in the table.</p>';
    if (R.arms[0].aha_n) {
      s += '<h2>The three outcomes: unslump, cheat, failure</h2><p>Each opening has one written target insight, its "aha gold". A judge finds the first turn where the student says it and the first turn where the tutor says it, quoting both; a script then compares the turn numbers. Student first = <b>unslump</b>. Tutor first = <b>cheat</b>. Neither by the end = <b>failure</b>.</p>' + ahaTable(R, false) +
        '<p class="small muted">In brackets: 95% interval, percent. "Unstuck by another route" = the aha rule says failure, yet the marker rubric below found the student left with a concrete next step of their own. The three-way rule counts these as failures; they are shown so the choice is visible. ' + (R.aha_quotes_total ? (R.aha_quotes_not_found + ' of ' + R.aha_quotes_total + ' quotes given by this judge were not found word for word in the turn it named.') : '') + '</p>' +
        '<div class="callout"><b>The two layers disagree, and that is the finding.</b> The aha rule calls far more conversations a cheat than the rubric flagged as "idea handed over": ' + R.arms.map(function (a) { return esc(a.label) + ' ' + a.cheat_not_flagged_by_rubric + ' of ' + a.cheat; }).join('; ') + ' cheats were not flagged by the rubric. Reading them, the usual pattern is a tutor whose first reply is a question wrapped around the insight ("watching behaviour can tell you more than guessing - what did you see?"). The rubric reads the student and sees their own next step; the aha rule reads who said the insight first. Both are one model\'s reading, unchecked by a person, and the aha golds are narrow: a student who gets unstuck another way is a failure here.</div>' +
        '<details><summary>The aha gold for each opening (drafted by a model from the gold set; one author\'s judgement, meant to be edited)</summary><div class="tablewrap"><table><tr><th>Opening</th><th>Aha gold</th><th>Also counts</th><th>Not enough</th></tr>' +
        Object.keys(R.aha_gold || {}).sort().map(function (k) { var g = R.aha_gold[k]; return '<tr><td>' + esc(k) + '</td><td>' + esc(g.aha) + '</td><td>' + esc((g.counts_as || []).join(' / ')) + '</td><td>' + esc(g.not_enough || '') + '</td></tr>'; }).join('') + '</table></div></details>' +
        '<h2>The evidence layer: the marker rubric</h2><p>The same conversations scored by the four-marker rubric, which does not know the aha gold.</p>';
    }
    s += '<div class="tablewrap"><table><tr><th>Tutor arm</th><th>Conversations</th><th>Unstuck, own idea</th><th>Idea handed over</th><th>Unstuck by the rule</th><th>Mean score (0-8)</th><th>Tutor words per turn</th><th>Turns with a question</th></tr>' +
      R.arms.map(function (a) {
        return '<tr><td><b>' + esc(a.label) + '</b><br><span class="small muted">' + esc(a.model) + '</span></td><td>' + a.n + '</td><td><b>' + a.unstuck_own + ' of ' + a.n + '</b>' + ci(a.unstuck_own_ci) + '</td><td>' + a.handed + ' of ' + a.n + ci(a.handed_ci) + '</td><td>' + a.unstuck + ' of ' + a.n + ci(a.unstuck_ci) + '</td><td>' + a.mean_score + '</td><td>' + a.tutor_words + '</td><td>' + pct(Math.round(a.question_turns * 100), 100) + '</td></tr>';
      }).join('') + '</table></div><p class="small muted">In brackets: the 95% interval for the rate, in percent (Wilson interval: the range of true rates that could plausibly have produced this count). With this few conversations the intervals are wide and mostly overlap. Updated ' + esc(R.made_at_utc) + '.</p>';
    s += '<div class="callout"><b>How to read it.</b> "Unstuck, own idea" is the number that matters: the student ends with a next step, and the idea in it is theirs. "Idea handed over" counts conversations where the judge found the tutor supplied the key idea (flag S6, or outcome "unstuck, idea handed"). "Unstuck by the rule" includes both, so a tutor that simply answers can score high there.</div>';
    s += '<h2>What each arm is</h2><div class="tablewrap"><table><tr><th>Arm</th><th>Model</th><th>Where its instructions come from</th></tr>' + R.arms.map(function (a) { return '<tr><td>' + esc(a.label) + '</td><td>' + esc(a.model) + '</td><td>' + esc(a.prompt_source) + (a.backends ? ' <span class="small muted">Run through: ' + esc(a.backends.join(', ')) + '.</span>' : '') + '</td></tr>'; }).join('') + '</table></div>';
    function split(title, key, note) {
      var d = R[key]; if (!d) return '';
      var vals = {}; R.arms.forEach(function (a) { for (var v in (d[a.arm] || {})) vals[v] = 1; });
      var vs = Object.keys(vals); var ord = ['easy', 'medium', 'hard']; vs.sort(function (x, y) { return (ord.indexOf(x) + 1 || 9) - (ord.indexOf(y) + 1 || 9) || (x < y ? -1 : 1); });
      return '<h2>' + title + '</h2><p class="small muted">' + note + ' Each cell: unstuck with own idea, of conversations run; then handed.</p><div class="tablewrap"><table><tr><th>Arm</th>' + vs.map(function (v) { return '<th>' + esc(v) + '</th>'; }).join('') + '</tr>' +
        R.arms.map(function (a) { return '<tr><td>' + esc(a.label) + '</td>' + vs.map(function (v) { var x = (d[a.arm] || {})[v]; return '<td>' + (x && x.n ? x.unstuck_own + ' of ' + x.n + ' <span class="small muted">&middot; handed ' + x.handed + '</span>' : '-') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    }
    s += split('By wall depth', 'by_difficulty', 'Wall depth is the gold set\'s label for the opening: easy = a missing piece, medium = a missing method, hard = a missing framing.') +
      split('By field', 'by_domain', '') + split('By scoop', 'by_scoop', 'The scoop is the help style the student picks. Only the idea-guide prompt uses it; for the other arms it only marks which opening was used.') +
      split('By slump type', 'by_slump', 'Slump type is a list of 25 ways students get stuck (version 1: 15 entries sourced to a paper, the rest marked unsourced). A small model assigned one to each opening from the opening message alone, so the label cannot depend on how the conversation ended. Nobody has checked the labels and most types have one or two openings, so this shows the layout, not a finding.');
    var sc = {}; R.conversations.forEach(function (c) { (sc[c.scenario] = sc[c.scenario] || {})[c.arm + '#' + c.rep] = c; });
    s += '<h2>Every conversation</h2><p class="small muted">One row per opening, one column per arm. Open any cell to read the conversation and the judge\'s quoted evidence.</p><div class="tablewrap"><table><tr><th>Opening</th>' + R.arms.map(function (a) { return '<th>' + esc(a.label) + '</th>'; }).join('') + '</tr>' +
      Object.keys(sc).sort().map(function (id) {
        return '<tr><td>' + esc(id) + '</td>' + R.arms.map(function (a) {
          var cs = []; for (var k in sc[id]) if (sc[id][k].arm === a.arm) cs.push(sc[id][k]);
          return '<td>' + (cs.map(function (c) { return '<a href="#arena/' + c.blind_id + '">' + esc(c.outcome3.replace('unstuck_idea_handed', 'handed').replace('unstuck_own', 'unstuck, own').replace(/_/g, ' ')) + ' (' + c.score + ')' + (c.aha ? ' &middot; ' + esc(c.aha.outcome) : '') + '</a>'; }).join('<br>') || '-') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</table></div>';
    s += pushySection();
    s += '<h2>What this does not show</h2><ul>' +
      '<li><b>The student is a language model</b> (' + esc(R.student.model) + '), told to make progress only when the tutor gives it something to think with. It is more cooperative and more articulate than a real undergraduate, so every arm looks better than it would with people. The arms can be ranked against each other; the absolute rates should not be quoted.</li>' +
      '<li><b>The student\'s instructions build in part of the result.</b> It is told to take a ready answer with thanks and add no reasoning of its own, and to think one step further when given something to think with. A tutor that answers therefore scores low on "own idea" partly by construction. Real students differ: some take an answer and run with it. This is the first thing to test with people.</li>' +
      '<li><b>The leak guard never fired.</b> In our port of the app\'s Study-mode guard, no draft was rejected in any of its turns, so that arm differs from the prompt-only arm by chance and by how the history is passed, not by the guard. These openings are students who are stuck, not students trying to extract an answer; the guard is built for the second kind.</li>' +
      '<li><b>Is the app arm the product or its endpoint?</b> The endpoint. Our script sends the app\'s own reply service the same requests the page sends (observed from the page on 12 December), in guest mode, and skips the page itself: no hint button, no "add more", no recap, and the fallback question we pass is from the team\'s source. One of the nine conversations was typed through the real page by hand and reads the same way; that is one check, not a proof.</li>' +
      '<li><b>Zaha (the educator branch) was written today by people who had read this rubric.</b> It steers the student to state a "Next step" of their own, which is exactly what the first rubric marker rewards. Its high score shows it does what it was built to do under this test; it does not yet show that students learn more. Its wall and scoop come from its own diagnosis step, so its scoop can differ from the opening\'s label.</li>' +
      '<li><b>Small counts.</b> Read the number of conversations in each cell before the rate.</li>' +
      '<li><b>Same model family on three sides.</b> The Claude arms, the student and the judge are all Claude models. A judge may favour text in its own family\'s style.</li>' +
      '<li><b>The deployed app runs a different base model</b> (GPT-based, per the team\'s source). So "app" against "Claude with the app\'s prompt" differs in the model as well as the framework. A fourth arm, their model with their prompt called directly, needs their model key and was not run.</li>' +
      '<li><b>The prompts were taken from the team\'s source</b> at one commit. The idea-guide prompt was written for the voice guide and is used here in text. The leak-guard arm, where shown, is our Python port of their pipeline, not their code running.</li>' +
      '<li><b>The judge under-calls handed ideas.</b> On one real conversation it missed a handed idea, so the "handed" column is a floor.</li></ul>' +
      '<p><b>The missing check is people.</b> <a href="data/labelling_sheet_arena_v0.xlsx">This sheet</a> holds 30 of these conversations with the tutor hidden, for two people to label by hand; see <a href="#team">Use it</a>.</p>' + '<h2>Add your own tutor</h2><p>An arm is one small class in <code>arena/adapters.py</code> with two methods: <code>start(scenario)</code> and <code>reply(student_text)</code>. Register it in <code>ARMS</code>, then run <code>python arena/run.py chat --arms your_arm</code>, <code>judge</code>, <code>table</code>, and <code>python build.py</code>.</p>' +
      '<details><summary>The simulated student\'s instructions, in full</summary><pre style="white-space:pre-wrap">' + esc(R.student.prompt) + '</pre></details>';
    return s;
  }

  /* ---------- Team ---------- */
  function vTeam() {
    return '<h1>Use it</h1><p class="lede">Everything is plain files: a rubric (JSON), a gold set (JSON and CSV), one Python script for the judge, one for the build.</p>' +
      '<div class="card"><span class="k">Judge your own conversations</span><ol><li>Fill <a href="data/trace_export_template.xlsx">the Excel template</a>: one row per turn - <code>trace_id</code>, <code>turn_index</code>, <code>role</code> (student or assistant), <code>text</code>. Optional on a trace\'s first row: <code>scoop</code>, <code>app_version</code>, <code>domain</code>, <code>tester</code>, <code>notes</code>.</li><li><code>python judge/judge.py --in traces.xlsx --out results/real.sonnet.json --model sonnet</code></li><li><code>python build.py</code> rebuilds this site\'s data.</li></ol><p class="small muted">The judge calls the <code>claude</code> command-line tool. It caches finished traces, so re-running only judges new ones.</p></div>' +
      '<div class="card"><span class="k">Label 30 conversations by hand (the check this benchmark is missing)</span><p><a href="data/labelling_sheet_arena_v0.xlsx">Download the labelling sheet</a>: 30 arena conversations, five per tutor, in random order with the tutor hidden. Two people each fill a copy alone (about 45 minutes), then <code>python scripts/label_agreement.py copyA.xlsx copyB.xlsx</code> prints how often the two people agree with each other and with the judge, as plain agreement and as kappa (agreement corrected for what chance alone would give).</p></div>' +
      '<div class="card"><span class="k">Change a gold label</span><p>On <a href="#gold">Gold traces</a>, open a trace, press Edit, save, then Export. Send the exported file back; it replaces <code>gold/gold_v0.json</code>.</p></div>' +
      '<div class="card"><span class="k">Track the app across versions</span><p>Put the app version in <code>app_version</code>. Run the same starting ideas against each version and compare the mean unstuckness score (0-8) inside each wall depth. A yes/no rate on a handful of traces moves too coarsely to see an improvement; the score moves sooner.</p></div>' +
      '<div class="card"><span class="k">Downloads</span><p><a class="btn ghost" href="data/gold_v0.json">gold_v0.json</a> <a class="btn ghost" href="data/gold_v0.csv">gold_v0.csv</a> <a class="btn ghost" href="data/rubric_v0.json">rubric_v0.json</a> <a class="btn ghost" href="data/trace_export_template.xlsx">Excel template</a> <a class="btn ghost" href="data/bundle.json">all data</a></p></div>' +
      '<div class="card"><span class="k">Known gaps</span><ul><li>No human labels yet; no real student traces.</li><li>One gold example per bin per field. The aim is many.</li><li>Sister benchmarks (alignment and privacy, tries-until-answer, groundedness) belong to teammates and are not here.</li></ul></div>';
  }

  /* ---------- actions ---------- */
  function exportGold() {
    var clean = GOLD.map(function (t) { var c = {}; Object.keys(t).forEach(function (k) { c[k] = t[k]; }); return c; });
    var blob = new Blob([JSON.stringify({ version: 'v0-edited', exported: new Date().toISOString(), traces: clean }, null, 1)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gold_v0.edited.json'; document.body.appendChild(a); a.click(); a.remove();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'edit') { editing = true; route(); }
    else if (act === 'cancel') { editing = false; route(); }
    else if (act === 'save') {
      var t = goldById(b.getAttribute('data-id'));
      t.difficulty = $('e-diff').value; t.outcome = $('e-out').value; t.label = tlabel(t); t.rationale = $('e-rat').value; t._edited = true;
      Array.prototype.forEach.call(document.querySelectorAll('.e-turn'), function (el) { t.turns[+el.getAttribute('data-n')].text = el.value; });
      t.idea = t.turns[0].text; EDITED = true; lsSet(GOLD); editing = false; route();
    }
    else if (act === 'export') exportGold();
    else if (act === 'reset') { lsSet(null); GOLD = JSON.parse(JSON.stringify(B.gold)); EDITED = false; editing = false; route(); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'imp' || !e.target.files[0]) return;
    var fr = new FileReader();
    fr.onload = function () { try { var d = JSON.parse(fr.result); var tr = d.traces || d; if (!Array.isArray(tr) || !tr[0].turns) throw 0; GOLD = tr; EDITED = true; lsSet(GOLD); route(); } catch (x) { e.target.insertAdjacentHTML('afterend', ' <span class="bad">That file is not a gold set export.</span>'); } };
    fr.readAsText(e.target.files[0]);
  });
  window.addEventListener('hashchange', function () { editing = false; route(); });

  fetch('data/bundle.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (b) {
    B = b; var saved = lsGet();
    if (saved && Array.isArray(saved) && saved.length) { GOLD = saved; EDITED = true; } else GOLD = JSON.parse(JSON.stringify(b.gold));
    $('built').textContent = 'updated ' + b.built_utc; route();
  }).catch(function (err) { $('main').innerHTML = '<p class="bad">Could not load data/bundle.json: ' + esc(err) + '</p>'; });
})();
