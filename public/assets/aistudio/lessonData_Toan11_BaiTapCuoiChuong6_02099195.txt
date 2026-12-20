// =====================================================================
// GÓI NỘI DUNG SONG NGỮ – TOÁN 11 (KNTT, TẬP 2) – BÀI TẬP CUỐI CHƯƠNG VI
// Chương VI. Hàm số mũ và hàm số lôgarit – SGK trang 25–26 (số trang in ở chân trang)
// Mọi chuỗi có dạng { vi, en }. Công thức viết bằng LaTeX trong $...$ (nội tuyến) hoặc $$...$$ (khối).
// Dùng String.raw nên chỉ cần MỘT dấu gạch chéo ngược: \dfrac, \log_{a} x, \mathbb{R} ...
// Dấu phẩy thập phân tiếng Việt trong công thức viết 1{,}5 (để KaTeX không chèn khoảng trắng); tiếng Anh viết 1.5.
// KHÔNG dùng ký tự ${ trong chuỗi. Xuống dòng thật (Enter) = tách bước / tách dòng.
// File này là mã TypeScript lưu dưới đuôi .txt: hãy chép nguyên văn vào src/data/lessonData.ts
// =====================================================================

export type Bi = { vi: string; en: string };
const r = String.raw;
const T = (vi: string, en: string): Bi => ({ vi, en });

export type Level = 'basic' | 'standard' | 'advanced'; // Cơ bản / Chuẩn / Nâng cao
// expr dùng cú pháp bộ tính biểu thức của app: 2^x, (1/2)^x, logb(2, x), logb(1/2, x), log(x) (cơ số 10), ln(x), exp(x)
export type Curve = { expr: string; from: number; to: number; openFrom?: boolean; openTo?: boolean; label?: string };
export type PlotPoint = { x: number; y: number; label?: string };
export type Plot = { title: Bi; xRange: [number, number]; yRange: [number, number]; curves: Curve[]; points?: PlotPoint[] };

// ---------------------------------------------------------------------
// 0. THÔNG TIN BÀI HỌC
// ---------------------------------------------------------------------
export const LESSON_META = {
  id: 'toan11-bai-tap-cuoi-chuong-6',
  title: T('Bài tập cuối chương VI', 'End-of-chapter Exercises – Chapter VI'),
  chapter: T('Chương VI. Hàm số mũ và hàm số lôgarit', 'Chapter VI. Exponential and Logarithmic Functions'),
  book: T(
    'Toán 11 (tập hai) – Kết nối tri thức với cuộc sống · Trang 25–26',
    'Grade 11 Mathematics (Volume 2) – Knowledge Connects with Life · Pages 25–26'
  ),
  pageRange: [25, 26] as [number, number],
  terms: [
    T('Luỹ thừa với số mũ thực', 'Powers with real exponents'),
    T('Lôgarit', 'Logarithm'),
    T('Hàm số mũ, hàm số lôgarit', 'Exponential and logarithmic functions'),
    T('Phương trình, bất phương trình mũ và lôgarit', 'Exponential and logarithmic equations and inequalities'),
  ],
  skills: [
    T('Ôn tập và hệ thống hoá kiến thức của chương VI: luỹ thừa, lôgarit, hàm số mũ và hàm số lôgarit, phương trình và bất phương trình mũ và lôgarit.', 'Review and systematize Chapter VI: powers, logarithms, exponential and logarithmic functions, exponential and logarithmic equations and inequalities.'),
    T('Vận dụng tổng hợp các tính chất vào bài toán trắc nghiệm và tự luận, kể cả các tình huống thực tế (lạm phát, tăng trưởng vi khuẩn, công thức Benford).', 'Apply the properties in multiple-choice and written problems, including real-life situations (inflation, bacterial growth, Benford\'s formula).'),
  ],
  openingQuestion: T(
    r`Bài tập cuối chương VI gồm Phần A – Trắc nghiệm (Bài 6.27 đến 6.34, trang 25) và Phần B – Tự luận (Bài 6.35 đến 6.40, trang 26). Hãy ôn lại các công thức ở Bài 18 đến Bài 21 (bảng "Công thức cần nhớ") trước khi làm.`,
    r`The end-of-chapter exercises consist of Part A – Multiple choice (Exercises 6.27 to 6.34, page 25) and Part B – Written problems (Exercises 6.35 to 6.40, page 26). Review the formulas of Lessons 18 to 21 (the “Formulas to remember” sheet) before you start.`
  ),
};

// ---------------------------------------------------------------------
// 1. CHUỖI GIAO DIỆN (không cần AI dịch)
// ---------------------------------------------------------------------
export const UI_STRINGS: Record<string, Bi> = {
  appTitle: T('Trợ lý học Toán 11 – Bài tập cuối chương VI', 'Grade 11 Math Assistant – Chapter VI Review'),
  tab1: T('Lý thuyết', 'Theory'),
  tab2: T('Phòng thí nghiệm', 'Function Lab'),
  tab3: T('SGK tương tác', 'Interactive Textbook'),
  tab4: T('Luyện tập', 'Practice'),
  tab5: T('Gia sư AI', 'AI Tutor'),
  formulaSheet: T('Công thức cần nhớ', 'Key Formulas'),
  glossary: T('Bảng tra từ vựng', 'Glossary'),
  hint: T('Gợi ý từng bước', 'Step-by-step hint'),
  nextHint: T('Gợi ý tiếp', 'Next hint'),
  solution: T('Lời giải chi tiết', 'Full solution'),
  listenProblem: T('Nghe đề', 'Listen to problem'),
  listenSolution: T('Nghe lời giải', 'Listen to solution'),
  stop: T('Dừng', 'Stop'),
  readToCheck: T('Đọc để kiểm tra', 'Read to check'),
  listen: T('Nghe', 'Listen'),
  submit: T('Chấm điểm', 'Check answers'),
  retry: T('Làm lại', 'Try again'),
  correct: T('Chính xác!', 'Correct!'),
  wrong: T('Chưa đúng', 'Not quite'),
  true_: T('Đúng', 'True'),
  false_: T('Sai', 'False'),
  yourAnswer: T('Nhập đáp số', 'Type your answer'),
  pitfall: T('Mẹo tránh bẫy', 'Watch out'),
  simple: T('Hiểu nhanh', 'Quick idea'),
  page: T('Trang', 'Page'),
  level_basic: T('Cơ bản', 'Basic'),
  level_standard: T('Chuẩn', 'Standard'),
  level_advanced: T('Nâng cao', 'Advanced'),
  lv_nb: T('Nhận biết', 'Recall'),
  lv_th: T('Thông hiểu', 'Comprehension'),
  lv_vd: T('Vận dụng', 'Application'),
  part1: T('Phần I. Trắc nghiệm nhiều lựa chọn', 'Part I. Multiple choice'),
  part2: T('Phần II. Trắc nghiệm Đúng/Sai', 'Part II. True/False'),
  part3: T('Phần III. Trả lời ngắn', 'Part III. Short answer'),
  kind_ch: T('Câu hỏi', 'Question'),
  kind_eb: T('Em có biết', 'Did you know'),
  kind_mt: T('Máy tính cầm tay', 'Calculator'),
  speechUnsupported: T(
    'Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome hoặc Edge để dùng nút “Đọc để kiểm tra”.',
    'This browser does not support speech recognition. Please use Chrome or Edge for the “Read to check” button.'
  ),
};

