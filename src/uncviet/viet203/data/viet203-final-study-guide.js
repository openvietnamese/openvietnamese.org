/* VIET 203 (UNC Viet) — Ôn tập cuối kỳ · Final study guide · ≈ 60 minutes (two sittings are fine)
   Scope (Huy, 2026-11-30): Bài 1 Mùa hè (T1–T3), Bài 2 Ẩm thực (T1–T3), Bài 3 Sức khỏe & Cân bằng (T1–T3)
   and Bài 4 T3 Thư gửi người thân ONLY (not Bài 4 T1 rules/modals, not T2 family outings).
   Built for a scenario-based IPA final (interpretive → interpersonal → presentational) on the same content.
   High-frequency words are taken from _source/viet203/VIET203-Vocabulary-Bai1-4.md; grammar from the module pages'
   grammar boxes (m1 v2, m2, m3) and the M4 T3 package (_source/viet203/m4t3-package.md).
   The rehearsal scenario (Minh Anh's letter) is original practice material, not the exam.
   Engine: ../assets/bv.js (copy of the VIET 101 homework engine). */
(function () {

window.BV_CHAPTER = {
  id: 1,   // must be a number (completion code); the report reads “Ôn tập cuối kỳ 1”
  titleVi: "Ôn tập cuối kỳ · Bài 1–3 và Bài 4 T3",
  titleEn: "Final study guide · Modules 1–3 and Module 4 Task 3",
  description: "VIET 203 final study guide: the high-frequency words, grammar and task language of Modules 1–3 and Module 4 Task 3, then a full scenario-based IPA rehearsal (read, talk, write). About 60 minutes.",
  color: "#1e4f7a",
  badge: { icon: "🧭", name: "Sẵn sàng thi · Ready for the final" },
  rubricLevels: [
    { vi: "Cần cố gắng", en: "Developing" },
    { vi: "Đạt", en: "Meets" },
    { vi: "Xuất sắc", en: "Exceeds" },
  ],

  cando: [
    { vi: "Tôi có thể kể về mùa hè của tôi theo trình tự, có cảm xúc.", en: "I can tell about my summer in order, with feelings." },
    { vi: "Tôi có thể gọi món, yêu cầu thay đổi, và nhận xét một món ăn.", en: "I can order food, ask for changes, and review a dish." },
    { vi: "Tôi có thể nói về áp lực và sức khỏe, và đưa ra lời khuyên.", en: "I can talk about stress and health, and give advice." },
    { vi: "Tôi có thể viết thư với bố cục, lời chào và lời kết phù hợp.", en: "I can write a letter with the right parts, salutation and ending." },
    { vi: "Tôi có thể đọc một tình huống, trả lời bằng lời nói, rồi viết phản hồi.", en: "I can read a scenario, respond aloud, then write a reply (the IPA cycle)." },
  ],

  tabs: [

    /* ═══════════════ BẮT ĐẦU ═══════════════ */
    {
      id: "overview", icon: "🎯", label: "Bắt đầu",
      intro: { vi: "Ôn tập cuối kỳ · khoảng 60 phút · bạn có thể làm hai lần.", en: "Final review · about 60 minutes · fine to split into two sittings." },
      blocks: [
        { type: "html", title: { vi: "Bài thi cuối kỳ: IPA theo tình huống", en: "The final: a scenario-based IPA" }, html: `
          <p>The final is one <strong>scenario</strong> with three linked tasks. What you read in Part 1 feeds what you say in Part 2 and write in Part 3. It draws on <strong>Bài 1, 2, 3</strong> and <strong>Bài 4 · Task 3 (letters)</strong> only.</p>
          <div class="table-scroll"><table class="culture-table">
            <tr><th>Phần · Mode</th><th>Bạn làm gì · What you do</th><th>Ôn gì · Review</th></tr>
            <tr><td>📖 Hiểu · Interpretive</td><td>Read or listen to a message, a letter, an ad or a recipe; find the key details; guess why</td><td>Word lists · reading for detail</td></tr>
            <tr><td>💬 Giao tiếp · Interpersonal</td><td>Talk in role: answer questions, ask back, react, order, give advice, solve a problem</td><td>Question and reaction phrases · ordering · advice</td></tr>
            <tr><td>✍️ Trình bày · Presentational</td><td>Write (or record) for a reader: a letter, a summer story, a food review, an advice piece</td><td>Connectors · letter parts · register</td></tr>
          </table></div>
          <h4>Today’s plan</h4>
          <div class="table-scroll"><table class="culture-table">
            <tr><th>Phần · Part</th><th>Bạn sẽ làm · What you do</th><th>⏱</th></tr>
            <tr><td>☀️ Bài 1</td><td>Summer: past and future, telling events in order</td><td>8′</td></tr>
            <tr><td>🍜 Bài 2</td><td>Food: recipes, ordering, reviews</td><td>9′</td></tr>
            <tr><td>💪 Bài 3</td><td>Health: stress, cause and effect, advice</td><td>9′</td></tr>
            <tr><td>✉️ Bài 4 · T3</td><td>Letters: parts, salutations, answering a letter</td><td>6′</td></tr>
            <tr><td>🎭 Diễn tập</td><td>A full IPA rehearsal: read → talk → write</td><td>25′</td></tr>
            <tr><td>📊 Nộp bài</td><td>Rate yourself · download the report</td><td>3′</td></tr>
          </table></div>
          <h4>Three habits that raise your score</h4>
          <ul>
            <li><strong>Answer, then add.</strong> One answer + one detail + one feeling: <em>Mình đi Đà Lạt. Mình ở đó bốn ngày. Mình thấy rất thảnh thơi.</em></li>
            <li><strong>Keep the conversation going.</strong> React and ask back: <em>Vậy à? · Còn bạn thì sao?</em></li>
            <li><strong>Match the reader.</strong> Pick your pronouns (mình – bạn, con – mẹ, em – cô) and keep them all the way through.</li>
          </ul>
          <p><small>Tip: tap <strong>EN</strong> in the header to show or hide English · 🐢 slows the voice down. Want every word with recordings? Use the <a href="/uncviet/viet203/vocab/" target="_blank" rel="noopener">Bài 1–4 vocabulary hub</a>. Your progress is saved in this browser.</small></p>` },

        { type: "cando", phase: "before",
          title: { vi: "Bạn tự tin đến đâu?", en: "Before you start: how confident are you?" },
          instr: { vi: "Chọn một mức cho mỗi câu. Cuối bài bạn sẽ chọn lại.", en: "Rate each statement. You’ll rate them again at the end." } },
      ],
    },

    /* ═══════════════ BÀI 1 · MÙA HÈ ═══════════════ */
    {
      id: "m1", icon: "☀️", label: "Bài 1",
      intro: { vi: "Mùa hè của tôi: kể chuyện đã qua, nói về kế hoạch, sắp xếp ý theo trình tự.", en: "My summer: tell what happened, talk about plans, put events in order." },
      blocks: [
        { type: "vocab", id: "v1", strand: "language", mins: 3,
          title: { vi: "Từ vựng trọng tâm · Mùa hè", en: "Key words: summer" },
          words: [
            { vi: "đi du lịch", en: "to travel" },
            { vi: "đi làm thêm", en: "to work part-time" },
            { vi: "học hè", en: "to take summer classes" },
            { vi: "thực tập", en: "to do an internship" },
            { vi: "về quê thăm ông bà", en: "to visit one’s grandparents back home" },
            { vi: "nghỉ ngơi", en: "to rest, relax" },
            { vi: "học bổng", en: "scholarship" },
            { vi: "kế hoạch", en: "plan" },
            { vi: "đổi kế hoạch", en: "to change plans" },
            { vi: "bị hủy", en: "to be canceled" },
            { vi: "mong chờ", en: "to look forward to" },
            { vi: "bận rộn", en: "busy" },
            { vi: "thảnh thơi", en: "carefree" },
            { vi: "đáng nhớ", en: "memorable" },
            { vi: "hào hứng", en: "excited" },
            { vi: "trải nghiệm", en: "experience; to experience" },
            { vi: "kỷ niệm", en: "memory, keepsake" },
          ] },

        { type: "html", title: { vi: "Ngữ pháp và mẫu câu · Bài 1", en: "Grammar and phrases: Module 1" }, html: `
          <div class="table-scroll"><table class="ex-table">
            <tr><td><strong>Thời gian · Time</strong>: <em>đã</em> (past) · <em>vừa</em> (just) · <em>đang</em> (now) · <em>sẽ / định</em> (future, plan)<br>Mùa hè vừa rồi mình <strong>đã</strong> đi thực tập. Mùa hè sau mình <strong>sẽ</strong> về quê. <button class="tts" data-say="Mùa hè vừa rồi mình đã đi thực tập. Mùa hè sau mình sẽ về quê.">🔊</button></td><td>đã · sẽ</td></tr>
            <tr><td><strong>Trình tự · Sequence</strong>: <em>Trước hết … Rồi / Sau đó … Ngoài ra … Đặc biệt … Cuối cùng …</em> · <em>đầu hè … cuối hè …</em><br><strong>Đầu hè</strong> mình đi làm thêm, <strong>sau đó</strong> mình đi Huế. <button class="tts" data-say="Đầu hè mình đi làm thêm, sau đó mình đi Huế.">🔊</button></td><td>từ nối</td></tr>
            <tr><td><strong>bị + V</strong> (something bad happened to you): <em>bị hủy, bị ốm</em><br>Vé máy bay <strong>bị hủy</strong> vì bão, <strong>thay vào đó</strong> mình ở nhà. <button class="tts" data-say="Vé máy bay bị hủy vì bão, thay vào đó mình ở nhà.">🔊</button></td><td>bị</td></tr>
            <tr><td><strong>Dù … vẫn …</strong> (although … still) · <strong>không … mấy</strong> (not very)<br><strong>Dù</strong> bận rộn, mình <strong>vẫn</strong> thấy vui. Mùa hè này <strong>không</strong> thảnh thơi <strong>mấy</strong>. <button class="tts" data-say="Dù bận rộn, mình vẫn thấy vui. Mùa hè này không thảnh thơi mấy.">🔊</button></td><td>dù · mấy</td></tr>
            <tr><td><strong>Nếu … thì … sẽ …</strong> (a future plan)<br><strong>Nếu</strong> có học bổng <strong>thì</strong> mình <strong>sẽ</strong> đi Việt Nam. <button class="tts" data-say="Nếu có học bổng thì mình sẽ đi Việt Nam.">🔊</button></td><td>nếu</td></tr>
          </table></div>
          <h4>💬 Talk phrases (T2)</h4>
          <p><em>Lâu quá không gặp! · Dạo này khỏe không? · Mùa hè của bạn thế nào? · Nghe nói bạn đã đi …, phải không? · Vậy à? · Trời ơi! · Rồi sao nữa? · Còn bạn thì sao?</em> <button class="tts" data-say="Lâu quá không gặp! Mùa hè của bạn thế nào? Nghe nói bạn đã đi Đà Lạt, phải không?">🔊</button></p>
          <h4>✍️ Writing frame (T3)</h4>
          <p>Where and when → what you did, in order → one problem or surprise → how you felt (<em>vui vẻ, mệt, nhẹ nhõm, tiếc</em>) → next summer (<em>Mùa hè sau, mình sẽ …</em>).</p>` },

        { type: "mc", id: "q1", strand: "language", mins: 3,
          title: { vi: "Kiểm tra nhanh · Bài 1", en: "Quick check: Module 1" },
          instr: { vi: "Chọn từ đúng.", en: "Choose the right words." },
          items: [
            { q: "Mùa hè vừa rồi, mình ___ đi thực tập ở Raleigh hai tháng.", opts: ["đã", "sẽ", "định"], correct: "đã" },
            { q: "Mùa hè sau, mình ___ về quê thăm ông bà.", opts: ["sẽ", "đã", "vừa"], correct: "sẽ" },
            { q: "Mình định đi Đà Nẵng, nhưng vé máy bay ___ hủy vì bão.", opts: ["bị", "được", "cho"], correct: "bị", why: { "được": "Được is for good things that happen to you (được học bổng). A canceled flight is bad news: bị." } },
            { q: "Trước hết, mình học tiếng Việt ở Hà Nội. ___, mình đi Vịnh Hạ Long.", opts: ["Sau đó", "Tuy nhiên", "Trước hết"], correct: "Sau đó" },
            { q: "Dù bận rộn, mình ___ thấy mùa hè này rất đáng nhớ.", opts: ["vẫn", "nên", "mà còn"], correct: "vẫn" },
            { q: "Bạn của bạn nói: “Mình vừa đi Việt Nam về!” Bạn đáp lại tự nhiên nhất:", opts: ["Vậy à? Bạn đi đâu, đi bao lâu?", "Trân trọng.", "Mình dừng bút đây."], correct: "Vậy à? Bạn đi đâu, đi bao lâu?", explain: "React (Vậy à?) and ask for details: that keeps an interpersonal task going." },
          ] },
      ],
    },

    /* ═══════════════ BÀI 2 · ẨM THỰC ═══════════════ */
    {
      id: "m2", icon: "🍜", label: "Bài 2",
      intro: { vi: "Ẩm thực: nấu ăn theo các bước, gọi món theo ý mình, nhận xét món ăn và quán ăn.", en: "Food: cook step by step, order the way you like it, review dishes and places." },
      blocks: [
        { type: "vocab", id: "v2", strand: "language", mins: 3,
          title: { vi: "Từ vựng trọng tâm · Ẩm thực", en: "Key words: food" },
          words: [
            { vi: "xào", en: "to stir-fry" },
            { vi: "chiên", en: "to fry (Southern; Northern: rán)" },
            { vi: "luộc", en: "to boil" },
            { vi: "nướng", en: "to grill, roast" },
            { vi: "thái", en: "to slice" },
            { vi: "trộn", en: "to mix, toss" },
            { vi: "thực đơn", en: "menu" },
            { vi: "gọi món", en: "to order (food)" },
            { vi: "một tô", en: "one bowl (Southern; Northern: một bát)" },
            { vi: "không lấy", en: "without, hold the …" },
            { vi: "để riêng", en: "on the side" },
            { vi: "dị ứng", en: "to be allergic" },
            { vi: "tính tiền", en: "to pay the bill; Check, please" },
            { vi: "hương vị", en: "flavor, taste" },
            { vi: "giòn", en: "crispy" },
            { vi: "cay", en: "spicy" },
            { vi: "nhạt", en: "bland" },
            { vi: "hài lòng", en: "satisfied" },
          ] },

        { type: "html", title: { vi: "Ngữ pháp và mẫu câu · Bài 2", en: "Grammar and phrases: Module 2" }, html: `
          <div class="table-scroll"><table class="ex-table">
            <tr><td><strong>Công thức · Recipe (T1)</strong>: verb first + <em>Trước tiên … Sau đó … Cuối cùng … là xong.</em><br><strong>Trước tiên</strong>, rửa sạch thịt. <strong>Sau đó</strong>, xào với hành khoảng 5 phút. <strong>Cuối cùng</strong>, thêm nước mắm <strong>là xong</strong>. <button class="tts" data-say="Trước tiên, rửa sạch thịt. Sau đó, xào với hành khoảng năm phút. Cuối cùng, thêm nước mắm là xong.">🔊</button></td><td>câu mệnh lệnh</td></tr>
            <tr><td><strong>Gọi món · Ordering (T2)</strong>: <em>Em ơi! · Cho em xin thực đơn.</em><br><strong>Cho</strong> + em/anh/chị + số + <strong>đơn vị</strong> + món: <strong>Cho em</strong> hai <strong>bát</strong> phở bò. <button class="tts" data-say="Em ơi! Cho em hai bát phở bò.">🔊</button></td><td>cho + …</td></tr>
            <tr><td><strong>Your way</strong>: <em>không lấy</em> (none) · <em>ít</em> (less) · <em>để riêng</em> (on the side) · <em>Em bị dị ứng …</em><br>Một ly cà phê sữa đá <strong>ít đường</strong>, tương ớt <strong>để riêng</strong> ạ. <button class="tts" data-say="Một ly cà phê sữa đá ít đường, tương ớt để riêng ạ.">🔊</button></td><td>tùy chỉnh</td></tr>
            <tr><td><strong>Nhận xét · Review (T3)</strong>: <em>không những … mà còn …</em> · <em>khiến cho + ai + adj</em> · <em>không … mấy</em> · <em>Nói chung, …</em> · <em>Tạm được.</em><br>Phở ở đây <strong>không những</strong> ngon <strong>mà còn</strong> rẻ. Nhân viên niềm nở <strong>khiến cho</strong> tôi rất hài lòng. <button class="tts" data-say="Phở ở đây không những ngon mà còn rẻ. Nhân viên niềm nở khiến cho tôi rất hài lòng.">🔊</button></td><td>nhận xét</td></tr>
          </table></div>
          <p><strong>Bắc ↔ Nam:</strong> bát ↔ tô · cốc ↔ ly · rán ↔ chiên · lạc ↔ đậu phộng · thịt lợn ↔ thịt heo · xì dầu ↔ nước tương.</p>
          <p><strong>Review frame:</strong> the place and the dish → taste and texture (2–4 adjectives) → service and price → <em>Nói chung, …</em> → should people try it?</p>` },

        { type: "builder", id: "b2", strand: "language", mins: 3,
          title: { vi: "Xếp câu · Gọi món và nhận xét", en: "Build sentences: ordering and reviewing" },
          items: [
            { en: "Two bowls of beef phở for me, no scallions.", tiles: ["Cho", "em", "hai bát", "phở bò,", "không lấy", "hành lá"], answer: "Cho em hai bát phở bò, không lấy hành lá." },
            { en: "One iced milk coffee, less sugar.", tiles: ["Cho", "anh", "một ly", "cà phê sữa đá,", "ít đường"], answer: "Cho anh một ly cà phê sữa đá, ít đường." },
            { en: "First, slice the beef very thin.", tiles: ["Trước tiên,", "thái", "thịt bò", "thật mỏng"], answer: "Trước tiên, thái thịt bò thật mỏng." },
            { en: "The spring rolls are not only crispy but also fragrant.", tiles: ["Chả giò", "không những", "giòn", "mà còn", "thơm"], answer: "Chả giò không những giòn mà còn thơm." },
          ] },

        { type: "mc", id: "q2", strand: "language", mins: 3,
          title: { vi: "Kiểm tra nhanh · Bài 2", en: "Quick check: Module 2" },
          items: [
            { q: "Để làm trứng ___, bạn cho trứng vào nước sôi khoảng tám phút.", opts: ["luộc", "xào", "nướng"], correct: "luộc" },
            { q: "Bạn bị dị ứng đậu phộng. Bạn nói với người bán:", opts: ["Cho em một tô bún, không lấy đậu phộng nhé. Em bị dị ứng.", "Cho em thêm đậu phộng nhé.", "Em thích đậu phộng lắm."], correct: "Cho em một tô bún, không lấy đậu phộng nhé. Em bị dị ứng." },
            { q: "Ăn xong, bạn muốn trả tiền. Bạn gọi:", opts: ["Em ơi, tính tiền!", "Em ơi, để riêng!", "Em ơi, thực đơn!"], correct: "Em ơi, tính tiền!" },
            { q: "Đồ ăn ở quán này ___ rẻ mấy.", opts: ["không", "rất", "hơi"], correct: "không", explain: "không + adj + mấy = not very …" },
            { q: "Thái độ lạnh lùng của nhân viên ___ tôi thất vọng.", opts: ["khiến cho", "nhờ vào", "miễn là"], correct: "khiến cho" },
          ] },
      ],
    },

    /* ═══════════════ BÀI 3 · SỨC KHỎE ═══════════════ */
    {
      id: "m3", icon: "💪", label: "Bài 3",
      intro: { vi: "Sức khỏe và cân bằng: nói về áp lực, nguyên nhân và kết quả, và đưa ra lời khuyên.", en: "Health and balance: talk about stress, causes and results, and give advice." },
      blocks: [
        { type: "vocab", id: "v3", strand: "language", mins: 3,
          title: { vi: "Từ vựng trọng tâm · Sức khỏe", en: "Key words: health" },
          words: [
            { vi: "áp lực", en: "pressure" },
            { vi: "giảm căng thẳng", en: "to reduce stress" },
            { vi: "lo lắng", en: "worried" },
            { vi: "mệt mỏi", en: "tired, exhausted" },
            { vi: "tự tin", en: "confident" },
            { vi: "tích cực", en: "positive" },
            { vi: "tiêu cực", en: "negative" },
            { vi: "sức khỏe tinh thần", en: "mental health" },
            { vi: "cân bằng", en: "to balance; balance" },
            { vi: "chế độ ăn uống", en: "diet (in general)" },
            { vi: "thói quen xấu", en: "bad habit" },
            { vi: "hạn chế", en: "to limit" },
            { vi: "cải thiện", en: "to improve" },
            { vi: "dành", en: "to spend (time)" },
            { vi: "lời khuyên", en: "advice" },
            { vi: "vận động", en: "to move, exercise" },
            { vi: "nguy cơ", en: "risk" },
            { vi: "động viên", en: "to encourage" },
            { vi: "mất ngủ", en: "insomnia, can’t sleep" },
          ] },

        { type: "html", title: { vi: "Ngữ pháp và mẫu câu · Bài 3", en: "Grammar and phrases: Module 3" }, html: `
          <div class="table-scroll"><table class="ex-table">
            <tr><td><strong>Nguyên nhân → kết quả · Cause → result (T1)</strong>: <em>A khiến cho / làm cho B + adj</em> · <em>A dẫn đến B</em> · <em>A gây ra B</em><br>Áp lực thi cử <strong>khiến cho</strong> sinh viên mất ngủ. Thức khuya <strong>dẫn đến</strong> mệt mỏi. <button class="tts" data-say="Áp lực thi cử khiến cho sinh viên mất ngủ. Thức khuya dẫn đến mệt mỏi.">🔊</button></td><td>khiến cho</td></tr>
            <tr><td><strong>Thay đổi dần · Change over time</strong>: <em>ngày càng / càng ngày càng + adj</em> · <em>càng … càng …</em> (no <em>hơn</em>, no <em>nhất</em>)<br>Cuộc sống <strong>ngày càng</strong> bận rộn. Bạn <strong>càng</strong> thức khuya <strong>càng</strong> mệt. <button class="tts" data-say="Cuộc sống ngày càng bận rộn. Bạn càng thức khuya càng mệt.">🔊</button></td><td>càng</td></tr>
            <tr><td><strong>Lời khuyên · Advice (T2)</strong>: <em>Nếu tôi là bạn thì tôi sẽ … · Theo tôi, … · Tôi nghĩ là … · Bạn nên / không nên …</em><br><strong>Nếu tôi là bạn thì tôi sẽ</strong> hạn chế cà phê và đi ngủ sớm hơn. <button class="tts" data-say="Nếu tôi là bạn thì tôi sẽ hạn chế cà phê và đi ngủ sớm hơn.">🔊</button></td><td>khuyên</td></tr>
            <tr><td><strong>đủ / thiếu / thừa</strong> (enough / short of / too much) · <strong>miễn là</strong> (as long as)<br>Tôi <strong>thiếu</strong> ngủ. Tập gì cũng được, <strong>miễn là</strong> bạn vận động mỗi ngày. <button class="tts" data-say="Tôi thiếu ngủ. Tập gì cũng được, miễn là bạn vận động mỗi ngày.">🔊</button></td><td>miễn là</td></tr>
            <tr><td><strong>Bài viết · Article (T3)</strong>: <em>một cách + adj</em> · <em>Nhờ vào …</em> (good result) · <em>…, kết quả là …</em> · <em>Do …</em> · <em>Mặc dù … nhưng …</em> · <em>Chính vì vậy, …</em><br><strong>Nhờ vào</strong> đi bộ mỗi ngày, tôi ngủ ngon hơn <strong>một cách đáng kể</strong>. <button class="tts" data-say="Nhờ vào đi bộ mỗi ngày, tôi ngủ ngon hơn một cách đáng kể.">🔊</button></td><td>liên từ</td></tr>
          </table></div>
          <p><strong>Advice frame:</strong> the problem → its cause (<em>do …, khiến cho …</em>) → 2–3 tips (<em>nên, miễn là</em>) → the result (<em>kết quả là …</em>) → encourage (<em>Cố lên nhé!</em>).</p>` },

        { type: "mc", id: "q3", strand: "language", mins: 3,
          title: { vi: "Kiểm tra nhanh · Bài 3", en: "Quick check: Module 3" },
          items: [
            { q: "Áp lực thi cử ___ nhiều sinh viên mất ngủ.", opts: ["khiến cho", "nhờ vào", "miễn là"], correct: "khiến cho" },
            { q: "Lớp tiếng Việt năm thứ hai ___ khó.", opts: ["càng ngày càng", "càng … hơn", "nhất"], correct: "càng ngày càng", why: { "càng … hơn": "Don’t add hơn after ngày càng / càng ngày càng." } },
            { q: "Bạn càng thức khuya ___ mệt.", opts: ["càng", "hơn", "nhất"], correct: "càng" },
            { q: "Tập gì cũng được, ___ bạn vận động mỗi ngày.", opts: ["miễn là", "mặc dù", "kết quả là"], correct: "miễn là" },
            { q: "___ chế độ ăn nhiều rau xanh, chị ấy khỏe hơn nhiều.", opts: ["Nhờ vào", "Miễn là", "Mặc dù"], correct: "Nhờ vào" },
            { q: "Tôi ___ ngủ nên lúc nào cũng mệt.", opts: ["thiếu", "đủ", "thừa"], correct: "thiếu" },
            { q: "Bạn của bạn bị căng thẳng và mất ngủ. Lời khuyên nào hay nhất?", opts: ["Nếu tôi là bạn thì tôi sẽ hạn chế cà phê và đi ngủ sớm hơn.", "Nếu tôi là bạn thì tôi sẽ thức khuya hơn.", "Bạn nên uống nhiều cà phê hơn."], correct: "Nếu tôi là bạn thì tôi sẽ hạn chế cà phê và đi ngủ sớm hơn." },
          ] },
      ],
    },

    /* ═══════════════ BÀI 4 · T3 THƯ ═══════════════ */
    {
      id: "m4", icon: "✉️", label: "Bài 4 · T3",
      intro: { vi: "Thư gửi người thân: các phần của lá thư, lời chào và lời kết, cách trả lời một lá thư.", en: "Letters: the parts, salutations and endings, how to answer a letter." },
      blocks: [
        { type: "vocab", id: "v4", strand: "language", mins: 2,
          title: { vi: "Từ vựng trọng tâm · Thư từ", en: "Key words: letters" },
          words: [
            { vi: "lời chào", en: "greeting, salutation" },
            { vi: "đầu thư", en: "opening" },
            { vi: "phần chính", en: "body of the letter" },
            { vi: "cuối thư", en: "closing" },
            { vi: "chữ ký", en: "signature" },
            { vi: "trang trọng", en: "formal" },
            { vi: "thân mật", en: "informal, warm and close" },
            { vi: "hỏi thăm", en: "to ask after, check in" },
            { vi: "gửi lời hỏi thăm", en: "to send one’s regards" },
            { vi: "nghe tin", en: "to hear news (from)" },
            { vi: "nhớ", en: "to miss; to remember" },
            { vi: "mong", en: "to look forward to, long for" },
            { vi: "giữ liên lạc", en: "to keep in touch" },
            { vi: "giữ gìn sức khỏe", en: "to stay healthy" },
            { vi: "dừng bút", en: "to end the letter (lit. put down the pen)" },
          ] },

        { type: "html", title: { vi: "Lá thư · bố cục và mẫu câu", en: "The letter: layout and phrases" }, html: `
          <div class="table-scroll"><table class="culture-table">
            <tr><th>Phần · Part</th><th>Ví dụ · Example</th></tr>
            <tr><td>Nơi viết, thời gian (top right)</td><td><em>Chapel Hill, ngày 5 tháng 12 năm 2026</em></td></tr>
            <tr><td>Lời chào</td><td><em>Mẹ kính yêu, · Minh Anh thân mến, · Kính gửi cô Lan,</em></td></tr>
            <tr><td>Đầu thư</td><td><em>Con đã nhận được thư của mẹ rồi. Lâu rồi không nghe tin của bạn! Dạo này bạn khỏe không?</em></td></tr>
            <tr><td>Phần chính</td><td>Answer each question, one topic at a time: <em><strong>Về</strong> việc học <strong>thì</strong> … <strong>Còn</strong> chuyện ăn uống <strong>thì</strong> …</em></td></tr>
            <tr><td>Cuối thư</td><td>Answer advice: <em>Con <strong>hứa</strong> … · Con <strong>sẽ nhớ</strong> …</em> · <em>Mình dừng bút đây. Nhớ giữ liên lạc nhé! Cho mình gửi lời hỏi thăm gia đình bạn.</em></td></tr>
            <tr><td>Lời kết + chữ ký</td><td><em>Con của mẹ, · Thân, · Trân trọng,</em> + tên</td></tr>
          </table></div>
          <div class="table-scroll"><table class="ex-table">
            <tr><td><strong>Formal</strong> (teacher, office): <em>Kính gửi + thầy / cô + tên,</em> … <em>Trân trọng,</em></td><td>trang trọng</td></tr>
            <tr><td><strong>Friend</strong>: <em>Tên + thân mến,</em> … <em>Thân,</em></td><td>bạn bè</td></tr>
            <tr><td><strong>Family, to someone older</strong>: <em>Mẹ kính yêu, · Bà ngoại kính yêu,</em> … <em>Con của mẹ, · Cháu của bà,</em></td><td>thân mật</td></tr>
            <tr><td><strong>Family, to someone younger</strong>: <em>Con yêu quý của mẹ,</em> … <em>Yêu con nhiều,</em></td><td>thân mật</td></tr>
          </table></div>
          <p><strong>Pronouns:</strong> choose one pair and keep it: <em>con – mẹ</em>, <em>cháu – bà</em>, <em>mình – bạn</em>, <em>em – cô</em>.</p>` },

        { type: "mc", id: "q4", strand: "language", mins: 3,
          title: { vi: "Kiểm tra nhanh · Bài 4 T3", en: "Quick check: Module 4 Task 3" },
          items: [
            { q: "Bạn viết thư cho bạn thân Minh Anh. Bạn bắt đầu:", opts: ["Minh Anh thân mến,", "Kính gửi Minh Anh,", "Minh Anh kính yêu,"], correct: "Minh Anh thân mến,", why: { "Kính gửi Minh Anh,": "Kính gửi is for formal letters and emails. To a friend it sounds cold.", "Minh Anh kính yêu,": "Kính yêu shows respect to an older family member, not a friend your age." } },
            { q: "Bạn viết email cho cô giáo để xin nộp bài muộn. Lời kết:", opts: ["Trân trọng,", "Thân,", "Yêu cô nhiều,"], correct: "Trân trọng," },
            { q: "Lời kết cho thư gửi bà ngoại:", opts: ["Cháu của bà,", "Trân trọng,", "Thân,"], correct: "Cháu của bà," },
            { q: "Về việc học ___ học kỳ này mình học bốn môn.", opts: ["thì", "mà", "nên"], correct: "thì", explain: "Về / Còn + topic + thì + comment: it moves your letter from one question to the next." },
            { q: "Mẹ dặn: “Con nhớ ăn uống đầy đủ nhé!” Con trả lời:", opts: ["Con hứa sẽ ăn uống đầy đủ ạ.", "Con dừng bút đây.", "Kính gửi mẹ."], correct: "Con hứa sẽ ăn uống đầy đủ ạ." },
            { q: "Mình ___ bút đây. Nhớ giữ liên lạc nhé!", opts: ["dừng", "hết", "bỏ"], correct: "dừng" },
          ] },
      ],
    },

    /* ═══════════════ DIỄN TẬP IPA ═══════════════ */
    {
      id: "ipa", icon: "🎭", label: "Diễn tập",
      intro: { vi: "Diễn tập IPA: một tình huống, ba nhiệm vụ nối tiếp nhau. Đây là bài luyện tập, không phải đề thi.", en: "IPA rehearsal: one scenario, three linked tasks. This is practice, not the exam." },
      blocks: [
        { type: "html", title: { vi: "Tình huống", en: "The scenario" }, html: `
          <p>🌏 <strong>Minh Anh</strong> is a friend you met in Hà Nội. She has just won a scholarship to spend next semester at UNC. She sends you a letter.</p>
          <ol>
            <li>📖 <strong>Hiểu:</strong> read her letter and check the details.</li>
            <li>💬 <strong>Giao tiếp:</strong> she video-calls you. Answer her questions aloud.</li>
            <li>✍️ <strong>Trình bày:</strong> write her a reply letter.</li>
          </ol>
          <p>Every task uses all four parts of the course: summer (Bài 1), food (Bài 2), health (Bài 3) and letters (Bài 4 · T3).</p>` },

        { type: "story", id: "st1", strand: "input", emoji: "✉️", level: "Trung cấp", mins: 5,
          titleVi: "Thư của Minh Anh", titleEn: "Minh Anh’s letter",
          gloss: [["thực tập", "to do an internship"], ["công ty du lịch", "travel company"], ["bị hủy", "to be canceled"], ["thay vào đó", "instead"], ["thảnh thơi", "carefree"], ["học bổng", "scholarship"], ["hào hứng", "excited"], ["áp lực thi cử", "exam pressure"], ["mất ngủ", "can’t sleep"], ["dị ứng", "to be allergic"], ["đậu phộng", "peanuts (Northern: lạc)"], ["giảm căng thẳng", "to reduce stress"], ["giữ gìn sức khỏe", "to stay healthy"], ["dừng bút", "to end the letter"]],
          body: [
            { t: "n", s: "Hà Nội, ngày 20 tháng 11 năm 2026." },
            { t: "n", s: "Bạn thân mến," },
            { t: "n", s: "Lâu quá không nghe tin của bạn! Mình viết thư này để hỏi thăm bạn và kể cho bạn một tin vui." },
            { t: "n", s: "Mùa hè vừa rồi của mình khá bận rộn. Đầu hè, mình đi thực tập ở một công ty du lịch. Sau đó, mình định đi Đà Lạt với gia đình, nhưng vé máy bay bị hủy vì bão. Thay vào đó, cả nhà về quê thăm ông bà. Mùa hè không thảnh thơi mấy, nhưng rất đáng nhớ." },
            { t: "n", s: "Còn tin vui là: mình được học bổng! Tháng Một năm sau, mình sẽ sang UNC học một học kỳ. Mình hào hứng lắm, nhưng cũng hơi lo lắng. Dạo này mình học càng ngày càng nhiều mà ngủ thì ít. Áp lực thi cử khiến cho mình mất ngủ." },
            { t: "n", s: "Mình có mấy câu hỏi cho bạn. Mùa hè của bạn thế nào? Ở Chapel Hill có quán ăn Việt Nam nào ngon không? Mình bị dị ứng đậu phộng, vậy khi gọi món mình nên nói thế nào? Và theo bạn, sinh viên ở Mỹ làm gì để giảm căng thẳng và giữ gìn sức khỏe?" },
            { t: "n", s: "Mình dừng bút đây. Bạn nhớ viết thư trả lời mình nhé!" },
            { t: "n", s: "Thân, Minh Anh." },
          ],
          pairs: [["thực tập", "to do an internship"], ["bị hủy", "to be canceled"], ["học bổng", "scholarship"], ["dị ứng", "to be allergic"]],
          order: ["Minh Anh đi thực tập ở một công ty du lịch.", "Vé máy bay đi Đà Lạt bị hủy vì bão.", "Cả nhà Minh Anh về quê thăm ông bà.", "Minh Anh được học bổng.", "Tháng Một, Minh Anh sẽ sang UNC."],
          fill: { text: "Minh Anh viết thư ở {0}. Vé máy bay bị hủy vì {1}. Minh Anh sẽ sang UNC vào tháng {2}. Minh Anh bị dị ứng {3}.", answers: ["Hà Nội", "bão", "Một", "đậu phộng"], bank: ["Hà Nội", "Chapel Hill", "bão", "mưa", "Một", "Mười", "đậu phộng", "tôm"] } },

        { type: "mc", id: "ipa-read", strand: "input", mins: 3,
          title: { vi: "Phần 1 · Hiểu", en: "Part 1: Interpretive" },
          instr: { vi: "Trả lời câu hỏi về lá thư.", en: "Answer the questions about the letter." },
          items: [
            { q: "Vì sao mùa hè của Minh Anh “không thảnh thơi mấy”?", opts: ["Vì bạn ấy đi thực tập và kế hoạch đi Đà Lạt bị thay đổi.", "Vì bạn ấy bị ốm cả mùa hè.", "Vì bạn ấy học hè ở UNC."], correct: "Vì bạn ấy đi thực tập và kế hoạch đi Đà Lạt bị thay đổi." },
            { q: "Minh Anh cảm thấy thế nào về học kỳ ở UNC?", opts: ["Vừa hào hứng vừa hơi lo lắng.", "Chỉ thấy buồn chán.", "Hoàn toàn yên tâm."], correct: "Vừa hào hứng vừa hơi lo lắng." },
            { q: "Điều gì khiến cho Minh Anh mất ngủ?", opts: ["áp lực thi cử", "đồ ăn cay", "chuyến đi Đà Lạt"], correct: "áp lực thi cử" },
            { q: "Minh Anh hỏi bạn mấy câu hỏi?", opts: ["ba", "bốn", "năm"], correct: "bốn", keepOrder: true, explain: "Your summer · a good Vietnamese place in Chapel Hill · what to say about her allergy · how students reduce stress and stay healthy." },
            { q: "Lá thư trang trọng hay thân mật? Từ nào cho bạn biết?", opts: ["Thân mật: “Bạn thân mến” · “Thân,”", "Trang trọng: “Kính gửi” · “Trân trọng,”", "Trang trọng: “Mình dừng bút đây.”"], correct: "Thân mật: “Bạn thân mến” · “Thân,”" },
          ] },

        { type: "record", id: "ipa-talk", strand: "output", mins: 6,
          title: { vi: "Phần 2 · Giao tiếp: Minh Anh gọi video", en: "Part 2: Interpersonal — Minh Anh video-calls you" },
          instr: { vi: "Bấm 🔊 để nghe Minh Anh hỏi. Trả lời 30–45 giây cho mỗi câu, không đọc từ giấy. Nhớ phản ứng và hỏi lại.", en: "Tap 🔊 to hear Minh Anh. Answer each in 30–45 seconds, without reading from notes. React and ask back." },
          prompts: [
            { vi: "Lâu quá không gặp! Mùa hè vừa rồi của bạn thế nào?", en: "Where, what, with whom, how you felt: đã · trước hết · sau đó · cuối cùng", maxSec: 60 },
            { vi: "Ở Chapel Hill có quán ăn Việt Nam nào ngon không? Bạn hay gọi món gì?", en: "Name a dish, 2–3 adjectives: không những … mà còn … · nói chung …", maxSec: 60 },
            { vi: "Mình bị dị ứng đậu phộng. Khi gọi món, mình nên nói thế nào?", en: "Give her the exact sentence: Em ơi, cho em … không lấy … · Em bị dị ứng …", maxSec: 60 },
            { vi: "Dạo này mình căng thẳng quá, lại hay mất ngủ. Bạn có lời khuyên gì cho mình không?", en: "Two or three tips: Nếu mình là bạn thì … · nên / không nên … · miễn là …", maxSec: 60 },
            { vi: "Cảm ơn bạn nhiều nhé! Bạn có muốn hỏi mình gì không?", en: "Ask her one question back, then close: Hẹn gặp bạn tháng Một nhé!", maxSec: 60 },
          ] },

        { type: "writing", id: "ipa-write", strand: "output", mins: 12,
          title: { vi: "Phần 3 · Trình bày: thư trả lời Minh Anh", en: "Part 3: Presentational — your reply to Minh Anh" },
          prompt: { vi: "Viết thư trả lời Minh Anh (150–200 từ). Trả lời cả bốn câu hỏi của bạn ấy, và chào đón bạn ấy đến UNC.", en: "Write back to Minh Anh (150–200 words). Answer all four of her questions and welcome her to UNC." },
          minWords: 150,
          checklist: [
            { vi: "Nơi viết, ngày … tháng … năm …; lời chào cho bạn: … thân mến,", en: "Place and date; a salutation for a friend" },
            { vi: "Đầu thư: đã nhận được thư, chúc mừng bạn được học bổng", en: "Opening: you got the letter; congratulate her" },
            { vi: "Mùa hè của bạn: đã, trước hết / sau đó / cuối cùng, một cảm xúc", en: "Your summer: past tense, sequence words, a feeling" },
            { vi: "Một quán ăn và một món: không những … mà còn …; cách gọi món không lấy đậu phộng", en: "A place and a dish; how to order without peanuts" },
            { vi: "Lời khuyên giảm căng thẳng: nên, miễn là, khiến cho / nhờ vào", en: "Stress advice with Module 3 grammar" },
            { vi: "Chuyển ý bằng Về … thì … / Còn … thì …", en: "Move between topics with Về / Còn … thì …" },
            { vi: "Cuối thư và lời kết: Mình dừng bút đây … Thân, + tên", en: "Closing and sign-off for a friend" },
          ] },

        { type: "rubric", id: "ipa-rubric", strand: "output", mins: 2,
          title: { vi: "Tự chấm bài diễn tập", en: "Rate your rehearsal" },
          task: { vi: "Nghe lại phần nói và đọc lại thư của bạn, rồi chọn một mức cho mỗi tiêu chí.", en: "Play back your answers and reread your letter, then pick a level for each criterion." },
          criteria: [
            { vi: "Hoàn thành nhiệm vụ", en: "Task completion", desc: ["Answers some of the questions", "Answers every question", "Answers every question with details and feelings"] },
            { vi: "Giao tiếp", en: "Interaction", desc: ["Short answers, no reactions", "Answers, then adds a detail", "Reacts, asks back, keeps the talk going"] },
            { vi: "Từ vựng và ngữ pháp", en: "Words and grammar", desc: ["Mostly basic words; errors get in the way", "Words from each module; meaning is clear", "Varied words; uses the grammar of all four modules"] },
            { vi: "Bố cục và xưng hô", en: "Organisation and register", desc: ["Parts of the letter missing; pronouns mixed", "All parts; mình – bạn throughout", "Clear paragraphs, smooth connectors, natural friendly tone"] },
          ] },
      ],
    },

    /* ═══════════════ NỘP BÀI ═══════════════ */
    {
      id: "report", icon: "📊", label: "Nộp bài", live: true,
      blocks: [
        { type: "cando", phase: "after",
          title: { vi: "Bây giờ bạn tự tin đến đâu?", en: "Now: how confident are you?" } },
        { type: "report", timing: true, survey: { times: ["under 45 min", "45–60 min", "60–90 min", "over 90 min"] },
          title: { vi: "Báo cáo · tải về và nộp trên Canvas", en: "Report · download it and submit on Canvas" } },
      ],
    },
  ],
};
})();
