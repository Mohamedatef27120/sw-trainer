"""General aptitude (IQ & problem-solving) practice: 40 MCQs. Data only; seed_v5.py builds the questions.

ITI lists an "IQ & English" exam as the first admission stage but does not publish its format,
length or timing. These items are general practice written for SW Trainer, not ITI questions.
Every answer is re-computed here in code (the `answer` value) and seed_v5.py stops the build if
the marked option disagrees.

Item: A(id, topic, difficulty, prompt EN, prompt AR, options, position, why EN, why AR, answer).
position works as in the CTFL modules: "B" moves options[0] to B; "=C" keeps the order.
"""
import datetime
from itertools import product
from math import hypot


def A(id, topic, difficulty, en, ar, options, pos, why_en, why_ar, answer):
    return dict(id=id, topic=topic, difficulty=difficulty, en=en, ar=ar, options=options, pos=pos,
                why_en=why_en, why_ar=why_ar, answer=str(answer))


# ---------------------------------------------------------------- helpers that compute the answers
def fib_next(seq):
    assert all(seq[i] == seq[i - 1] + seq[i - 2] for i in range(2, len(seq)))
    return seq[-1] + seq[-2]


def is_prime(n):
    return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))


def letter(n):
    return "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[n - 1]


def pos(c):
    return ord(c) - 64


def shift(word, k):
    return "".join(letter((pos(c) - 1 + k) % 26 + 1) for c in word)


def must_follow(premises, conclusion, size=3):
    """True if the conclusion holds in every small model (universe of 1..size elements) where the premises hold.
    Each element is a tuple of booleans (in A, in B, in C)."""
    for n in range(1, size + 1):
        for model in product(product([False, True], repeat=3), repeat=n):
            if all(p(model) for p in premises) and not conclusion(model):
                return False
    return True


def all_(i, j):
    return lambda m: all(e[j] for e in m if e[i])


def some(i, j):
    return lambda m: any(e[i] and e[j] for e in m)


def no(i, j):
    return lambda m: not any(e[i] and e[j] for e in m)


def some_not(i, j):
    return lambda m: any(e[i] and not e[j] for e in m)


# Syllogism 1: All A are B; all B are C.  (A=0, B=1, C=2)
S1 = [all_(0, 1), all_(1, 2)]
S1_OPTIONS = {"All A are C": all_(0, 2), "All C are A": all_(2, 0), "Some C are not B": some_not(2, 1), "No A is C": no(0, 2)}
S1_ANSWER = [k for k, c in S1_OPTIONS.items() if must_follow(S1, c)]
assert S1_ANSWER == ["All A are C"], S1_ANSWER
# Syllogism 2: Some testers (0) are writers (1); all writers are readers (2).
S2 = [some(0, 1), all_(1, 2)]
S2_OPTIONS = {"Some testers are readers": some(0, 2), "All testers are readers": all_(0, 2),
              "All readers are testers": all_(2, 0), "Some readers are not writers": some_not(2, 1)}
S2_ANSWER = [k for k, c in S2_OPTIONS.items() if must_follow(S2, c)]
assert S2_ANSWER == ["Some testers are readers"], S2_ANSWER

HEIGHT = {"Ali": 4, "Omar": 3, "Sara": 2, "Mona": 1}       # from: Ali > Omar > Sara > Mona
assert HEIGHT["Ali"] > HEIGHT["Omar"] > HEIGHT["Sara"] > HEIGHT["Mona"]
MARCH_YEAR = next(y for y in range(2025, 2100) if datetime.date(y, 3, 1).weekday() == 0)


def clock_angle(h, m):
    a = abs((30 * h + 0.5 * m) - 6 * m) % 360
    return min(a, 360 - a)


SRC = ("Authored for SW Trainer — general aptitude practice. ITI does not publish its IQ & English test; "
       "this is not an ITI question. Answer re-computed in tools/v5/aptitude.py.")