// ---------------------------------------------------------------------
// 2. ÔN TẬP KIẾN THỨC CHƯƠNG VI (Tab 1) – 4 mục, có canvas tương tác
//    canvas: 'power-check' | 'log-check' | 'graph-bases' | 'eq-ineq-recap'  (xem prompt)
//    pages: ghi bài gốc của kiến thức (Bài 18 → Bài 21), vì bài tập cuối chương không có lý thuyết mới
// ---------------------------------------------------------------------
export const THEORY_SECTIONS = [
  {
    id: 'muc-1',
    pages: 'Bài 18 · tr.4–9',
    canvas: 'power-check',
    title: T('Ôn tập 1: Luỹ thừa và căn', 'Review 1: Powers and roots'),
    theory: [
      T(
        r`Với $x, y > 0$ và $\alpha, \beta$ là số thực tuỳ ý:
$x^{\alpha} \cdot x^{\beta} = x^{\alpha + \beta}$ ; $\dfrac{x^{\alpha}}{x^{\beta}} = x^{\alpha - \beta}$ ; $(x^{\alpha})^{\beta} = x^{\alpha\beta}$ ; $(xy)^{\alpha} = x^{\alpha} y^{\alpha}$ ; $\left(\dfrac{x}{y}\right)^{\alpha} = \dfrac{x^{\alpha}}{y^{\alpha}}$.`,
        r`For $x, y > 0$ and any real numbers $\alpha, \beta$:
$x^{\alpha} \cdot x^{\beta} = x^{\alpha + \beta}$ ; $\dfrac{x^{\alpha}}{x^{\beta}} = x^{\alpha - \beta}$ ; $(x^{\alpha})^{\beta} = x^{\alpha\beta}$ ; $(xy)^{\alpha} = x^{\alpha} y^{\alpha}$ ; $\left(\dfrac{x}{y}\right)^{\alpha} = \dfrac{x^{\alpha}}{y^{\alpha}}$.`
      ),
      T(
        r`Căn và số mũ hữu tỉ ($a > 0$): $a^{\frac{m}{n}} = \sqrt[n]{a^m}$, $a^{\frac{1}{n}} = \sqrt[n]{a}$. Khi rút gọn căn lồng nhau, đổi sang số mũ phân số rồi cộng/nhân số mũ.`,
        r`Roots and rational exponents ($a > 0$): $a^{\frac{m}{n}} = \sqrt[n]{a^m}$, $a^{\frac{1}{n}} = \sqrt[n]{a}$. To simplify nested roots, convert to fractional exponents then add/multiply the exponents.`
      ),
    ],
    simple: T(
      r`Mọi quy tắc luỹ thừa đều xoay quanh một ý: cùng cơ số thì cộng, trừ hoặc nhân số mũ; cùng số mũ thì nhân, chia cơ số.`,
      r`All power rules revolve around one idea: the same base means adding, subtracting or multiplying exponents; the same exponent means multiplying or dividing bases.`
    ),
    pitfall: T(
      r`KHÔNG có quy tắc $x^{\alpha} \cdot y^{\beta} = (xy)^{\alpha + \beta}$. Chỉ gộp thành $(xy)^{\alpha}$ khi hai số mũ BẰNG NHAU.
Căn lồng nhau: $\sqrt{x\sqrt{x\sqrt{x}}} = x^{\frac{7}{8}}$ (tính từ trong ra ngoài: $x^{\frac{1}{2}} \to x^{\frac{3}{2}} \to x^{\frac{3}{4}} \to x^{\frac{7}{4}} \to x^{\frac{7}{8}}$).`,
      r`There is NO rule $x^{\alpha} \cdot y^{\beta} = (xy)^{\alpha + \beta}$. You can combine into $(xy)^{\alpha}$ only when the two exponents are EQUAL.
Nested roots: $\sqrt{x\sqrt{x\sqrt{x}}} = x^{\frac{7}{8}}$ (work from the inside out: $x^{\frac{1}{2}} \to x^{\frac{3}{2}} \to x^{\frac{3}{4}} \to x^{\frac{7}{4}} \to x^{\frac{7}{8}}$).`
    ),
  },
  {
    id: 'muc-2',
    pages: 'Bài 19 · tr.10–15',
    canvas: 'log-check',
    title: T('Ôn tập 2: Lôgarit', 'Review 2: Logarithms'),
    theory: [
      T(
        r`$\alpha = \log_a M \iff a^{\alpha} = M$ ($0 < a \ne 1$, $M > 0$); $\log_a 1 = 0$, $\log_a a = 1$, $a^{\log_a M} = M$, $\log_a a^{\alpha} = \alpha$.`,
        r`$\alpha = \log_a M \iff a^{\alpha} = M$ ($0 < a \ne 1$, $M > 0$); $\log_a 1 = 0$, $\log_a a = 1$, $a^{\log_a M} = M$, $\log_a a^{\alpha} = \alpha$.`
      ),
      T(
        r`Quy tắc: $\log_a (MN) = \log_a M + \log_a N$ ; $\log_a \dfrac{M}{N} = \log_a M - \log_a N$ ; $\log_a M^{\alpha} = \alpha\log_a M$.
Đổi cơ số: $\log_a M = \dfrac{\log_b M}{\log_b a}$ ; $\log_a b = \dfrac{1}{\log_b a}$ ; $\log_a b \cdot \log_b x = \log_a x$.`,
        r`Rules: $\log_a (MN) = \log_a M + \log_a N$ ; $\log_a \dfrac{M}{N} = \log_a M - \log_a N$ ; $\log_a M^{\alpha} = \alpha\log_a M$.
Change of base: $\log_a M = \dfrac{\log_b M}{\log_b a}$ ; $\log_a b = \dfrac{1}{\log_b a}$ ; $\log_a b \cdot \log_b x = \log_a x$.`
      ),
    ],
    simple: T(
      r`Lôgarit biến nhân thành cộng, chia thành trừ, luỹ thừa thành nhân. Gặp nhiều cơ số khác nhau thì đổi hết về một cơ số chung.`,
      r`A logarithm turns multiplication into addition, division into subtraction and powers into multiplication. With several different bases, change them all to one common base.`
    ),
    pitfall: T(
      r`$\log_a \dfrac{1}{x} = -\log_a x$ (KHÔNG phải $\dfrac{1}{\log_a x}$). Công thức nghịch đảo đúng là $\log_a b = \dfrac{1}{\log_b a}$ (đổi chỗ cơ số và số).
Tính $\log_6 5$ theo $a = \log_2 5$, $b = \log_3 5$: $\log_6 5 = \dfrac{1}{\log_5 6} = \dfrac{1}{\log_5 2 + \log_5 3} = \dfrac{1}{\frac{1}{a} + \frac{1}{b}} = \dfrac{ab}{a + b}$.`,
      r`$\log_a \dfrac{1}{x} = -\log_a x$ (NOT $\dfrac{1}{\log_a x}$). The correct reciprocal formula is $\log_a b = \dfrac{1}{\log_b a}$ (swap the base and the number).
Computing $\log_6 5$ from $a = \log_2 5$, $b = \log_3 5$: $\log_6 5 = \dfrac{1}{\log_5 6} = \dfrac{1}{\log_5 2 + \log_5 3} = \dfrac{1}{\frac{1}{a} + \frac{1}{b}} = \dfrac{ab}{a + b}$.`
    ),
  },
  {
    id: 'muc-3',
    pages: 'Bài 20 · tr.16–19',
    canvas: 'graph-bases',
    title: T('Ôn tập 3: Hàm số mũ và hàm số lôgarit', 'Review 3: Exponential and logarithmic functions'),
    theory: [
      T(
        r`$y = a^x$: tập xác định $\mathbb{R}$, tập giá trị $(0; +\infty)$, đồ thị qua $(0; 1)$, $(1; a)$, luôn nằm phía trên trục hoành (KHÔNG cắt trục $Ox$); đồng biến khi $a > 1$, nghịch biến khi $0 < a < 1$.`,
        r`$y = a^x$: domain $\mathbb{R}$, range $(0; +\infty)$, graph through $(0; 1)$, $(1; a)$, always above the $x$-axis (it does NOT meet $Ox$); increasing when $a > 1$, decreasing when $0 < a < 1$.`
      ),
      T(
        r`$y = \log_a x$: tập xác định $(0; +\infty)$, tập giá trị $\mathbb{R}$, đồ thị qua $(1; 0)$, $(a; 1)$, luôn nằm bên phải trục tung; đồng biến khi $a > 1$, nghịch biến khi $0 < a < 1$. Ví dụ: $y = \ln x$ đồng biến; $y = \log_{0{,}5} x$, $y = \left(\dfrac{1}{3}\right)^x$, $y = e^{-x}$ nghịch biến.`,
        r`$y = \log_a x$: domain $(0; +\infty)$, range $\mathbb{R}$, graph through $(1; 0)$, $(a; 1)$, always to the right of the $y$-axis; increasing when $a > 1$, decreasing when $0 < a < 1$. Examples: $y = \ln x$ is increasing; $y = \log_{0.5} x$, $y = \left(\dfrac{1}{3}\right)^x$, $y = e^{-x}$ are decreasing.`
      ),
    ],
    simple: T(
      r`Nhìn đồ thị lôgarit: đi lên là cơ số lớn hơn $1$, đi xuống là cơ số nhỏ hơn $1$. Trong các đồ thị đi lên, đồ thị “thoải” hơn (lên chậm hơn) thuộc cơ số LỚN hơn.`,
      r`Looking at logarithm graphs: going up means base greater than $1$, going down means base less than $1$. Among the rising graphs, the “flatter” one (rising more slowly) has the LARGER base.`
    ),
    pitfall: T(
      r`Tính chất “đồng biến” phải xét trên TẬP XÁC ĐỊNH. $y = e^{-x} = \left(\dfrac{1}{e}\right)^x$ nghịch biến vì cơ số $\dfrac{1}{e} < 1$ dù trông có chữ $e$.
So sánh cơ số từ đồ thị: tại $x > 1$ với $a, b > 1$, đồ thị nằm cao hơn thì cơ số nhỏ hơn (vì $\log_a x = \dfrac{\ln x}{\ln a}$).`,
      r`“Increasing” must be considered on the DOMAIN. $y = e^{-x} = \left(\dfrac{1}{e}\right)^x$ is decreasing because the base $\dfrac{1}{e} < 1$, even though it contains $e$.
Comparing bases from graphs: for $x > 1$ and $a, b > 1$, the higher graph has the smaller base (because $\log_a x = \dfrac{\ln x}{\ln a}$).`
    ),
  },
  {
    id: 'muc-4',
    pages: 'Bài 21 · tr.20–24',
    canvas: 'eq-ineq-recap',
    title: T('Ôn tập 4: Phương trình, bất phương trình mũ và lôgarit', 'Review 4: Exponential and logarithmic equations and inequalities'),
    theory: [
      T(
        r`Phương trình mũ: $a^x = b$ ($b > 0$) có nghiệm $x = \log_a b$; $a^u = a^v \iff u = v$; khác cơ số thì lấy lôgarit hai vế (ví dụ $3^{1-2x} = 4^x \Rightarrow (1 - 2x)\ln 3 = x\ln 4$).
Phương trình lôgarit: $\log_a x = b \iff x = a^b$; $\log_a u = \log_a v \iff u = v$; luôn đặt điều kiện và loại nghiệm không thoả.`,
        r`Exponential equations: $a^x = b$ ($b > 0$) has solution $x = \log_a b$; $a^u = a^v \iff u = v$; with different bases take logarithms of both sides (for example $3^{1-2x} = 4^x \Rightarrow (1 - 2x)\ln 3 = x\ln 4$).
Logarithmic equations: $\log_a x = b \iff x = a^b$; $\log_a u = \log_a v \iff u = v$; always set conditions and reject solutions that fail them.`
      ),
      T(
        r`Bất phương trình: cơ số $a > 1$ giữ chiều; cơ số $0 < a < 1$ ĐỔI chiều. Với lôgarit nhớ thêm điều kiện: $\log_a u > \log_a v \iff u > v > 0$ (khi $a > 1$) hoặc $0 < u < v$ (khi $0 < a < 1$).
Tập xác định: $y = \log f(x)$ cần $f(x) > 0$; $y = \sqrt{f(x)}$ cần $f(x) \ge 0$.`,
        r`Inequalities: base $a > 1$ keeps the sign; base $0 < a < 1$ REVERSES it. For logarithms also remember the condition: $\log_a u > \log_a v \iff u > v > 0$ (when $a > 1$) or $0 < u < v$ (when $0 < a < 1$).
Domains: $y = \log f(x)$ needs $f(x) > 0$; $y = \sqrt{f(x)}$ needs $f(x) \ge 0$.`
      ),
    ],
    simple: T(
      r`Ba bước khi gặp phương trình/bất phương trình lôgarit: (1) điều kiện; (2) bỏ lôgarit (nhớ đổi chiều nếu cơ số $< 1$); (3) đối chiếu hoặc giao với điều kiện.`,
      r`Three steps for logarithmic equations/inequalities: (1) conditions; (2) remove the logarithms (reverse the sign if the base is $< 1$); (3) check against or intersect with the conditions.`
    ),
    pitfall: T(
      r`Ở Bài 6.36b: $(x + 1)(x + 4) = 9$ cho hai nghiệm nhưng điều kiện $x > -1$ loại nghiệm $x = \dfrac{-5 - 3\sqrt{5}}{2}$.
Ở Bài 6.37a: $4^x - 2^{x+1} \ge 0 \iff 2^x(2^x - 2) \ge 0 \iff 2^x \ge 2$, nên $x \ge 1$ (không phải $x > 1$ vì dấu bằng thoả mãn).`,
      r`In Exercise 6.36b: $(x + 1)(x + 4) = 9$ gives two roots but the condition $x > -1$ rejects $x = \dfrac{-5 - 3\sqrt{5}}{2}$.
In Exercise 6.37a: $4^x - 2^{x+1} \ge 0 \iff 2^x(2^x - 2) \ge 0 \iff 2^x \ge 2$, so $x \ge 1$ (not $x > 1$, because equality is allowed).`
    ),
  },
];

// ---------------------------------------------------------------------
// 3. BẢNG TÓM TẮT CÔNG THỨC CẦN NHỚ (tổng hợp chương VI)
// ---------------------------------------------------------------------
export const FORMULA_SHEET = [
  {
    group: T('Luỹ thừa và căn (Bài 18)', 'Powers and roots (Lesson 18)'),
    rows: [
      {
        name: T('Tính chất ($x, y > 0$)', 'Properties ($x, y > 0$)'),
        tex: T(r`x^{\alpha}x^{\beta} = x^{\alpha + \beta} \ ;\ (x^{\alpha})^{\beta} = x^{\alpha\beta} \ ;\ (xy)^{\alpha} = x^{\alpha}y^{\alpha}`, r`x^{\alpha}x^{\beta} = x^{\alpha + \beta} \ ;\ (x^{\alpha})^{\beta} = x^{\alpha\beta} \ ;\ (xy)^{\alpha} = x^{\alpha}y^{\alpha}`),
        note: T('Không có $x^{\\alpha}y^{\\beta} = (xy)^{\\alpha + \\beta}$.', 'There is no $x^{\\alpha}y^{\\beta} = (xy)^{\\alpha + \\beta}$.'),
      },
      {
        name: T('Số mũ hữu tỉ', 'Rational exponent'),
        tex: T(r`a^{\frac{m}{n}} = \sqrt[n]{a^m} \quad (a > 0)`, r`a^{\frac{m}{n}} = \sqrt[n]{a^m} \quad (a > 0)`),
        note: T('', ''),
      },
    ],
  },
  {
    group: T('Lôgarit (Bài 19)', 'Logarithms (Lesson 19)'),
    rows: [
      {
        name: T('Định nghĩa và tính chất', 'Definition and properties'),
        tex: T(r`\alpha = \log_a M \iff a^{\alpha} = M \ ;\ \log_a 1 = 0 \ ;\ \log_a a = 1`, r`\alpha = \log_a M \iff a^{\alpha} = M \ ;\ \log_a 1 = 0 \ ;\ \log_a a = 1`),
        note: T('$0 < a \\ne 1$, $M > 0$.', '$0 < a \\ne 1$, $M > 0$.'),
      },
      {
        name: T('Quy tắc tính', 'Rules'),
        tex: T(r`\log_a (MN) = \log_a M + \log_a N \ ;\ \log_a \dfrac{M}{N} = \log_a M - \log_a N \ ;\ \log_a M^{\alpha} = \alpha\log_a M`, r`\log_a (MN) = \log_a M + \log_a N \ ;\ \log_a \dfrac{M}{N} = \log_a M - \log_a N \ ;\ \log_a M^{\alpha} = \alpha\log_a M`),
        note: T('$\\log_a \\dfrac{1}{x} = -\\log_a x$.', '$\\log_a \\dfrac{1}{x} = -\\log_a x$.'),
      },
      {
        name: T('Đổi cơ số', 'Change of base'),
        tex: T(r`\log_a M = \dfrac{\log_b M}{\log_b a} \ ;\ \log_a b = \dfrac{1}{\log_b a} \ ;\ \log_a b \cdot \log_b x = \log_a x`, r`\log_a M = \dfrac{\log_b M}{\log_b a} \ ;\ \log_a b = \dfrac{1}{\log_b a} \ ;\ \log_a b \cdot \log_b x = \log_a x`),
        note: T('', ''),
      },
    ],
  },
  {
    group: T('Hàm số mũ và hàm số lôgarit (Bài 20)', 'Exponential and logarithmic functions (Lesson 20)'),
    rows: [
      {
        name: T('$y = a^x$', '$y = a^x$'),
        tex: T(r`D = \mathbb{R} \ ;\ \text{giá trị } (0; +\infty) \ ;\ a > 1: \uparrow \ ;\ 0 < a < 1: \downarrow`, r`D = \mathbb{R} \ ;\ \text{range } (0; +\infty) \ ;\ a > 1: \uparrow \ ;\ 0 < a < 1: \downarrow`),
        note: T('Không cắt trục $Ox$.', 'Does not meet the $x$-axis.'),
      },
      {
        name: T('$y = \\log_a x$', '$y = \\log_a x$'),
        tex: T(r`D = (0; +\infty) \ ;\ \text{giá trị } \mathbb{R} \ ;\ a > 1: \uparrow \ ;\ 0 < a < 1: \downarrow`, r`D = (0; +\infty) \ ;\ \text{range } \mathbb{R} \ ;\ a > 1: \uparrow \ ;\ 0 < a < 1: \downarrow`),
        note: T('Qua $(1; 0)$.', 'Passes through $(1; 0)$.'),
      },
    ],
  },
  {
    group: T('Phương trình, bất phương trình (Bài 21)', 'Equations and inequalities (Lesson 21)'),
    rows: [
      {
        name: T('Phương trình cơ bản', 'Basic equations'),
        tex: T(r`a^x = b \ (b > 0) \Rightarrow x = \log_a b \ ;\quad \log_a x = b \Rightarrow x = a^b`, r`a^x = b \ (b > 0) \Rightarrow x = \log_a b \ ;\quad \log_a x = b \Rightarrow x = a^b`),
        note: T('Lôgarit: nhớ điều kiện.', 'Logarithms: remember the conditions.'),
      },
      {
        name: T('Bất phương trình', 'Inequalities'),
        tex: T(r`a > 1:\ \text{giữ chiều} \ ;\quad 0 < a < 1:\ \text{đổi chiều}`, r`a > 1:\ \text{keep the sign} \ ;\quad 0 < a < 1:\ \text{reverse the sign}`),
        note: T('Giao với điều kiện (lôgarit).', 'Intersect with the conditions (logarithms).'),
      },
    ],
  },
  {
    group: T('Mô hình ứng dụng', 'Application models'),
    rows: [
      {
        name: T('Lãi kép / lạm phát', 'Compound interest / inflation'),
        tex: T(r`A = P(1 + r)^n \ ;\quad A = P\left(1 - \dfrac{r}{100}\right)^n`, r`A = P(1 + r)^n \ ;\quad A = P\left(1 - \dfrac{r}{100}\right)^n`),
        note: T('Lạm phát $r\\%$ một năm: sức mua giảm.', 'Inflation $r\\%$ per year: purchasing power falls.'),
      },
      {
        name: T('Tăng trưởng tự do', 'Free growth'),
        tex: T(r`N(t) = N_0 e^{rt}`, r`N(t) = N_0 e^{rt}`),
        note: T('Gấp đôi sau $t = \\dfrac{\\ln 2}{r}$.', 'Doubles after $t = \\dfrac{\\ln 2}{r}$.'),
      },
      {
        name: T('Công thức Benford', 'Benford\'s formula'),
        tex: T(r`P = \log \dfrac{d + 1}{d}`, r`P = \log \dfrac{d + 1}{d}`),
        note: T('Xác suất chữ số đầu tiên là $d$.', 'Probability that the first digit is $d$.'),
      },
    ],
  },
];

// ---------------------------------------------------------------------
// 4. BẢNG TRA TỪ VỰNG (chỉ hiện ở chế độ English) + CÁCH ĐỌC CÔNG THỨC
//    ipa: dùng ký tự IPA chuẩn, KHÔNG dùng dấu ghép (combining) để tránh lỗi font trên điện thoại
// ---------------------------------------------------------------------
export type GlossaryEntry = {
  term: string; ipa: string; viRead: string; vi: string; cat: 'review' | 'models' | 'tasks';
  example: string; exampleVi: string;
};
export const GLOSSARY: GlossaryEntry[] = [
  { term: 'power', ipa: '/ˈpaʊ.ər/', viRead: 'pao-ờ', vi: 'luỹ thừa', cat: 'review', example: 'Two to the power three is eight.', exampleVi: '2 mũ 3 bằng 8.' },
  { term: 'exponent', ipa: '/ɪkˈspoʊ.nənt/', viRead: 'ích-xpô-nần', vi: 'số mũ', cat: 'review', example: 'Add the exponents when the bases are the same.', exampleVi: 'Cộng các số mũ khi cùng cơ số.' },
  { term: 'root', ipa: '/ruːt/', viRead: 'rút', vi: 'căn', cat: 'review', example: 'Simplify the nested roots.', exampleVi: 'Rút gọn các căn lồng nhau.' },
  { term: 'logarithm', ipa: '/ˈlɔː.ɡə.rɪ.ðəm/', viRead: 'lo-gờ-ri-đầm', vi: 'lôgarit', cat: 'review', example: 'The logarithm of a product is a sum.', exampleVi: 'Lôgarit của tích là tổng.' },
  { term: 'base', ipa: '/beɪs/', viRead: 'bêx', vi: 'cơ số', cat: 'review', example: 'The base is positive and not equal to one.', exampleVi: 'Cơ số dương và khác 1.' },
  { term: 'change of base', ipa: '/tʃeɪndʒ əv beɪs/', viRead: 'chêng-ch ờv bêx', vi: 'đổi cơ số', cat: 'review', example: 'Use the change of base formula.', exampleVi: 'Dùng công thức đổi cơ số.' },
  { term: 'natural logarithm', ipa: '/ˈnætʃ.ər.əl ˈlɔː.ɡə.rɪ.ðəm/', viRead: 'nát-chờ-rồ lo-gờ-ri-đầm', vi: 'lôgarit tự nhiên', cat: 'review', example: 'The natural logarithm has base e.', exampleVi: 'Lôgarit tự nhiên có cơ số e.' },
  { term: 'exponential function', ipa: '/ˌek.spoʊˈnen.ʃəl ˈfʌŋk.ʃən/', viRead: 'ếch-xpô-nen-sồ phắng-sần', vi: 'hàm số mũ', cat: 'review', example: 'The exponential function is defined on the real numbers.', exampleVi: 'Hàm số mũ xác định trên tập số thực.' },
  { term: 'logarithmic function', ipa: '/ˌlɔː.ɡəˈrɪð.mɪk ˈfʌŋk.ʃən/', viRead: 'lo-gờ-rít-mích phắng-sần', vi: 'hàm số lôgarit', cat: 'review', example: 'The logarithmic function is defined for positive numbers.', exampleVi: 'Hàm số lôgarit xác định với số dương.' },
  { term: 'domain', ipa: '/doʊˈmeɪn/', viRead: 'đô-mên', vi: 'tập xác định', cat: 'review', example: 'Find the domain of the function.', exampleVi: 'Tìm tập xác định của hàm số.' },
  { term: 'range', ipa: '/reɪndʒ/', viRead: 'rên-ch', vi: 'tập giá trị', cat: 'review', example: 'The range is the interval zero to plus infinity.', exampleVi: 'Tập giá trị là khoảng (0; +∞).' },
  { term: 'increasing', ipa: '/ɪnˈkriː.sɪŋ/', viRead: 'in-cri-xinh', vi: 'đồng biến', cat: 'review', example: 'The function is increasing on its domain.', exampleVi: 'Hàm số đồng biến trên tập xác định.' },
  { term: 'decreasing', ipa: '/dɪˈkriː.sɪŋ/', viRead: 'đi-cri-xinh', vi: 'nghịch biến', cat: 'review', example: 'The function is decreasing when the base is less than one.', exampleVi: 'Hàm số nghịch biến khi cơ số nhỏ hơn 1.' },
  { term: 'graph', ipa: '/ɡræf/', viRead: 'grạf', vi: 'đồ thị', cat: 'review', example: 'Compare the three graphs.', exampleVi: 'So sánh ba đồ thị.' },
  { term: 'equation', ipa: '/ɪˈkweɪ.ʒən/', viRead: 'i-quê-zần', vi: 'phương trình', cat: 'review', example: 'Solve the equation.', exampleVi: 'Giải phương trình.' },
  { term: 'inequality', ipa: '/ˌɪn.ɪˈkwɑː.lə.ti/', viRead: 'in-i-qua-lờ-ti', vi: 'bất phương trình', cat: 'review', example: 'Solve the inequality.', exampleVi: 'Giải bất phương trình.' },
  { term: 'condition', ipa: '/kənˈdɪʃ.ən/', viRead: 'cần-đi-sần', vi: 'điều kiện', cat: 'review', example: 'Check the condition after solving.', exampleVi: 'Kiểm tra điều kiện sau khi giải.' },
  { term: 'solution', ipa: '/səˈluː.ʃən/', viRead: 'xờ-lu-sần', vi: 'nghiệm', cat: 'review', example: 'Reject the solution that fails the condition.', exampleVi: 'Loại nghiệm không thoả điều kiện.' },
  { term: 'inflation', ipa: '/ɪnˈfleɪ.ʃən/', viRead: 'in-phlê-sần', vi: 'lạm phát', cat: 'models', example: 'Inflation reduces the value of money.', exampleVi: 'Lạm phát làm giảm giá trị của tiền.' },
  { term: 'purchasing power', ipa: '/ˈpɜːr.tʃə.sɪŋ ˈpaʊ.ər/', viRead: 'pờ-chờ-xinh pao-ờ', vi: 'sức mua', cat: 'models', example: 'The purchasing power of one million dong falls each year.', exampleVi: 'Sức mua của 1 triệu đồng giảm mỗi năm.' },
  { term: 'annual rate', ipa: '/ˈæn.ju.əl reɪt/', viRead: 'án-niu-ồ rêt', vi: 'tỉ lệ hằng năm', cat: 'models', example: 'The annual rate is five percent.', exampleVi: 'Tỉ lệ hằng năm là 5%.' },
  { term: 'average rate', ipa: '/ˈæv.rɪdʒ reɪt/', viRead: 'áp-vờ-rích rêt', vi: 'tỉ lệ trung bình', cat: 'models', example: 'Find the average inflation rate of the two years.', exampleVi: 'Tìm tỉ lệ lạm phát trung bình của hai năm.' },
  { term: 'half', ipa: '/hæf/', viRead: 'hạf', vi: 'một nửa', cat: 'models', example: 'The value drops to half.', exampleVi: 'Giá trị giảm còn một nửa.' },
  { term: 'bacteria', ipa: '/bækˈtɪr.i.ə/', viRead: 'bác-ti-ri-ờ', vi: 'vi khuẩn', cat: 'models', example: 'The bacteria grow freely.', exampleVi: 'Vi khuẩn tăng trưởng tự do.' },
  { term: 'free growth', ipa: '/friː ɡroʊθ/', viRead: 'fri grô-th', vi: 'tăng trưởng tự do', cat: 'models', example: 'Free growth follows an exponential law.', exampleVi: 'Tăng trưởng tự do theo quy luật mũ.' },
  { term: 'initial number', ipa: '/ɪˈnɪʃ.əl ˈnʌm.bər/', viRead: 'i-ni-sồ nam-bờ', vi: 'số lượng ban đầu', cat: 'models', example: 'The initial number is five hundred.', exampleVi: 'Số lượng ban đầu là 500.' },
  { term: 'double', ipa: '/ˈdʌb.əl/', viRead: 'đắp-bồ', vi: 'tăng gấp đôi', cat: 'models', example: 'When does the number double?', exampleVi: 'Khi nào số lượng tăng gấp đôi?' },
  { term: 'probability', ipa: '/ˌprɑː.bəˈbɪl.ə.ti/', viRead: 'pra-bờ-bi-lờ-ti', vi: 'xác suất', cat: 'models', example: 'Find the probability that the first digit is one.', exampleVi: 'Tính xác suất để chữ số đầu tiên là 1.' },
  { term: 'first digit', ipa: '/fɜːrst ˈdɪdʒ.ɪt/', viRead: 'phớ-st đi-chít', vi: 'chữ số đầu tiên', cat: 'models', example: 'The first digit of the number.', exampleVi: 'Chữ số đầu tiên của số đó.' },
  { term: 'randomly chosen', ipa: '/ˈræn.dəm.li ˈtʃoʊ.zən/', viRead: 'răn-đầm-li chô-zần', vi: 'chọn ngẫu nhiên', cat: 'models', example: 'The numbers are randomly chosen.', exampleVi: 'Các số được chọn ngẫu nhiên.' },
  { term: 'multiple choice', ipa: '/ˈmʌl.tə.pəl tʃɔɪs/', viRead: 'mắl-ti-pồ choi-s', vi: 'trắc nghiệm', cat: 'tasks', example: 'This is a multiple choice question.', exampleVi: 'Đây là câu hỏi trắc nghiệm.' },
  { term: 'statement', ipa: '/ˈsteɪt.mənt/', viRead: 'xtêt-mần-t', vi: 'khẳng định', cat: 'tasks', example: 'Which statement is false?', exampleVi: 'Khẳng định nào sai?' },
  { term: 'false', ipa: '/fɔːls/', viRead: 'pho-l-x', vi: 'sai', cat: 'tasks', example: 'The statement is false.', exampleVi: 'Khẳng định này sai.' },
  { term: 'correct', ipa: '/kəˈrekt/', viRead: 'cờ-réc-t', vi: 'đúng', cat: 'tasks', example: 'Choose the correct answer.', exampleVi: 'Chọn đáp án đúng.' },
  { term: 'simplify', ipa: '/ˈsɪm.plə.faɪ/', viRead: 'xim-plờ-phai', vi: 'rút gọn', cat: 'tasks', example: 'Simplify the expression.', exampleVi: 'Rút gọn biểu thức.' },
  { term: 'evaluate', ipa: '/ɪˈvæl.ju.eɪt/', viRead: 'i-van-liu-ết', vi: 'tính giá trị', cat: 'tasks', example: 'Evaluate the expression.', exampleVi: 'Tính giá trị biểu thức.' },
  { term: 'express in terms of', ipa: '/ɪkˈspres ɪn tɜːrmz əv/', viRead: 'ích-xprét in tờm-z ờv', vi: 'biểu diễn theo', cat: 'tasks', example: 'Express log base six of five in terms of a and b.', exampleVi: 'Biểu diễn log_6 5 theo a và b.' },
  { term: 'round', ipa: '/raʊnd/', viRead: 'raon-d', vi: 'làm tròn', cat: 'tasks', example: 'Round to two decimal places.', exampleVi: 'Làm tròn đến hai chữ số thập phân.' },
];