ITEMS = [
    # ------------------------------------------------------------ number series
    A("IQ-9701", "Number series", "Beginner",
      "What comes next? 3, 6, 12, 24, 48, ?", "إيه الرقم اللي بعد كده؟ 3، 6، 12، 24، 48، ؟",
      ["96", "72", "60", "84"], "B",
      "Each term is double the previous one: 48 × 2 = 96.", "كل رقم ضعف اللي قبله: 48 × 2 = 96.", 48 * 2),
    A("IQ-9702", "Number series", "Intermediate",
      "What comes next? 2, 5, 10, 17, 26, ?", "إيه الرقم اللي بعد كده؟ 2، 5، 10، 17، 26، ؟",
      ["37", "35", "36", "39"], "C",
      "The differences are 3, 5, 7, 9, so the next difference is 11: 26 + 11 = 37 (each term is n² + 1).",
      "الفروق 3، 5، 7، 9، فالفرق اللي بعده 11: 26 + 11 = 37 (كل رقم = n² + 1).", 6 ** 2 + 1),
    A("IQ-9703", "Number series", "Beginner",
      "What comes next? 1, 1, 2, 3, 5, 8, 13, ?", "إيه الرقم اللي بعد كده؟ 1، 1، 2، 3، 5، 8، 13، ؟",
      ["21", "18", "20", "26"], "A",
      "Each term is the sum of the two before it: 8 + 13 = 21.", "كل رقم = مجموع الرقمين اللي قبله: 8 + 13 = 21.", fib_next([1, 1, 2, 3, 5, 8, 13])),
    A("IQ-9704", "Number series", "Beginner",
      "What comes next? 81, 27, 9, 3, ?", "إيه الرقم اللي بعد كده؟ 81، 27، 9، 3، ؟",
      ["1", "0", "2", "1/3"], "D",
      "Each term is the previous one divided by 3: 3 ÷ 3 = 1.", "كل رقم = اللي قبله ÷ 3: 3 ÷ 3 = 1.", 3 // 3),
    A("IQ-9705", "Number series", "Intermediate",
      "What comes next? 4, 9, 19, 39, 79, ?", "إيه الرقم اللي بعد كده؟ 4، 9، 19، 39، 79، ؟",
      ["159", "158", "119", "160"], "A",
      "Each term is double the previous one plus 1: 79 × 2 + 1 = 159.", "كل رقم = ضعف اللي قبله + 1: 79 × 2 + 1 = 159.", 79 * 2 + 1),
    A("IQ-9706", "Number series", "Intermediate",
      "What comes next? 7, 10, 8, 11, 9, 12, ?", "إيه الرقم اللي بعد كده؟ 7، 10، 8، 11، 9، 12، ؟",
      ["10", "13", "15", "11"], "C",
      "The steps alternate: +3, −2, +3, −2, +3, so the next step is −2: 12 − 2 = 10.",
      "الخطوات بتتبادل: +3 ثم −2 ثم +3 ثم −2 ثم +3، فالخطوة الجاية −2: 12 − 2 = 10.", 12 - 2),
    A("IQ-9707", "Number series", "Intermediate",
      "What comes next? 2, 6, 12, 20, 30, ?", "إيه الرقم اللي بعد كده؟ 2، 6، 12، 20، 30، ؟",
      ["42", "40", "36", "44"], "B",
      "The terms are 1×2, 2×3, 3×4, 4×5, 5×6, so the next is 6×7 = 42 (differences 4, 6, 8, 10, 12).",
      "الأرقام هي 1×2، 2×3، 3×4، 4×5، 5×6، فاللي بعدها 6×7 = 42 (الفروق 4، 6، 8، 10، 12).", 6 * 7),
    A("IQ-9708", "Odd one out", "Beginner",
      "Which number does not belong? 2, 3, 5, 9, 11, 13", "أنهي رقم مش من نفس المجموعة؟ 2، 3، 5، 9، 11، 13",
      ["9", "2", "5", "13"], "D",
      "All the others are prime numbers; 9 = 3 × 3 is not prime.", "كل الأرقام التانية أولية (prime)، لكن 9 = 3 × 3 مش أولي.",
      [n for n in (2, 3, 5, 9, 11, 13) if not is_prime(n)][0]),

    # ------------------------------------------------------------ letters and codes
    A("IQ-9709", "Letter series", "Intermediate",
      "What comes next? A, C, F, J, O, ?", "إيه الحرف اللي بعد كده؟ A، C، F، J، O، ؟",
      ["U", "T", "V", "S"], "B",
      "The gaps grow by one each time: +2, +3, +4, +5, so the next gap is +6: O (15) + 6 = U (21).",
      "المسافة بين الحروف بتزيد واحد كل مرة: +2، +3، +4، +5، فالجاية +6: O (15) + 6 = U (21).", letter(pos("O") + 6)),
    A("IQ-9710", "Letter series", "Beginner",
      "What comes next? B, E, H, K, ?", "إيه الحرف اللي بعد كده؟ B، E، H، K، ؟",
      ["N", "M", "L", "O"], "A",
      "Each letter moves 3 places forward: K (11) + 3 = N (14).", "كل حرف بيتقدم 3 أماكن: K (11) + 3 = N (14).", letter(pos("K") + 3)),
    A("IQ-9711", "Coding-decoding", "Beginner",
      "If CAT is written as DBU, how is DOG written in the same code?", "لو CAT بتتكتب DBU، يبقى DOG بتتكتب إزاي بنفس الكود؟",
      ["EPH", "EOH", "CNF", "EPG"], "C",
      "Each letter is replaced by the next letter of the alphabet: D→E, O→P, G→H.", "كل حرف بيتبدل بالحرف اللي بعده في الأبجدية: D بقت E، وO بقت P، وG بقت H.", shift("DOG", 1)),
    A("IQ-9712", "Coding-decoding", "Beginner",
      "In a code, TEST is written as 20-5-19-20 (each letter's position in the alphabet). How is BUG written?",
      "في كود معين، TEST بتتكتب 20-5-19-20 (ترتيب كل حرف في الأبجدية). يبقى BUG بتتكتب إزاي؟",
      ["2-21-7", "2-20-7", "3-21-7", "2-21-6"], "D",
      "B is the 2nd letter, U the 21st and G the 7th: 2-21-7.", "B الحرف رقم 2، وU رقم 21، وG رقم 7: يعني 2-21-7.", "-".join(str(pos(c)) for c in "BUG")),
    A("IQ-9713", "Letter series", "Beginner",
      "What comes next? Z, X, V, T, ?", "إيه الحرف اللي بعد كده؟ Z، X، V، T، ؟",
      ["R", "S", "Q", "P"], "A",
      "Each letter moves 2 places back: T (20) − 2 = R (18).", "كل حرف بيرجع مكانين: T (20) − 2 = R (18).", letter(pos("T") - 2)),
    A("IQ-9714", "Coding-decoding", "Beginner",
      "If PEN is written as NEP, how is CODE written in the same code?", "لو PEN بتتكتب NEP، يبقى CODE بتتكتب إزاي بنفس الكود؟",
      ["EDOC", "DOCE", "ODEC", "EDCO"], "C",
      "The code writes the word backwards: CODE → EDOC.", "الكود بيكتب الكلمة بالمقلوب: CODE بتبقى EDOC.", "CODE"[::-1]),

    # ------------------------------------------------------------ percentages, ratios, averages
    A("IQ-9715", "Percentages", "Beginner",
      "A price of 400 EGP rises by 25%. What is the new price?", "سعر 400 جنيه زاد 25%. السعر الجديد كام؟",
      ["500 EGP", "425 EGP", "480 EGP", "525 EGP"], "B",
      "25% of 400 is 100, so the new price is 400 + 100 = 500 EGP.", "25% من 400 = 100، فالسعر الجديد 400 + 100 = 500 جنيه.", "%d EGP" % (400 * 125 // 100)),
    A("IQ-9716", "Percentages", "Intermediate",
      "After a 20% discount, a shirt costs 600 EGP. What was the original price?", "بعد خصم 20%، القميص بقى بـ600 جنيه. سعره الأصلي كان كام؟",
      ["750 EGP", "720 EGP", "620 EGP", "800 EGP"], "D",
      "600 EGP is 80% of the original price, so the original is 600 ÷ 0.8 = 750 EGP. Adding 20% of 600 (720) is a common mistake.",
      "الـ600 جنيه دول 80% من السعر الأصلي، فالأصلي = 600 ÷ 0.8 = 750 جنيه. إنك تزود 20% على 600 (يطلع 720) غلطة مشهورة.", "%d EGP" % (600 * 100 // 80)),
    A("IQ-9717", "Averages", "Beginner",
      "The average of five numbers is 18. Four of them are 10, 20, 15 and 25. What is the fifth number?",
      "متوسط 5 أرقام = 18. أربعة منهم 10 و20 و15 و25. الرقم الخامس كام؟",
      ["20", "18", "22", "15"], "A",
      "The five numbers add up to 5 × 18 = 90. The four known numbers add up to 70, so the fifth is 90 − 70 = 20.",
      "مجموع الخمس أرقام = 5 × 18 = 90. مجموع الأربعة المعروفين = 70، فالخامس = 90 − 70 = 20.", 5 * 18 - (10 + 20 + 15 + 25)),
    A("IQ-9718", "Ratios", "Beginner",
      "In a team of 28 people, the ratio of testers to developers is 2 : 5. How many testers are there?",
      "في فريق فيه 28 شخص، نسبة الـtesters للمطورين 2 : 5. عدد الـtesters كام؟",
      ["8", "10", "14", "20"], "C",
      "The ratio has 2 + 5 = 7 parts, so one part is 28 ÷ 7 = 4 people; testers are 2 × 4 = 8.",
      "النسبة فيها 2 + 5 = 7 أجزاء، الجزء الواحد = 28 ÷ 7 = 4 أشخاص، فالـtesters = 2 × 4 = 8.", 28 * 2 // 7),
    A("IQ-9719", "Percentages", "Intermediate",
      "A value goes up by 10% and then down by 10%. What is the overall change?", "قيمة زادت 10% وبعدين قلت 10%. التغيير الكلي قد إيه؟",
      ["a 1% decrease", "no change", "a 1% increase", "a 2% decrease"], "B",
      "100 × 1.10 = 110, and 110 × 0.90 = 99, so the value ends 1% lower than it started.",
      "100 × 1.10 = 110، و110 × 0.90 = 99، يعني القيمة خلصت أقل 1% من الأول.",
      "a %d%% decrease" % round(100 - 100 * 1.1 * 0.9)),
    A("IQ-9720", "Percentages", "Beginner",
      "What is 30% of 250?", "30% من 250 كام؟",
      ["75", "70", "80", "65"], "D",
      "30% of 250 = 0.3 × 250 = 75.", "30% من 250 = 0.3 × 250 = 75.", 250 * 30 // 100),
    A("IQ-9721", "Percentages", "Beginner",
      "A student scored 42 out of 60. What percentage is that?", "طالب جاب 42 من 60. ده كام في المية؟",
      ["70%", "72%", "65%", "60%"], "A",
      "42 ÷ 60 = 0.7, which is 70%.", "42 ÷ 60 = 0.7، يعني 70%.", "%d%%" % (42 * 100 // 60)),
    A("IQ-9722", "Averages", "Intermediate",
      "Four test runs took 12 minutes on average. A fifth run takes 17 minutes. What is the new average?",
      "متوسط 4 مرات تشغيل للاختبارات كان 12 دقيقة. المرة الخامسة خدت 17 دقيقة. المتوسط الجديد كام؟",
      ["13 minutes", "14.5 minutes", "12.5 minutes", "15 minutes"], "C",
      "The four runs took 4 × 12 = 48 minutes; with the fifth the total is 65 minutes, and 65 ÷ 5 = 13 minutes.",
      "الأربع مرات خدوا 4 × 12 = 48 دقيقة، ومع الخامسة المجموع 65 دقيقة، و65 ÷ 5 = 13 دقيقة.", "%d minutes" % ((4 * 12 + 17) // 5)),

    # ------------------------------------------------------------ speed, distance, work
    A("IQ-9723", "Speed and distance", "Beginner",
      "A car travels 180 km in 2.5 hours. What is its average speed?", "عربية قطعت 180 كم في ساعتين ونص. متوسط سرعتها كام؟",
      ["72 km/h", "70 km/h", "75 km/h", "90 km/h"], "B",
      "Speed = distance ÷ time = 180 ÷ 2.5 = 72 km/h.", "السرعة = المسافة ÷ الزمن = 180 ÷ 2.5 = 72 كم/ساعة.", "%d km/h" % (180 / 2.5)),
    A("IQ-9724", "Work and time", "Intermediate",
      "Hana can finish a task alone in 6 hours; Karim can finish it alone in 3 hours. How long do they take working together?",
      "هنا تقدر تخلص مهمة لوحدها في 6 ساعات، وكريم يخلصها لوحده في 3 ساعات. لو اشتغلوا مع بعض ياخدوا قد إيه؟",
      ["2 hours", "4.5 hours", "3 hours", "1.5 hours"], "D",
      "Hana does 1/6 of the task per hour and Karim 1/3; together 1/6 + 1/3 = 1/2 per hour, so 2 hours.",
      "هنا بتعمل 1/6 من المهمة في الساعة، وكريم 1/3؛ مع بعض 1/6 + 1/3 = 1/2 في الساعة، يعني ساعتين.", "%d hours" % round(1 / (1 / 6 + 1 / 3))),
    A("IQ-9725", "Work and time", "Intermediate",
      "5 machines make 5 parts in 5 minutes. How long do 100 machines take to make 100 parts?",
      "5 ماكينات بيعملوا 5 قطع في 5 دقايق. 100 ماكينة ياخدوا قد إيه عشان يعملوا 100 قطعة؟",
      ["5 minutes", "100 minutes", "20 minutes", "1 minute"], "A",
      "Each machine makes one part in 5 minutes. 100 machines working at the same time make 100 parts in the same 5 minutes.",
      "كل ماكينة بتعمل قطعة واحدة في 5 دقايق. 100 ماكينة شغالين في نفس الوقت يعملوا 100 قطعة في نفس الـ5 دقايق.", "%d minutes" % 5),
    A("IQ-9726", "Speed and distance", "Intermediate",
      "A train 200 m long passes a pole in 10 seconds. What is its speed in km/h?", "قطر طوله 200 متر عدّى عمود في 10 ثواني. سرعته كام كم/ساعة؟",
      ["72 km/h", "20 km/h", "36 km/h", "60 km/h"], "C",
      "To pass the pole the train covers its own length: 200 m in 10 s = 20 m/s. 20 m/s × 3.6 = 72 km/h.",
      "عشان يعدّي العمود القطر بيقطع طوله: 200 متر في 10 ثواني = 20 م/ث. و20 م/ث × 3.6 = 72 كم/ساعة.", "%d km/h" % (200 / 10 * 3.6)),
    A("IQ-9727", "Work and time", "Beginner",
      "A tester runs 12 test cases per hour. How many hours do 90 test cases take?", "Tester بينفذ 12 test case في الساعة. الـ90 test case ياخدوا كام ساعة؟",
      ["7.5 hours", "8 hours", "7 hours", "9 hours"], "B",
      "90 ÷ 12 = 7.5 hours.", "90 ÷ 12 = 7.5 ساعة.", "%s hours" % (90 / 12)),
    A("IQ-9728", "Work and time", "Intermediate",
      "4 workers build a wall in 12 days. At the same rate, how many days would 6 workers take?",
      "4 عمال بيبنوا سور في 12 يوم. بنفس المعدل، 6 عمال ياخدوا كام يوم؟",
      ["8 days", "18 days", "10 days", "6 days"], "D",
      "The job takes 4 × 12 = 48 worker-days; 48 ÷ 6 = 8 days. More workers means fewer days, so 18 is the wrong direction.",
      "الشغل محتاج 4 × 12 = 48 يوم-عامل؛ و48 ÷ 6 = 8 أيام. عمال أكتر يعني أيام أقل، فالـ18 اتجاه غلط.", "%d days" % (4 * 12 // 6)),

    # ------------------------------------------------------------ logical reasoning
    A("IQ-9729", "Syllogisms", "Intermediate",
      "All A are B. All B are C. Which statement must be true?", "كل A هي B. وكل B هي C. أنهي جملة لازم تكون صح؟",
      ["All A are C", "All C are A", "Some C are not B", "No A is C"], "A",
      "Everything in A is in B, and everything in B is in C, so everything in A is in C. The other statements are possible in some cases but not certain (or false).",
      "كل حاجة في A موجودة في B، وكل حاجة في B موجودة في C، فكل حاجة في A موجودة في C. باقي الجمل ممكن تحصل أحيانًا بس مش أكيدة (أو غلط).", S1_ANSWER[0]),
    A("IQ-9730", "Syllogisms", "Intermediate",
      "Some testers are writers. All writers are readers. Which statement must be true?", "بعض الـtesters كتّاب. وكل الكتّاب قرّاء. أنهي جملة لازم تكون صح؟",
      ["Some testers are readers", "All testers are readers", "All readers are testers", "Some readers are not writers"], "C",
      "The testers who are writers are also readers, so at least some testers are readers. Nothing says anything about the other testers or the other readers.",
      "الـtesters اللي هم كتّاب هيبقوا قرّاء كمان، فأكيد فيه testers قرّاء. لكن مفيش معلومة عن باقي الـtesters أو باقي القرّاء.", S2_ANSWER[0]),
    A("IQ-9731", "Ordering", "Beginner",
      "Ali is taller than Omar. Omar is taller than Sara. Mona is shorter than Sara. Who is the shortest?",
      "علي أطول من عمر. عمر أطول من سارة. منى أقصر من سارة. مين الأقصر؟",
      ["Mona", "Sara", "Omar", "Ali"], "B",
      "The order from tallest is Ali, Omar, Sara, Mona, so Mona is the shortest.", "الترتيب من الأطول: علي، عمر، سارة، منى، فمنى هي الأقصر.", min(HEIGHT, key=HEIGHT.get)),
    A("IQ-9732", "Directions", "Beginner",
      "You walk 3 km north and then 4 km east. How far are you from the start in a straight line?",
      "مشيت 3 كم ناحية الشمال وبعدين 4 كم ناحية الشرق. إنت بعيد عن نقطة البداية قد إيه في خط مستقيم؟",
      ["5 km", "7 km", "1 km", "6 km"], "D",
      "The two walks form a right angle, so the distance is √(3² + 4²) = √25 = 5 km.", "المشوارين بيعملوا زاوية قائمة، فالمسافة = √(3² + 4²) = √25 = 5 كم.", "%d km" % hypot(3, 4)),
    A("IQ-9733", "Family relations", "Beginner",
      "Karim has two children, Hassan and Mai. Youssef is Hassan's son. How is Mai related to Youssef?",
      "كريم عنده ولدين: حسن ومي. يوسف ابن حسن. مي تبقى إيه بالنسبة ليوسف؟",
      ["His aunt", "His mother", "His sister", "His grandmother"], "A",
      "Mai is the sister of Youssef's father, Hassan, so she is Youssef's aunt.", "مي أخت حسن أبو يوسف، يعني هي عمّته.", "His aunt"),
    A("IQ-9734", "Calendars", "Intermediate",
      "1 March is a Monday. What day of the week is 31 March of the same year?", "يوم 1 مارس كان يوم اتنين. يوم 31 مارس من نفس السنة يبقى يوم إيه؟",
      ["Wednesday", "Tuesday", "Monday", "Thursday"], "C",
      "31 March is 30 days after 1 March; 30 = 4 weeks + 2 days, so it is two days after Monday: Wednesday.",
      "يوم 31 مارس بعد 1 مارس بـ30 يوم؛ و30 = 4 أسابيع + يومين، يعني بعد الاتنين بيومين: الأربع.", datetime.date(MARCH_YEAR, 3, 31).strftime("%A")),
    A("IQ-9735", "Odd one out", "Beginner",
      "Which word does not belong? apple, banana, carrot, mango", "أنهي كلمة مش من المجموعة؟ apple، banana، carrot، mango",
      ["carrot", "banana", "mango", "apple"], "B",
      "Apple, banana and mango are fruits; a carrot is a vegetable.", "الـapple والـbanana والـmango فواكه، أما الـcarrot (جزر) فخضار.", "carrot"),
    A("IQ-9736", "Analogies", "Intermediate",
      "3 is to 27 as 4 is to ?", "3 بالنسبة لـ27 زي 4 بالنسبة لـ؟",
      ["64", "16", "36", "81"], "D",
      "27 = 3³, so the matching number is 4³ = 64.", "27 = 3³، فالرقم المقابل 4³ = 64.", 4 ** 3),
    A("IQ-9737", "Logic puzzles", "Intermediate",
      "A bag holds many red and many blue balls. Without looking, what is the smallest number of balls you must take to be sure of having two of the same colour?",
      "شنطة فيها كور حمرا وزرقا كتير. من غير ما تبص، أقل عدد كور لازم تسحبه عشان تضمن إن معاك كورتين بنفس اللون كام؟",
      ["3", "2", "4", "5"], "A",
      "With two balls you might get one of each colour. A third ball must match one of them, because there are only two colours.",
      "لو سحبت كورتين ممكن يطلعوا لون من كل نوع. الكورة التالتة لازم تطابق واحدة منهم، لأن فيه لونين بس.", 2 + 1),
    A("IQ-9738", "Ordering", "Intermediate",
      "In a queue, Nour is 7th from the front and 12th from the back. How many people are in the queue?",
      "في طابور، نور رقم 7 من الأول ورقم 12 من الآخر. عدد الناس في الطابور كام؟",
      ["18", "19", "17", "20"], "C",
      "6 people stand in front of Nour and 11 behind her: 6 + 1 + 11 = 18 (that is 7 + 12 − 1).",
      "قدام نور 6 أشخاص ووراها 11: يعني 6 + 1 + 11 = 18 (أو 7 + 12 − 1).", 7 + 12 - 1),
    A("IQ-9739", "Probability", "Beginner",
      "A fair six-sided die is rolled once. What is the probability of an even number?", "زهرة نرد عادلة (6 أوجه) اترمت مرة واحدة. احتمال يطلع رقم زوجي قد إيه؟",
      ["1/2", "1/3", "2/3", "1/6"], "B",
      "Three of the six faces are even (2, 4, 6), so the probability is 3/6 = 1/2.", "3 من الـ6 أوجه زوجي (2، 4، 6)، فالاحتمال = 3/6 = 1/2.",
      "1/%d" % (6 // len([f for f in range(1, 7) if f % 2 == 0]))),
    A("IQ-9740", "Clocks", "Advanced",
      "What is the smaller angle between the hour hand and the minute hand of a clock at 3:30?", "الزاوية الأصغر بين عقرب الساعات وعقرب الدقايق الساعة 3:30 قد إيه؟",
      ["75°", "90°", "60°", "105°"], "A",
      "At 3:30 the minute hand is at 180°. The hour hand has moved halfway from 3 to 4: 90° + 15° = 105°. The angle is 180° − 105° = 75°.",
      "الساعة 3:30 عقرب الدقايق عند 180°. وعقرب الساعات اتحرك نص المسافة من 3 لـ4: يعني 90° + 15° = 105°. الزاوية = 180° − 105° = 75°.", "%d°" % clock_angle(3, 30)),
]