// Cách đọc công thức bằng tiếng Anh (dùng cho mục "Reading formulas aloud" và để kiểm tra nút Đọc)
export const FORMULA_READING = [
  { tex: r`x^{\alpha} \cdot x^{\beta} = x^{\alpha + \beta}`, say: 'x to the power alpha times x to the power beta equals x to the power, alpha plus beta', vi: 'x mũ anpha nhân x mũ bêta bằng x mũ (anpha cộng bêta)' },
  { tex: r`(xy)^{\alpha} = x^{\alpha} y^{\alpha}`, say: 'x y, all to the power alpha, equals x to the power alpha times y to the power alpha', vi: '(xy) mũ anpha bằng x mũ anpha nhân y mũ anpha' },
  { tex: r`\sqrt{x\sqrt{x\sqrt{x}}} = x^{\frac{7}{8}}`, say: 'the square root of x times the square root of x times the square root of x, equals x to the power seven eighths', vi: 'căn x căn x căn x bằng x mũ 7/8' },
  { tex: r`\log_a (a^3 b^2) = 3 + 2\log_a b`, say: 'log base a of, a cubed times b squared, equals three plus two times log base a of b', vi: 'log_a của (a^3 b^2) bằng 3 cộng 2 log_a b' },
  { tex: r`\log_a \dfrac{1}{x} = -\log_a x`, say: 'log base a of one over x equals negative log base a of x', vi: 'log_a của 1/x bằng trừ log_a x' },
  { tex: r`\log_6 5 = \dfrac{ab}{a + b}`, say: 'log base six of five equals a b over, a plus b', vi: 'log_6 5 bằng ab chia (a cộng b)' },
  { tex: r`y = \ln x`, say: 'y equals natural log of x', vi: 'y bằng ln x' },
  { tex: r`y = e^{-x}`, say: 'y equals e to the power negative x', vi: 'y bằng e mũ âm x' },
  { tex: r`D = [1; +\infty)`, say: 'the domain is the closed interval from one to plus infinity', vi: 'tập xác định là nửa khoảng [1; +∞)' },
  { tex: r`D = (0; e)`, say: 'the domain is the open interval from zero to e', vi: 'tập xác định là khoảng (0; e)' },
  { tex: r`A = P\left(1 - \dfrac{r}{100}\right)^n`, say: 'A equals P times, one minus r over one hundred, all to the power n', vi: 'A bằng P nhân (1 trừ r chia 100) mũ n' },
  { tex: r`N(t) = N_0 e^{rt}`, say: 'N of t equals N sub zero times e to the power r t', vi: 'N(t) bằng N_0 nhân e mũ r t' },
  { tex: r`P = \log \dfrac{d + 1}{d}`, say: 'P equals log of, d plus one, over d', vi: 'P bằng log của (d + 1) chia d' },
  { tex: r`d = \dfrac{1}{10^P - 1}`, say: 'd equals one over, ten to the power P, minus one', vi: 'd bằng 1 chia (10 mũ P trừ 1)' },
];
// ---------------------------------------------------------------------
// 5. SGK TƯƠNG TÁC (Tab 3) – theo đúng thứ tự trang 25 → 26
//    hint: mỗi DÒNG là một bước gợi ý (hiện lần lượt từng dòng khi bấm "Gợi ý tiếp")
//    solution: mỗi dòng là một bước/ý của lời giải
//    plots: (tuỳ chọn) đồ thị vẽ bằng app khi bấm "Xem đồ thị"
//    teacherNote: ghi chú cho giáo viên – KHÔNG hiển thị cho học sinh
//    sectionId: 'trac-nghiem' (Phần A) | 'tu-luan' (Phần B)
//    kind: 'khoi-dong' | 'hd' | 'ch' | 'vd' | 'lt' | 'vdung' | 'mt' | 'bt' | 'eb'
// ---------------------------------------------------------------------
export type SgkItem = {
  id: string; page: number; sectionId: string;
  kind: 'khoi-dong' | 'hd' | 'ch' | 'vd' | 'lt' | 'vdung' | 'mt' | 'bt' | 'eb';
  name: Bi; level: Level; problem: Bi; hint: Bi; solution: Bi;
  plots?: Plot[]; teacherNote?: string;
  // Chỉ có ở câu trắc nghiệm: options (A, B, C, D theo thứ tự) và correct (0 = A, 1 = B, 2 = C, 3 = D)
  mcq?: { options: Bi[]; correct: number };
};

export const SGK_ITEMS: SgkItem[] = [
  // ---------------- TRANG 25 – A. TRẮC NGHIỆM ----------------
  {
    id: 'bt-6-27', page: 25, sectionId: 'trac-nghiem', kind: 'bt', level: 'basic',
    name: T('Bài 6.27', 'Exercise 6.27'),
    problem: T(r`Cho hai số thực dương $x$, $y$ và hai số thực $\alpha$, $\beta$ tuỳ ý. Khẳng định nào sau đây là SAI?`, r`Let $x$, $y$ be two positive real numbers and $\alpha$, $\beta$ any two real numbers. Which of the following statements is FALSE?`),
    mcq: {
      options: [
        T(r`$x^{\alpha} \cdot x^{\beta} = x^{\alpha + \beta}$`, r`$x^{\alpha} \cdot x^{\beta} = x^{\alpha + \beta}$`),
        T(r`$x^{\alpha} \cdot y^{\beta} = (xy)^{\alpha + \beta}$`, r`$x^{\alpha} \cdot y^{\beta} = (xy)^{\alpha + \beta}$`),
        T(r`$(x^{\alpha})^{\beta} = x^{\alpha \cdot \beta}$`, r`$(x^{\alpha})^{\beta} = x^{\alpha \cdot \beta}$`),
        T(r`$(xy)^{\alpha} = x^{\alpha} \cdot y^{\alpha}$`, r`$(xy)^{\alpha} = x^{\alpha} \cdot y^{\alpha}$`),
      ],
      correct: 1,
    },
    hint: T(
      r`Đối chiếu từng phương án với các tính chất của luỹ thừa số mũ thực.
Chỉ gộp thành $(xy)^{\bullet}$ khi hai số mũ bằng nhau.`,
      r`Compare each option with the properties of powers with real exponents.
You can combine into $(xy)^{\bullet}$ only when the two exponents are equal.`
    ),
    solution: T(
      r`A đúng (cùng cơ số thì cộng số mũ). C đúng (luỹ thừa của luỹ thừa thì nhân số mũ). D đúng (luỹ thừa của một tích).
B sai: $x^{\alpha} \cdot y^{\beta}$ có hai số mũ khác nhau và hai cơ số khác nhau nên không bằng $(xy)^{\alpha + \beta}$ (ví dụ $x = 2$, $y = 3$, $\alpha = 1$, $\beta = 0$: $2 \cdot 1 = 2 \ne 6^{1}$).
Đáp án: B.`,
      r`A is true (same base: add exponents). C is true (power of a power: multiply exponents). D is true (power of a product).
B is false: $x^{\alpha} \cdot y^{\beta}$ has different exponents and different bases so it is not $(xy)^{\alpha + \beta}$ (for example $x = 2$, $y = 3$, $\alpha = 1$, $\beta = 0$: $2 \cdot 1 = 2 \ne 6^{1}$).
Answer: B.`
    ),
  },
  {
    id: 'bt-6-28', page: 25, sectionId: 'trac-nghiem', kind: 'bt', level: 'standard',
    name: T('Bài 6.28', 'Exercise 6.28'),
    problem: T(r`Rút gọn biểu thức $\sqrt{x\sqrt{x\sqrt{x}}} : x^{\frac{5}{8}}$ $(x > 0)$ ta được:`, r`Simplify the expression $\sqrt{x\sqrt{x\sqrt{x}}} : x^{\frac{5}{8}}$ $(x > 0)$ to get:`),
    mcq: {
      options: [
        T(r`$\sqrt[4]{x}$`, r`$\sqrt[4]{x}$`),
        T(r`$\sqrt{x}$`, r`$\sqrt{x}$`),
        T(r`$\sqrt[3]{x}$`, r`$\sqrt[3]{x}$`),
        T(r`$\sqrt[5]{x}$`, r`$\sqrt[5]{x}$`),
      ],
      correct: 0,
    },
    hint: T(
      r`Đổi sang số mũ phân số, từ căn trong cùng ra ngoài: $\sqrt{x} = x^{\frac{1}{2}}$.
$x\sqrt{x} = x^{\frac{3}{2}}$; rồi $\sqrt{x\sqrt{x}} = x^{\frac{3}{4}}$; tiếp tục cho đến căn ngoài cùng.
Cuối cùng chia cho $x^{\frac{5}{8}}$: trừ số mũ.`,
      r`Convert to fractional exponents, from the innermost root outward: $\sqrt{x} = x^{\frac{1}{2}}$.
$x\sqrt{x} = x^{\frac{3}{2}}$; then $\sqrt{x\sqrt{x}} = x^{\frac{3}{4}}$; continue to the outermost root.
Finally divide by $x^{\frac{5}{8}}$: subtract the exponents.`
    ),
    solution: T(
      r`$\sqrt{x} = x^{\frac{1}{2}}$ ; $x\sqrt{x} = x^{\frac{3}{2}}$ ; $\sqrt{x\sqrt{x}} = x^{\frac{3}{4}}$ ; $x\sqrt{x\sqrt{x}} = x^{\frac{7}{4}}$ ; $\sqrt{x\sqrt{x\sqrt{x}}} = x^{\frac{7}{8}}$.
$x^{\frac{7}{8}} : x^{\frac{5}{8}} = x^{\frac{2}{8}} = x^{\frac{1}{4}} = \sqrt[4]{x}$.
Đáp án: A.`,
      r`$\sqrt{x} = x^{\frac{1}{2}}$ ; $x\sqrt{x} = x^{\frac{3}{2}}$ ; $\sqrt{x\sqrt{x}} = x^{\frac{3}{4}}$ ; $x\sqrt{x\sqrt{x}} = x^{\frac{7}{4}}$ ; $\sqrt{x\sqrt{x\sqrt{x}}} = x^{\frac{7}{8}}$.
$x^{\frac{7}{8}} : x^{\frac{5}{8}} = x^{\frac{2}{8}} = x^{\frac{1}{4}} = \sqrt[4]{x}$.
Answer: A.`
    ),
  },
  {
    id: 'bt-6-29', page: 25, sectionId: 'trac-nghiem', kind: 'bt', level: 'basic',
    name: T('Bài 6.29', 'Exercise 6.29'),
    problem: T(r`Cho hai số thực dương $a$, $b$ với $a \ne 1$. Khẳng định nào sau đây là ĐÚNG?`, r`Let $a$, $b$ be two positive real numbers with $a \ne 1$. Which of the following statements is TRUE?`),
    mcq: {
      options: [
        T(r`$\log_a (a^3 b^2) = 3 + \log_a b$`, r`$\log_a (a^3 b^2) = 3 + \log_a b$`),
        T(r`$\log_a (a^3 b^2) = 3 + 2\log_a b$`, r`$\log_a (a^3 b^2) = 3 + 2\log_a b$`),
        T(r`$\log_a (a^3 b^2) = \dfrac{3}{2} + \log_a b$`, r`$\log_a (a^3 b^2) = \dfrac{3}{2} + \log_a b$`),
        T(r`$\log_a (a^3 b^2) = \dfrac{1}{3} + \dfrac{1}{2}\log_a b$`, r`$\log_a (a^3 b^2) = \dfrac{1}{3} + \dfrac{1}{2}\log_a b$`),
      ],
      correct: 1,
    },
    hint: T(
      r`Tách tích: $\log_a (a^3 b^2) = \log_a a^3 + \log_a b^2$.
Rồi dùng $\log_a a^3 = 3$ và $\log_a b^2 = 2\log_a b$.`,
      r`Split the product: $\log_a (a^3 b^2) = \log_a a^3 + \log_a b^2$.
Then use $\log_a a^3 = 3$ and $\log_a b^2 = 2\log_a b$.`
    ),
    solution: T(
      r`$\log_a (a^3 b^2) = \log_a a^3 + \log_a b^2 = 3 + 2\log_a b$.
Đáp án: B.`,
      r`$\log_a (a^3 b^2) = \log_a a^3 + \log_a b^2 = 3 + 2\log_a b$.
Answer: B.`
    ),
  },
  {
    id: 'bt-6-30', page: 25, sectionId: 'trac-nghiem', kind: 'bt', level: 'basic',
    name: T('Bài 6.30', 'Exercise 6.30'),
    problem: T(r`Cho bốn số thực dương $a$, $b$, $x$, $y$ với $a, b \ne 1$. Khẳng định nào sau đây là SAI?`, r`Let $a$, $b$, $x$, $y$ be four positive real numbers with $a, b \ne 1$. Which of the following statements is FALSE?`),
    mcq: {
      options: [
        T(r`$\log_a (xy) = \log_a x + \log_a y$`, r`$\log_a (xy) = \log_a x + \log_a y$`),
        T(r`$\log_a \dfrac{x}{y} = \log_a x - \log_a y$`, r`$\log_a \dfrac{x}{y} = \log_a x - \log_a y$`),
        T(r`$\log_a \dfrac{1}{x} = \dfrac{1}{\log_a x}$`, r`$\log_a \dfrac{1}{x} = \dfrac{1}{\log_a x}$`),
        T(r`$\log_a b \cdot \log_b x = \log_a x$`, r`$\log_a b \cdot \log_b x = \log_a x$`),
      ],
      correct: 2,
    },
    hint: T(
      r`A và B là quy tắc tích và thương.
D: dùng đổi cơ số $\log_b x = \dfrac{\log_a x}{\log_a b}$.
C: thử $\log_a \dfrac{1}{x} = \log_a x^{-1}$.`,
      r`A and B are the product and quotient rules.
D: use change of base $\log_b x = \dfrac{\log_a x}{\log_a b}$.
C: try $\log_a \dfrac{1}{x} = \log_a x^{-1}$.`
    ),
    solution: T(
      r`A, B đúng (quy tắc lôgarit của tích, của thương). D đúng: $\log_a b \cdot \log_b x = \log_a b \cdot \dfrac{\log_a x}{\log_a b} = \log_a x$.
C sai: $\log_a \dfrac{1}{x} = \log_a x^{-1} = -\log_a x$, không phải $\dfrac{1}{\log_a x}$ (ví dụ $a = 2$, $x = 4$: $\log_2 \dfrac{1}{4} = -2$ còn $\dfrac{1}{\log_2 4} = \dfrac{1}{2}$).
Đáp án: C.`,
      r`A, B are true (product and quotient rules). D is true: $\log_a b \cdot \log_b x = \log_a b \cdot \dfrac{\log_a x}{\log_a b} = \log_a x$.
C is false: $\log_a \dfrac{1}{x} = \log_a x^{-1} = -\log_a x$, not $\dfrac{1}{\log_a x}$ (for example $a = 2$, $x = 4$: $\log_2 \dfrac{1}{4} = -2$ while $\dfrac{1}{\log_2 4} = \dfrac{1}{2}$).
Answer: C.`
    ),
  },
  {
    id: 'bt-6-31', page: 25, sectionId: 'trac-nghiem', kind: 'bt', level: 'standard',
    name: T('Bài 6.31', 'Exercise 6.31'),
    problem: T(r`Đặt $\log_2 5 = a$, $\log_3 5 = b$. Khi đó, $\log_6 5$ tính theo $a$ và $b$ bằng:`, r`Let $\log_2 5 = a$, $\log_3 5 = b$. Then $\log_6 5$ in terms of $a$ and $b$ equals:`),
    mcq: {
      options: [
        T(r`$\dfrac{ab}{a + b}$`, r`$\dfrac{ab}{a + b}$`),
        T(r`$\dfrac{1}{a + b}$`, r`$\dfrac{1}{a + b}$`),
        T(r`$a^2 + b^2$`, r`$a^2 + b^2$`),
        T(r`$a + b$`, r`$a + b$`),
      ],
      correct: 0,
    },
    hint: T(
      r`Dùng $\log_6 5 = \dfrac{1}{\log_5 6}$ và $\log_5 6 = \log_5 2 + \log_5 3$.
Mà $\log_5 2 = \dfrac{1}{\log_2 5} = \dfrac{1}{a}$ và $\log_5 3 = \dfrac{1}{b}$.`,
      r`Use $\log_6 5 = \dfrac{1}{\log_5 6}$ and $\log_5 6 = \log_5 2 + \log_5 3$.
Here $\log_5 2 = \dfrac{1}{\log_2 5} = \dfrac{1}{a}$ and $\log_5 3 = \dfrac{1}{b}$.`
    ),
    solution: T(
      r`$\log_6 5 = \dfrac{1}{\log_5 6} = \dfrac{1}{\log_5 2 + \log_5 3} = \dfrac{1}{\frac{1}{a} + \frac{1}{b}} = \dfrac{1}{\frac{a + b}{ab}} = \dfrac{ab}{a + b}$.
Đáp án: A.`,
      r`$\log_6 5 = \dfrac{1}{\log_5 6} = \dfrac{1}{\log_5 2 + \log_5 3} = \dfrac{1}{\frac{1}{a} + \frac{1}{b}} = \dfrac{1}{\frac{a + b}{ab}} = \dfrac{ab}{a + b}$.
Answer: A.`
    ),
  },
  {
    id: 'bt-6-32', page: 25, sectionId: 'trac-nghiem', kind: 'bt', level: 'basic',
    name: T('Bài 6.32', 'Exercise 6.32'),
    problem: T(r`Cho hàm số $y = 2^x$. Khẳng định nào sau đây là SAI?`, r`Given the function $y = 2^x$. Which of the following statements is FALSE?`),
    mcq: {
      options: [
        T(r`Tập xác định của hàm số là $\mathbb{R}$.`, r`The domain of the function is $\mathbb{R}$.`),
        T(r`Tập giá trị của hàm số là $(0; +\infty)$.`, r`The range of the function is $(0; +\infty)$.`),
        T(r`Đồ thị của hàm số cắt trục $Ox$ tại đúng một điểm.`, r`The graph of the function meets the $Ox$ axis at exactly one point.`),
        T(r`Hàm số đồng biến trên tập xác định của nó.`, r`The function is increasing on its domain.`),
      ],
      correct: 2,
    },
    hint: T(
      r`Nhớ các tính chất của hàm số mũ $y = a^x$: tập xác định, tập giá trị, chiều biến thiên và vị trí đồ thị.
Đồ thị có nằm phía trên trục hoành không? $2^x = 0$ có nghiệm không?`,
      r`Recall the properties of $y = a^x$: domain, range, monotonicity and the position of the graph.
Is the graph above the $x$-axis? Does $2^x = 0$ have a solution?`
    ),
    solution: T(
      r`A, B, D đúng (với cơ số $2 > 1$ hàm số đồng biến trên $\mathbb{R}$, tập giá trị $(0; +\infty)$).
C sai: $2^x > 0$ với mọi $x$ nên đồ thị luôn nằm phía trên trục hoành và KHÔNG cắt trục $Ox$.
Đáp án: C.`,
      r`A, B, D are true (with base $2 > 1$ the function is increasing on $\mathbb{R}$, range $(0; +\infty)$).
C is false: $2^x > 0$ for every $x$, so the graph is always above the $x$-axis and does NOT meet the $Ox$ axis.
Answer: C.`
    ),
    plots: [{
      title: T('Đồ thị $y = 2^x$ không cắt trục hoành', 'The graph of $y = 2^x$ does not meet the $x$-axis'),
      xRange: [-4, 4], yRange: [-1, 9],
      curves: [{ expr: '2^x', from: -4, to: 3.1, label: 'y = 2^x' }],
      points: [{ x: 0, y: 1 }, { x: 1, y: 2 }],
    }],
  },
  {
    id: 'bt-6-33', page: 25, sectionId: 'trac-nghiem', kind: 'bt', level: 'basic',
    name: T('Bài 6.33', 'Exercise 6.33'),
    problem: T(r`Hàm số nào sau đây đồng biến trên tập xác định của nó?`, r`Which of the following functions is increasing on its domain?`),
    mcq: {
      options: [
        T(r`$y = \log_{0{,}5} x$`, r`$y = \log_{0.5} x$`),
        T(r`$y = e^{-x}$`, r`$y = e^{-x}$`),
        T(r`$y = \left(\dfrac{1}{3}\right)^x$`, r`$y = \left(\dfrac{1}{3}\right)^x$`),
        T(r`$y = \ln x$`, r`$y = \ln x$`),
      ],
      correct: 3,
    },
    hint: T(
      r`Hàm số mũ/lôgarit đồng biến khi cơ số lớn hơn $1$, nghịch biến khi cơ số trong $(0; 1)$.
Chú ý $e^{-x} = \left(\dfrac{1}{e}\right)^x$.`,
      r`An exponential/logarithmic function is increasing when the base is greater than $1$ and decreasing when the base is in $(0; 1)$.
Note $e^{-x} = \left(\dfrac{1}{e}\right)^x$.`
    ),
    solution: T(
      r`A: cơ số $0{,}5 < 1$ nên nghịch biến. B: $e^{-x} = \left(\dfrac{1}{e}\right)^x$, cơ số $\dfrac{1}{e} < 1$ nên nghịch biến. C: cơ số $\dfrac{1}{3} < 1$ nên nghịch biến.
D: $y = \ln x$ có cơ số $e > 1$ nên đồng biến trên $(0; +\infty)$.
Đáp án: D.`,
      r`A: base $0.5 < 1$ so decreasing. B: $e^{-x} = \left(\dfrac{1}{e}\right)^x$, base $\dfrac{1}{e} < 1$ so decreasing. C: base $\dfrac{1}{3} < 1$ so decreasing.
D: $y = \ln x$ has base $e > 1$ so it is increasing on $(0; +\infty)$.
Answer: D.`
    ),
  },
  {
    id: 'bt-6-34', page: 25, sectionId: 'trac-nghiem', kind: 'bt', level: 'advanced',
    name: T('Bài 6.34. So sánh cơ số từ đồ thị', 'Exercise 6.34. Comparing bases from graphs'),
    problem: T(
      r`Cho đồ thị ba hàm số $y = \log_a x$, $y = \log_b x$ và $y = \log_c x$ như hình trong sách (đường $y = \log_a x$ đi lên và dốc nhất, $y = \log_b x$ đi lên và thoải hơn, $y = \log_c x$ đi xuống). Mệnh đề nào sau đây là đúng?`,
      r`The graphs of the three functions $y = \log_a x$, $y = \log_b x$ and $y = \log_c x$ are given as in the textbook figure ($y = \log_a x$ rises and is the steepest, $y = \log_b x$ rises more gently, $y = \log_c x$ goes down). Which of the following statements is correct?`
    ),
    mcq: {
      options: [
        T(r`$a > b > c$`, r`$a > b > c$`),
        T(r`$b > a > c$`, r`$b > a > c$`),
        T(r`$a > c > b$`, r`$a > c > b$`),
        T(r`$b > c > a$`, r`$b > c > a$`),
      ],
      correct: 1,
    },
    hint: T(
      r`Đồ thị đi xuống thì cơ số nhỏ hơn $1$: đó là $c$.
Hai đồ thị đi lên có cơ số lớn hơn $1$. Với $x > 1$: $\log_a x = \dfrac{\ln x}{\ln a}$, cơ số càng lớn thì $\ln a$ càng lớn nên giá trị càng nhỏ (đồ thị thoải hơn).`,
      r`A graph that goes down has base less than $1$: that is $c$.
The two rising graphs have bases greater than $1$. For $x > 1$: $\log_a x = \dfrac{\ln x}{\ln a}$, the larger the base the larger $\ln a$, so the smaller the value (the flatter the graph).`
    ),
    solution: T(
      r`Đồ thị $y = \log_c x$ đi xuống nên $0 < c < 1$. Hai đồ thị còn lại đi lên nên $a > 1$, $b > 1$.
Với $x > 1$, đồ thị $y = \log_a x$ nằm cao hơn $y = \log_b x$, tức $\dfrac{\ln x}{\ln a} > \dfrac{\ln x}{\ln b} \iff \ln a < \ln b \iff a < b$.
Vậy $b > a > 1 > c$, tức $b > a > c$.
Đáp án: B.`,
      r`The graph of $y = \log_c x$ goes down so $0 < c < 1$. The other two go up so $a > 1$, $b > 1$.
For $x > 1$, the graph of $y = \log_a x$ is higher than $y = \log_b x$, i.e. $\dfrac{\ln x}{\ln a} > \dfrac{\ln x}{\ln b} \iff \ln a < \ln b \iff a < b$.
So $b > a > 1 > c$, i.e. $b > a > c$.
Answer: B.`
    ),
    plots: [{
      title: T('Minh hoạ: $a = 2$, $b = 5$, $c = \\dfrac{1}{2}$', 'Illustration: $a = 2$, $b = 5$, $c = \\dfrac{1}{2}$'),
      xRange: [-1, 9], yRange: [-3, 4],
      curves: [
        { expr: 'logb(2, x)', from: 0, to: 9, openFrom: true, label: 'y = log_a x (a = 2)' },
        { expr: 'logb(5, x)', from: 0, to: 9, openFrom: true, label: 'y = log_b x (b = 5)' },
        { expr: 'logb(1/2, x)', from: 0, to: 9, openFrom: true, label: 'y = log_c x (c = 1/2)' },
      ],
      points: [{ x: 1, y: 0 }],
    }],
    teacherNote: 'Đồ thị minh hoạ dùng các giá trị cơ số tuỳ chọn (a = 2, b = 5, c = 1/2) thoả điều kiện đúng với hình trong sách; hình sách không ghi giá trị cụ thể.',
  },

  // ---------------- TRANG 26 – B. TỰ LUẬN ----------------
  {
    id: 'bt-6-35', page: 26, sectionId: 'tu-luan', kind: 'bt', level: 'advanced',
    name: T('Bài 6.35', 'Exercise 6.35'),
    problem: T(
      r`Cho $0 < a \ne 1$. Tính giá trị của biểu thức $B = \log_a \left(\dfrac{a^2 \cdot \sqrt[3]{a} \cdot \sqrt[5]{a^4}}{\sqrt[4]{a}}\right) + a^{2\log_a \frac{\sqrt{105}}{30}}$.`,
      r`Let $0 < a \ne 1$. Evaluate $B = \log_a \left(\dfrac{a^2 \cdot \sqrt[3]{a} \cdot \sqrt[5]{a^4}}{\sqrt[4]{a}}\right) + a^{2\log_a \frac{\sqrt{105}}{30}}$.`
    ),
    hint: T(
      r`Số hạng 1: đổi mọi căn sang số mũ phân số rồi cộng, trừ số mũ của $a$ trong ngoặc; sau đó dùng $\log_a a^{\alpha} = \alpha$.
Số hạng 2: $a^{2\log_a u} = a^{\log_a u^2} = u^2$ với $u = \dfrac{\sqrt{105}}{30}$.`,
      r`Term 1: convert every root to a fractional exponent, then add and subtract the exponents of $a$ inside the bracket; then use $\log_a a^{\alpha} = \alpha$.
Term 2: $a^{2\log_a u} = a^{\log_a u^2} = u^2$ with $u = \dfrac{\sqrt{105}}{30}$.`
    ),
    solution: T(
      r`Biểu thức trong ngoặc $= a^{2 + \frac{1}{3} + \frac{4}{5} - \frac{1}{4}} = a^{\frac{120 + 20 + 48 - 15}{60}} = a^{\frac{173}{60}}$, nên số hạng thứ nhất bằng $\dfrac{173}{60}$.
Số hạng thứ hai: $a^{2\log_a \frac{\sqrt{105}}{30}} = \left(\dfrac{\sqrt{105}}{30}\right)^2 = \dfrac{105}{900} = \dfrac{7}{60}$.
Vậy $B = \dfrac{173}{60} + \dfrac{7}{60} = \dfrac{180}{60} = 3$.`,
      r`The expression in the bracket $= a^{2 + \frac{1}{3} + \frac{4}{5} - \frac{1}{4}} = a^{\frac{120 + 20 + 48 - 15}{60}} = a^{\frac{173}{60}}$, so the first term equals $\dfrac{173}{60}$.
The second term: $a^{2\log_a \frac{\sqrt{105}}{30}} = \left(\dfrac{\sqrt{105}}{30}\right)^2 = \dfrac{105}{900} = \dfrac{7}{60}$.
So $B = \dfrac{173}{60} + \dfrac{7}{60} = \dfrac{180}{60} = 3$.`
    ),
    teacherNote: 'Số mũ ở số hạng thứ hai (2 log_a (√105/30)) đọc từ ảnh trang 26; đáp số 3 tròn trịa cho thấy cách đọc đúng. Nên đối chiếu lại với sách.',
  },
  {
    id: 'bt-6-36', page: 26, sectionId: 'tu-luan', kind: 'bt', level: 'standard',
    name: T('Bài 6.36', 'Exercise 6.36'),
    problem: T(r`Giải các phương trình sau: a) $3^{1-2x} = 4^x$ ; b) $\log_3 (x + 1) + \log_3 (x + 4) = 2$.`, r`Solve the following equations: a) $3^{1-2x} = 4^x$ ; b) $\log_3 (x + 1) + \log_3 (x + 4) = 2$.`),
    hint: T(
      r`Câu a: hai vế khác cơ số, lấy $\ln$ hai vế: $(1 - 2x)\ln 3 = x\ln 4$, rồi gom $x$ về một vế.
Câu b: điều kiện $x + 1 > 0$ và $x + 4 > 0$ (tức $x > -1$); gộp $\log_3 \left[(x + 1)(x + 4)\right] = 2$ nên $(x + 1)(x + 4) = 9$.`,
      r`Part a: different bases, take $\ln$ of both sides: $(1 - 2x)\ln 3 = x\ln 4$, then collect $x$ on one side.
Part b: condition $x + 1 > 0$ and $x + 4 > 0$ (i.e. $x > -1$); combine $\log_3 \left[(x + 1)(x + 4)\right] = 2$ so $(x + 1)(x + 4) = 9$.`
    ),
    solution: T(
      r`a) $(1 - 2x)\ln 3 = x\ln 4 \iff \ln 3 = x(\ln 4 + 2\ln 3) = x\ln 36 \iff x = \dfrac{\ln 3}{\ln 36} = \log_{36} 3 \approx 0{,}3066$.
b) Điều kiện: $x > -1$. Phương trình $\iff (x + 1)(x + 4) = 9 \iff x^2 + 5x - 5 = 0 \iff x = \dfrac{-5 \pm 3\sqrt{5}}{2}$.
Chỉ $x = \dfrac{-5 + 3\sqrt{5}}{2}$ ($\approx 0{,}854 > -1$) thoả mãn; nghiệm $x = \dfrac{-5 - 3\sqrt{5}}{2}$ ($\approx -5{,}854$) bị loại.`,
      r`a) $(1 - 2x)\ln 3 = x\ln 4 \iff \ln 3 = x(\ln 4 + 2\ln 3) = x\ln 36 \iff x = \dfrac{\ln 3}{\ln 36} = \log_{36} 3 \approx 0.3066$.
b) Condition: $x > -1$. The equation $\iff (x + 1)(x + 4) = 9 \iff x^2 + 5x - 5 = 0 \iff x = \dfrac{-5 \pm 3\sqrt{5}}{2}$.
Only $x = \dfrac{-5 + 3\sqrt{5}}{2}$ ($\approx 0.854 > -1$) satisfies it; the root $x = \dfrac{-5 - 3\sqrt{5}}{2}$ ($\approx -5.854$) is rejected.`
    ),
  },
  {
    id: 'bt-6-37', page: 26, sectionId: 'tu-luan', kind: 'bt', level: 'standard',
    name: T('Bài 6.37. Tập xác định', 'Exercise 6.37. Domain'),
    problem: T(r`Tìm tập xác định của các hàm số sau: a) $y = \sqrt{4^x - 2^{x+1}}$ ; b) $y = \ln(1 - \ln x)$.`, r`Find the domain of the following functions: a) $y = \sqrt{4^x - 2^{x+1}}$ ; b) $y = \ln(1 - \ln x)$.`),
    hint: T(
      r`Câu a: căn thức cần biểu thức trong căn $\ge 0$. Viết $4^x = (2^x)^2$ và $2^{x+1} = 2 \cdot 2^x$, đặt nhân tử chung $2^x$.
Câu b: hàm lôgarit ngoài cần $1 - \ln x > 0$ VÀ lôgarit trong cần $x > 0$.`,
      r`Part a: a square root needs the expression inside $\ge 0$. Write $4^x = (2^x)^2$ and $2^{x+1} = 2 \cdot 2^x$, factor out $2^x$.
Part b: the outer logarithm needs $1 - \ln x > 0$ AND the inner logarithm needs $x > 0$.`
    ),
    solution: T(
      r`a) Cần $4^x - 2^{x+1} \ge 0 \iff 2^x(2^x - 2) \ge 0 \iff 2^x \ge 2$ (vì $2^x > 0$) $\iff x \ge 1$. Tập xác định: $D = [1; +\infty)$.
b) Cần $x > 0$ và $1 - \ln x > 0 \iff \ln x < 1 \iff x < e$. Tập xác định: $D = (0; e)$.`,
      r`a) We need $4^x - 2^{x+1} \ge 0 \iff 2^x(2^x - 2) \ge 0 \iff 2^x \ge 2$ (since $2^x > 0$) $\iff x \ge 1$. Domain: $D = [1; +\infty)$.
b) We need $x > 0$ and $1 - \ln x > 0 \iff \ln x < 1 \iff x < e$. Domain: $D = (0; e)$.`
    ),
  },
  {
    id: 'bt-6-38', page: 26, sectionId: 'tu-luan', kind: 'bt', level: 'standard',
    name: T('Bài 6.38. Lạm phát', 'Exercise 6.38. Inflation'),
    problem: T(
      r`Lạm phát là sự tăng mức giá chung một cách liên tục của hàng hoá và dịch vụ theo thời gian, tức là sự mất giá trị của một loại tiền tệ nào đó. Chẳng hạn, nếu lạm phát là 5% một năm thì sức mua của 1 triệu đồng sau một năm chỉ còn là 950 nghìn đồng (vì đã giảm mất 5% của 1 triệu đồng, tức là 50 000 đồng). Nói chung, nếu tỉ lệ lạm phát trung bình là $r\%$ một năm thì tổng số tiền $P$ ban đầu, sau $n$ năm số tiền đó chỉ còn giá trị là $A = P \cdot \left(1 - \dfrac{r}{100}\right)^n$.
a) Nếu tỉ lệ lạm phát là 8% một năm thì sức mua của 100 triệu đồng sau hai năm sẽ còn lại bao nhiêu?
b) Nếu sức mua của 100 triệu đồng sau hai năm chỉ còn là 90 triệu đồng thì tỉ lệ lạm phát trung bình của hai năm đó là bao nhiêu?
c) Nếu tỉ lệ lạm phát là 5% một năm thì sau bao nhiêu năm sức mua của số tiền ban đầu chỉ còn lại một nửa?`,
      r`Inflation is the continuous increase of the general price level of goods and services over time, that is, the loss of value of a currency. For example, if inflation is 5% per year then the purchasing power of 1 million dong after one year is only 950 thousand dong (since it lost 5% of 1 million dong, i.e. 50,000 dong). In general, if the average inflation rate is $r\%$ per year then an initial amount $P$ is worth only $A = P \cdot \left(1 - \dfrac{r}{100}\right)^n$ after $n$ years.
a) If the inflation rate is 8% per year, how much purchasing power remains from 100 million dong after two years?
b) If the purchasing power of 100 million dong after two years is only 90 million dong, what is the average inflation rate of those two years?
c) If the inflation rate is 5% per year, after how many years is the purchasing power of the initial amount only half?`
    ),
    hint: T(
      r`Câu a: thay $P = 100$, $r = 8$, $n = 2$.
Câu b: giải $100\left(1 - \dfrac{r}{100}\right)^2 = 90$: lấy căn bậc hai để có $1 - \dfrac{r}{100} = \sqrt{0{,}9}$.
Câu c: giải $0{,}95^n = \dfrac{1}{2}$ bằng lôgarit: $n = \log_{0{,}95} 0{,}5$.`,
      r`Part a: substitute $P = 100$, $r = 8$, $n = 2$.
Part b: solve $100\left(1 - \dfrac{r}{100}\right)^2 = 90$: take the square root to get $1 - \dfrac{r}{100} = \sqrt{0.9}$.
Part c: solve $0.95^n = \dfrac{1}{2}$ with logarithms: $n = \log_{0.95} 0.5$.`
    ),
    solution: T(
      r`a) $A = 100\left(1 - \dfrac{8}{100}\right)^2 = 100 \cdot 0{,}92^2 = 84{,}64$ (triệu đồng).
b) $100\left(1 - \dfrac{r}{100}\right)^2 = 90 \iff 1 - \dfrac{r}{100} = \sqrt{0{,}9} \approx 0{,}9487 \iff r \approx 5{,}13$. Tỉ lệ lạm phát trung bình khoảng $5{,}13\%$ một năm.
c) $P(0{,}95)^n = \dfrac{P}{2} \iff 0{,}95^n = 0{,}5 \iff n = \log_{0{,}95} 0{,}5 = \dfrac{\ln 0{,}5}{\ln 0{,}95} \approx 13{,}51$ (năm), tức khoảng $13{,}5$ năm.`,
      r`a) $A = 100\left(1 - \dfrac{8}{100}\right)^2 = 100 \cdot 0.92^2 = 84.64$ (million dong).
b) $100\left(1 - \dfrac{r}{100}\right)^2 = 90 \iff 1 - \dfrac{r}{100} = \sqrt{0.9} \approx 0.9487 \iff r \approx 5.13$. The average inflation rate is about $5.13\%$ per year.
c) $P(0.95)^n = \dfrac{P}{2} \iff 0.95^n = 0.5 \iff n = \log_{0.95} 0.5 = \dfrac{\ln 0.5}{\ln 0.95} \approx 13.51$ (years), about $13.5$ years.`
    ),
  },
  {
    id: 'bt-6-39', page: 26, sectionId: 'tu-luan', kind: 'bt', level: 'standard',
    name: T('Bài 6.39. Nuôi cấy vi khuẩn', 'Exercise 6.39. Bacterial culture'),
    problem: T(
      r`Giả sử quá trình nuôi cấy vi khuẩn tuân theo quy luật tăng trưởng tự do. Khi đó, nếu gọi $N_0$ là số lượng vi khuẩn ban đầu và $N(t)$ là số lượng vi khuẩn sau $t$ giờ thì ta có $N(t) = N_0 e^{rt}$, trong đó $r$ là tỉ lệ tăng trưởng vi khuẩn mỗi giờ.
Giả sử ban đầu có 500 con vi khuẩn và sau 1 giờ tăng lên 800 con. Hỏi:
a) Sau 5 giờ thì số lượng vi khuẩn là khoảng bao nhiêu con?
b) Sau bao lâu thì số lượng vi khuẩn ban đầu sẽ tăng lên gấp đôi?`,
      r`Suppose the bacterial culture follows the free growth law. Then if $N_0$ is the initial number of bacteria and $N(t)$ is the number after $t$ hours, we have $N(t) = N_0 e^{rt}$, where $r$ is the bacterial growth rate per hour.
Suppose there are 500 bacteria at first and 800 after 1 hour. Find:
a) About how many bacteria are there after 5 hours?
b) After how long does the initial number of bacteria double?`
    ),
    hint: T(
      r`Bước 1: tìm $r$ từ $N(1) = 800$: $500e^{r} = 800 \iff e^{r} = 1{,}6 \iff r = \ln 1{,}6$.
Câu a: $N(5) = 500e^{5r} = 500 \cdot (e^r)^5 = 500 \cdot 1{,}6^5$.
Câu b: giải $e^{rt} = 2$, được $t = \dfrac{\ln 2}{r}$.`,
      r`Step 1: find $r$ from $N(1) = 800$: $500e^{r} = 800 \iff e^{r} = 1.6 \iff r = \ln 1.6$.
Part a: $N(5) = 500e^{5r} = 500 \cdot (e^r)^5 = 500 \cdot 1.6^5$.
Part b: solve $e^{rt} = 2$, giving $t = \dfrac{\ln 2}{r}$.`
    ),
    solution: T(
      r`$N(1) = 500e^{r} = 800 \iff e^{r} = 1{,}6 \iff r = \ln 1{,}6 \approx 0{,}47$.
a) $N(5) = 500 \cdot 1{,}6^5 = 500 \cdot 10{,}48576 \approx 5\,243$ (con).
b) $N_0 e^{rt} = 2N_0 \iff e^{rt} = 2 \iff t = \dfrac{\ln 2}{r} = \dfrac{\ln 2}{\ln 1{,}6} \approx 1{,}47$ (giờ), khoảng $1$ giờ $28$ phút.`,
      r`$N(1) = 500e^{r} = 800 \iff e^{r} = 1.6 \iff r = \ln 1.6 \approx 0.47$.
a) $N(5) = 500 \cdot 1.6^5 = 500 \cdot 10.48576 \approx 5{,}243$ (bacteria).
b) $N_0 e^{rt} = 2N_0 \iff e^{rt} = 2 \iff t = \dfrac{\ln 2}{r} = \dfrac{\ln 2}{\ln 1.6} \approx 1.47$ (hours), about $1$ hour $28$ minutes.`
    ),
  },
  {
    id: 'bt-6-40', page: 26, sectionId: 'tu-luan', kind: 'bt', level: 'advanced',
    name: T('Bài 6.40. Công thức Benford', 'Exercise 6.40. Benford\'s formula'),
    problem: T(
      r`Vào năm 1938, nhà vật lí Frank Benford đã đưa ra một phương pháp để xác định xem một bộ số đã được chọn ngẫu nhiên hay đã được chọn theo cách thủ công. Nếu bộ số này không được chọn ngẫu nhiên thì công thức Benford sau sẽ được dùng ước tính xác suất $P$ để chữ số $d$ là chữ số đầu tiên của bộ số đó: $P = \log \dfrac{d + 1}{d}$. (Theo F. Benford, The Law of Anomalous Numbers, Proc. Am. Philos. Soc. 78 (1938), 551–572.)
Chẳng hạn, xác suất để chữ số đầu tiên là 9 bằng khoảng 4,6% (thay $d = 9$ trong công thức Benford để tính $P$).
a) Viết công thức tìm chữ số $d$ nếu cho trước xác suất $P$.
b) Tìm chữ số có xác suất bằng 9,7% được chọn.
c) Tính xác suất để chữ số đầu tiên là 1.`,
      r`In 1938 the physicist Frank Benford proposed a method to determine whether a set of numbers was chosen randomly or by hand. If the set was not chosen randomly, the following Benford formula is used to estimate the probability $P$ that the digit $d$ is the first digit of the set: $P = \log \dfrac{d + 1}{d}$. (After F. Benford, The Law of Anomalous Numbers, Proc. Am. Philos. Soc. 78 (1938), 551–572.)
For example, the probability that the first digit is 9 is about 4.6% (substitute $d = 9$ in Benford's formula to compute $P$).
a) Write a formula to find the digit $d$ when the probability $P$ is given.
b) Find the digit that has probability 9.7% of being chosen.
c) Compute the probability that the first digit is 1.`
    ),
    hint: T(
      r`Câu a: từ $P = \log \dfrac{d + 1}{d}$ suy ra $\dfrac{d + 1}{d} = 10^P$; giải phương trình ẩn $d$: $d + 1 = d \cdot 10^P$.
Câu b: thay $P = 0{,}097$ vào công thức câu a, rồi làm tròn thành chữ số nguyên.
Câu c: thay $d = 1$: $P = \log \dfrac{2}{1}$.`,
      r`Part a: from $P = \log \dfrac{d + 1}{d}$ we get $\dfrac{d + 1}{d} = 10^P$; solve for $d$: $d + 1 = d \cdot 10^P$.
Part b: substitute $P = 0.097$ into the formula of part a, then round to a whole digit.
Part c: substitute $d = 1$: $P = \log \dfrac{2}{1}$.`
    ),
    solution: T(
      r`a) $P = \log \dfrac{d + 1}{d} \iff \dfrac{d + 1}{d} = 10^P \iff d + 1 = d \cdot 10^P \iff d\,(10^P - 1) = 1 \iff d = \dfrac{1}{10^P - 1}$.
b) $P = 0{,}097$: $d = \dfrac{1}{10^{0{,}097} - 1} \approx \dfrac{1}{0{,}2503} \approx 3{,}99 \approx 4$. Kiểm tra: $\log \dfrac{5}{4} \approx 0{,}0969 \approx 9{,}7\%$. Chữ số cần tìm là $4$.
c) $d = 1$: $P = \log 2 \approx 0{,}3010$, tức khoảng $30{,}1\%$.`,
      r`a) $P = \log \dfrac{d + 1}{d} \iff \dfrac{d + 1}{d} = 10^P \iff d + 1 = d \cdot 10^P \iff d\,(10^P - 1) = 1 \iff d = \dfrac{1}{10^P - 1}$.
b) $P = 0.097$: $d = \dfrac{1}{10^{0.097} - 1} \approx \dfrac{1}{0.2503} \approx 3.99 \approx 4$. Check: $\log \dfrac{5}{4} \approx 0.0969 \approx 9.7\%$. The digit is $4$.
c) $d = 1$: $P = \log 2 \approx 0.3010$, i.e. about $30.1\%$.`
    ),
  },
];

// ---------------------------------------------------------------------
// 6. LUYỆN TẬP KIỂM TRA (Tab 4) – câu hỏi cố định, không sinh bằng AI
//    lv: 'nb' = Nhận biết · 'th' = Thông hiểu · 'vd' = Vận dụng
// ---------------------------------------------------------------------
export type Lv = 'nb' | 'th' | 'vd';

export const QUIZ = {
  // PHẦN I – Trắc nghiệm nhiều lựa chọn (6 câu: 3 nhận biết + 3 thông hiểu). correctIndex: 0=A, 1=B, 2=C, 3=D
  multipleChoice: [
    {
      id: 'mcq-1', lv: 'nb' as Lv,
      question: T(r`Giá trị của $8^{\frac{2}{3}}$ là:`, r`The value of $8^{\frac{2}{3}}$ is:`),
      options: [
        T(r`$2$`, r`$2$`),
        T(r`$4$`, r`$4$`),
        T(r`$\dfrac{16}{3}$`, r`$\dfrac{16}{3}$`),
        T(r`$64$`, r`$64$`),
      ],
      correctIndex: 1,
      explanation: T(r`$8^{\frac{2}{3}} = (2^3)^{\frac{2}{3}} = 2^2 = 4$.`, r`$8^{\frac{2}{3}} = (2^3)^{\frac{2}{3}} = 2^2 = 4$.`),
    },
    {
      id: 'mcq-2', lv: 'nb' as Lv,
      question: T(r`Giá trị của $\log_5 125$ là:`, r`The value of $\log_5 125$ is:`),
      options: [
        T(r`$2$`, r`$2$`),
        T(r`$3$`, r`$3$`),
        T(r`$5$`, r`$5$`),
        T(r`$25$`, r`$25$`),
      ],
      correctIndex: 1,
      explanation: T(r`$125 = 5^3$ nên $\log_5 125 = 3$.`, r`$125 = 5^3$ so $\log_5 125 = 3$.`),
    },
    {
      id: 'mcq-3', lv: 'nb' as Lv,
      question: T(r`Tập xác định của hàm số $y = \ln x$ là:`, r`The domain of the function $y = \ln x$ is:`),
      options: [
        T(r`$\mathbb{R}$`, r`$\mathbb{R}$`),
        T(r`$[0; +\infty)$`, r`$[0; +\infty)$`),
        T(r`$(0; +\infty)$`, r`$(0; +\infty)$`),
        T(r`$\mathbb{R} \setminus \{0\}$`, r`$\mathbb{R} \setminus \{0\}$`),
      ],
      correctIndex: 2,
      explanation: T(r`$\ln x$ chỉ có nghĩa khi $x > 0$ (không có lôgarit của số $0$ và số âm).`, r`$\ln x$ is defined only when $x > 0$ (there is no logarithm of $0$ or of negative numbers).`),
    },
    {
      id: 'mcq-4', lv: 'th' as Lv,
      question: T(r`Cho $\log_2 3 = a$. Khi đó $\log_4 9$ tính theo $a$ bằng:`, r`Let $\log_2 3 = a$. Then $\log_4 9$ in terms of $a$ equals:`),
      options: [
        T(r`$\dfrac{a}{2}$`, r`$\dfrac{a}{2}$`),
        T(r`$a$`, r`$a$`),
        T(r`$2a$`, r`$2a$`),
        T(r`$a^2$`, r`$a^2$`),
      ],
      correctIndex: 1,
      explanation: T(r`$\log_4 9 = \log_{2^2} 3^2 = \dfrac{1}{2} \cdot 2 \cdot \log_2 3 = \log_2 3 = a$.`, r`$\log_4 9 = \log_{2^2} 3^2 = \dfrac{1}{2} \cdot 2 \cdot \log_2 3 = \log_2 3 = a$.`),
    },
    {
      id: 'mcq-5', lv: 'th' as Lv,
      question: T(r`Tập nghiệm của bất phương trình $3^{x-1} > 9$ là:`, r`The solution set of the inequality $3^{x-1} > 9$ is:`),
      options: [
        T(r`$x > 2$`, r`$x > 2$`),
        T(r`$x > 3$`, r`$x > 3$`),
        T(r`$x < 3$`, r`$x < 3$`),
        T(r`$x > 1$`, r`$x > 1$`),
      ],
      correctIndex: 1,
      explanation: T(r`$3^{x-1} > 3^2 \iff x - 1 > 2 \iff x > 3$ (cơ số $3 > 1$ nên giữ chiều).`, r`$3^{x-1} > 3^2 \iff x - 1 > 2 \iff x > 3$ (the base $3 > 1$ so keep the sign).`),
    },
    {
      id: 'mcq-6', lv: 'th' as Lv,
      question: T(r`Nghiệm của phương trình $\log_2 (x - 1) = 3$ là:`, r`The solution of the equation $\log_2 (x - 1) = 3$ is:`),
      options: [
        T(r`$x = 7$`, r`$x = 7$`),
        T(r`$x = 8$`, r`$x = 8$`),
        T(r`$x = 9$`, r`$x = 9$`),
        T(r`$x = 5$`, r`$x = 5$`),
      ],
      correctIndex: 2,
      explanation: T(r`Điều kiện $x > 1$. $x - 1 = 2^3 = 8 \iff x = 9$ (thoả mãn điều kiện).`, r`Condition $x > 1$. $x - 1 = 2^3 = 8 \iff x = 9$ (it satisfies the condition).`),
    },
  ],

  // PHẦN II – Đúng/Sai (2 câu lớn, mỗi câu 4 ý; câu 1 thông hiểu, câu 2 vận dụng)
  trueFalse: [
    {
      id: 'tf-1', lv: 'th' as Lv,
      stem: T(r`Xét tính đúng sai của các khẳng định sau ($x, y > 0$, $0 < a \ne 1$):`, r`Decide whether each statement is true or false ($x, y > 0$, $0 < a \ne 1$):`),
      statements: [
        {
          text: T(r`$(x^{\alpha})^{\beta} = x^{\alpha\beta}$.`, r`$(x^{\alpha})^{\beta} = x^{\alpha\beta}$.`), isTrue: true,
          explanation: T(r`Luỹ thừa của một luỹ thừa: nhân hai số mũ.`, r`A power of a power: multiply the exponents.`),
        },
        {
          text: T(r`$\log_a (xy) = \log_a x \cdot \log_a y$.`, r`$\log_a (xy) = \log_a x \cdot \log_a y$.`), isTrue: false,
          explanation: T(r`Đúng phải là $\log_a (xy) = \log_a x + \log_a y$ (lôgarit của tích bằng TỔNG các lôgarit).`, r`The correct rule is $\log_a (xy) = \log_a x + \log_a y$ (the logarithm of a product is the SUM of the logarithms).`),
        },
        {
          text: T(r`Hàm số $y = \log_{0{,}5} x$ đồng biến trên $(0; +\infty)$.`, r`The function $y = \log_{0.5} x$ is increasing on $(0; +\infty)$.`), isTrue: false,
          explanation: T(r`Cơ số $0{,}5 \in (0; 1)$ nên hàm số nghịch biến trên $(0; +\infty)$.`, r`The base $0.5 \in (0; 1)$ so the function is decreasing on $(0; +\infty)$.`),
        },
        {
          text: T(r`Tập giá trị của hàm số $y = 2^x$ là $(0; +\infty)$.`, r`The range of the function $y = 2^x$ is $(0; +\infty)$.`), isTrue: true,
          explanation: T(r`$2^x > 0$ với mọi $x$ và nhận mọi giá trị dương.`, r`$2^x > 0$ for every $x$ and takes every positive value.`),
        },
      ],
    },
    {
      id: 'tf-2', lv: 'vd' as Lv,
      stem: T(
        r`Với lạm phát $5\%$ một năm, sức mua của $P = 100$ triệu đồng sau $n$ năm là $A = 100 \cdot (0{,}95)^n$ (triệu đồng). Xét tính đúng sai của các khẳng định sau:`,
        r`With $5\%$ inflation per year, the purchasing power of $P = 100$ million dong after $n$ years is $A = 100 \cdot (0.95)^n$ (million dong). Decide whether each statement is true or false:`
      ),
      statements: [
        {
          text: T(r`Sau $1$ năm sức mua còn $95$ triệu đồng.`, r`After $1$ year the purchasing power is $95$ million dong.`), isTrue: true,
          explanation: T(r`$A = 100 \cdot 0{,}95 = 95$.`, r`$A = 100 \cdot 0.95 = 95$.`),
        },
        {
          text: T(r`Sau $2$ năm sức mua còn đúng $90$ triệu đồng.`, r`After $2$ years the purchasing power is exactly $90$ million dong.`), isTrue: false,
          explanation: T(r`$A = 100 \cdot 0{,}95^2 = 90{,}25$ (triệu đồng), vì mỗi năm giảm $5\%$ của số tiền còn lại chứ không phải của số tiền ban đầu.`, r`$A = 100 \cdot 0.95^2 = 90.25$ (million dong), because each year it loses $5\%$ of the remaining amount, not of the initial amount.`),
        },
        {
          text: T(r`Sức mua giảm còn một nửa sau khoảng $13{,}5$ năm.`, r`The purchasing power falls to half after about $13.5$ years.`), isTrue: true,
          explanation: T(r`$0{,}95^n = 0{,}5 \iff n = \dfrac{\ln 0{,}5}{\ln 0{,}95} \approx 13{,}51$.`, r`$0.95^n = 0.5 \iff n = \dfrac{\ln 0.5}{\ln 0.95} \approx 13.51$.`),
        },
        {
          text: T(r`Sau $10$ năm sức mua còn trên $60$ triệu đồng.`, r`After $10$ years the purchasing power is above $60$ million dong.`), isTrue: false,
          explanation: T(r`$A = 100 \cdot 0{,}95^{10} \approx 59{,}87 < 60$ (triệu đồng).`, r`$A = 100 \cdot 0.95^{10} \approx 59.87 < 60$ (million dong).`),
        },
      ],
    },
  ],

  // PHẦN III – Trả lời ngắn (4 câu: 2 thông hiểu + 2 vận dụng)
  shortAnswer: [
    {
      id: 'sa-1', lv: 'th' as Lv,
      question: T(r`Tính giá trị của $\log_4 8 \cdot \log_8 16$.`, r`Compute $\log_4 8 \cdot \log_8 16$.`),
      answer: '2', acceptedAnswers: ['2'],
      explanation: T(r`$\log_4 8 \cdot \log_8 16 = \log_4 8 \cdot \dfrac{\log_4 16}{\log_4 8} = \log_4 16 = 2$.`, r`$\log_4 8 \cdot \log_8 16 = \log_4 8 \cdot \dfrac{\log_4 16}{\log_4 8} = \log_4 16 = 2$.`),
    },
    {
      id: 'sa-2', lv: 'th' as Lv,
      question: T(r`Giải phương trình $\log_3 (x + 2) = 2$. (Nhập giá trị của $x$.)`, r`Solve the equation $\log_3 (x + 2) = 2$. (Type the value of $x$.)`),
      answer: '7', acceptedAnswers: ['7'],
      explanation: T(r`Điều kiện $x > -2$. $x + 2 = 3^2 = 9 \iff x = 7$.`, r`Condition $x > -2$. $x + 2 = 3^2 = 9 \iff x = 7$.`),
    },
    {
      id: 'sa-3', lv: 'vd' as Lv,
      question: T(
        r`Với lạm phát $5\%$ một năm, sức mua của $100$ triệu đồng sau $3$ năm là bao nhiêu triệu đồng? (Làm tròn đến hai chữ số thập phân, nhập số.)`,
        r`With $5\%$ inflation per year, what is the purchasing power of $100$ million dong after $3$ years, in million dong? (Round to two decimal places, type the number.)`
      ),
      answer: '85.74', acceptedAnswers: ['85.74', '85,74'],
      explanation: T(r`$A = 100 \cdot 0{,}95^3 = 100 \cdot 0{,}857375 = 85{,}7375 \approx 85{,}74$ (triệu đồng).`, r`$A = 100 \cdot 0.95^3 = 100 \cdot 0.857375 = 85.7375 \approx 85.74$ (million dong).`),
    },
    {
      id: 'sa-4', lv: 'vd' as Lv,
      question: T(
        r`Theo công thức Benford $P = \log \dfrac{d + 1}{d}$, xác suất để chữ số đầu tiên là $2$ bằng bao nhiêu phần trăm? (Làm tròn đến hàng phần mười, nhập số, không cần dấu %.)`,
        r`By Benford's formula $P = \log \dfrac{d + 1}{d}$, what is the probability, in percent, that the first digit is $2$? (Round to one decimal place, type the number without the % sign.)`
      ),
      answer: '17.6', acceptedAnswers: ['17.6', '17,6'],
      explanation: T(r`$P = \log \dfrac{3}{2} \approx 0{,}1761$, tức khoảng $17{,}6\%$.`, r`$P = \log \dfrac{3}{2} \approx 0.1761$, i.e. about $17.6\%$.`),
    },
  ],
};

// ---------------------------------------------------------------------
// 7. NGỮ CẢNH CHO GIA SƯ AI (Tab 5)
// ---------------------------------------------------------------------
export const TUTOR_CONTEXT = {
  scope: T(
    'Toán 11 (tập hai) – Kết nối tri thức với cuộc sống – Bài tập cuối chương VI (tr.25–26): ôn tập luỹ thừa với số mũ thực và căn, lôgarit và đổi cơ số, hàm số mũ và hàm số lôgarit (tập xác định, tập giá trị, tính đơn điệu, so sánh cơ số từ đồ thị), phương trình và bất phương trình mũ và lôgarit, các bài toán thực tế (lạm phát, tăng trưởng vi khuẩn, công thức Benford).',
    'Grade 11 Mathematics (Volume 2) – Knowledge Connects with Life – End-of-chapter exercises for Chapter VI (pp.25–26): review of powers with real exponents and roots, logarithms and change of base, exponential and logarithmic functions (domain, range, monotonicity, comparing bases from graphs), exponential and logarithmic equations and inequalities, real-life problems (inflation, bacterial growth, Benford\'s formula).'
  ),
  outOfScopeNote: T(
    'Nếu câu hỏi dùng phương pháp ngoài chương trình (đặt ẩn phụ phức tạp, hệ phương trình mũ – lôgarit, đạo hàm...), hãy nói rõ đó là kiến thức mở rộng.',
    'If a question needs methods beyond the syllabus (complicated substitutions, systems of exponential and logarithmic equations, derivatives...), say clearly that it is extension knowledge.'
  ),
};
