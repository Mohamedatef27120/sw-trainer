"""Problem solving on paper for the ITI admission exam and interview (SW Trainer content v8).

The ITI posts the learner shared on 2026-12-18 say the interview hands you a simple problem on paper, to solve in any
language, and name: Even or Odd, Third Digit From Number, Elapsed Year, Palindrome, Reverse String. The exact ITI
wording is not known, so each item states its own input and output. "Elapsed Year" is read here as the common
"elapsed time" exercise (days → years, weeks, days); that reading is an assumption.

Every model answer is a full C program and a full Java program. tests/test_ps_answers.py compiles both and runs them
on every test case below, so the outputs are real. Ids encode the content day (PS-3801 = day 38).
"""

ITEMS = [
    {"id": "PS-3601", "topic": "Even or odd", "difficulty": "Beginner",
     "en": "Read one whole number and print Even if it is even, or Odd if it is odd. Negative numbers must work too (-3 is Odd).",
     "ar": "اقرا رقم صحيح واحد، واطبع Even لو زوجي أو Odd لو فردي. والأرقام السالبة لازم تشتغل كمان (‎-3 فردي).",
     "c": """#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    if (n % 2 == 0)
        printf("Even\\n");
    else
        printf("Odd\\n");
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        System.out.println(n % 2 == 0 ? "Even" : "Odd");
    }
}
""",
     "tests": [("4", "Even"), ("7", "Odd"), ("0", "Even"), ("-3", "Odd"), ("-8", "Even")],
     "why_en": "n % 2 is the remainder after dividing by 2: 0 means even. Test n % 2 == 0, not n % 2 == 1: in C and Java -3 % 2 is -1, so the second test would call -3 even.",
     "why_ar": "الـn % 2 هو باقي القسمة على 2: لو 0 يبقى زوجي. اختبر n % 2 == 0 مش n % 2 == 1، لأن في C وJava ‎-3 % 2 بتطلع ‎-1، فالشرط التاني هيقول إن ‎-3 زوجي.",
     "key": [("n % 2 == 0 means even", "n % 2 == 0 يبقى زوجي", "% 2", "%2"), ("Compare with 0, not 1 (negatives)", "قارن بـ0 مش 1 عشان السالب", "== 0", "!= 0"),
             ("Reads the input and prints one word", "بيقرا الـinput ويطبع كلمة", "scanf", "Scanner", "Even", "Odd")],
     "hint": "إيه باقي قسمة 7 على 2؟ وإيه باقي قسمة ‎-3 على 2 في C؟"},
    {"id": "PS-3602", "topic": "The third digit from the right", "difficulty": "Beginner",
     "en": "Read a whole number and print its third digit from the right (the hundreds digit). If the number has fewer than three digits, print No third digit. Treat a negative number like its absolute value. Examples: 45873 → 8, 507 → 5, 99 → No third digit.",
     "ar": "اقرا رقم صحيح، واطبع تالت رقم من اليمين (خانة المئات). لو الرقم أقل من 3 خانات، اطبع No third digit. والرقم السالب اتعامل معاه زي الموجب. أمثلة: 45873 ← 8، و507 ← 5، و99 ← No third digit.",
     "c": """#include <stdio.h>

int main(void) {
    long n;
    scanf("%ld", &n);
    if (n < 0) n = -n;
    if (n < 100)
        printf("No third digit\\n");
    else
        printf("%ld\\n", (n / 100) % 10);
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        long n = Math.abs(in.nextLong());
        if (n < 100)
            System.out.println("No third digit");
        else
            System.out.println((n / 100) % 10);
    }
}
""",
     "tests": [("45873", "8"), ("507", "5"), ("99", "No third digit"), ("-1234", "2"), ("100", "1"), ("0", "No third digit")],
     "why_en": "Dividing by 100 drops the last two digits (45873 / 100 = 458), and % 10 keeps the last digit of what is left (8). Numbers below 100 have no hundreds digit.",
     "why_ar": "القسمة على 100 بتشيل آخر رقمين (45873 / 100 = 458)، والـ% 10 بتاخد آخر رقم من الباقي (8). والأرقام اللي أقل من 100 ملهاش خانة مئات.",
     "key": [("n / 100 drops two digits", "n / 100 بتشيل رقمين", "/ 100", "/100"), ("% 10 takes the last digit", "% 10 بتاخد آخر رقم", "% 10", "%10"),
             ("Fewer than three digits handled", "أقل من 3 خانات", "< 100", "No third digit"), ("Negative numbers made positive", "السالب يبقى موجب", "abs", "-n", "< 0")],
     "hint": "إيه اللي بيحصل لـ45873 لو قسمته على 100 في int؟"},
    {"id": "PS-3701", "topic": "Elapsed time: days to years, weeks and days", "difficulty": "Beginner",
     "en": "Read a number of days (0 or more) and print it as years, weeks and days, taking a year as 365 days. Output format: Years: 2, Weeks: 38, Days: 4 (for 1000).",
     "ar": "اقرا عدد أيام (0 أو أكتر)، واطبعه سنين وأسابيع وأيام، على اعتبار إن السنة 365 يوم. شكل الطباعة: Years: 2, Weeks: 38, Days: 4 (لـ1000 يوم).",
     "c": """#include <stdio.h>

int main(void) {
    int days;
    scanf("%d", &days);
    int years = days / 365;
    int rest = days % 365;
    int weeks = rest / 7;
    int left = rest % 7;
    printf("Years: %d, Weeks: %d, Days: %d\\n", years, weeks, left);
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int days = in.nextInt();
        int years = days / 365;
        int rest = days % 365;
        System.out.println("Years: " + years + ", Weeks: " + rest / 7 + ", Days: " + rest % 7);
    }
}
""",
     "tests": [("1000", "Years: 2, Weeks: 38, Days: 4"), ("365", "Years: 1, Weeks: 0, Days: 0"), ("0", "Years: 0, Weeks: 0, Days: 0"),
               ("800", "Years: 2, Weeks: 10, Days: 0"), ("13", "Years: 0, Weeks: 1, Days: 6")],
     "why_en": "Integer division gives the whole years (1000 / 365 = 2) and % gives what is left (1000 % 365 = 270); the same two steps with 7 turn 270 days into 38 weeks and 4 days.",
     "why_ar": "القسمة الصحيحة بتدي السنين الكاملة (1000 / 365 = 2)، والـ% بتدي الباقي (1000 % 365 = 270)، ونفس الخطوتين مع 7 بيحوّلوا الـ270 يوم لـ38 أسبوع و4 أيام.",
     "key": [("days / 365 gives years", "القسمة على 365 بتدي السنين", "/ 365", "/365"), ("% keeps the remainder", "% بتاخد الباقي", "% 365", "%365"),
             ("Remainder / 7 and % 7 for weeks and days", "الباقي على 7", "/ 7", "% 7", "/7", "%7"), ("Prints the three values", "بيطبع التلاتة", "Years", "Weeks", "Days")],
     "hint": "ابدأ بالسنين: 1000 فيها كام 365؟ والباقي كام؟"},
    {"id": "PS-3702", "topic": "Reverse a number and check a palindrome number", "difficulty": "Beginner",
     "en": "Read a whole number (0 or more). Print it reversed on one line, then print Palindrome if it reads the same both ways, or Not palindrome. Examples: 12321 → 12321 then Palindrome; 1230 → 321 then Not palindrome.",
     "ar": "اقرا رقم صحيح (0 أو أكتر). اطبعه معكوس في سطر، وبعدين اطبع Palindrome لو بيتقري زي ما هو من الناحيتين، أو Not palindrome. أمثلة: 12321 ← 12321 وبعدين Palindrome، و1230 ← 321 وبعدين Not palindrome.",
     "c": """#include <stdio.h>

int main(void) {
    long n, reversed = 0;
    scanf("%ld", &n);
    long original = n;
    while (n > 0) {
        reversed = reversed * 10 + n % 10;
        n /= 10;
    }
    printf("%ld\\n", reversed);
    printf(reversed == original ? "Palindrome\\n" : "Not palindrome\\n");
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        long n = in.nextLong(), original = n, reversed = 0;
        while (n > 0) {
            reversed = reversed * 10 + n % 10;
            n /= 10;
        }
        System.out.println(reversed);
        System.out.println(reversed == original ? "Palindrome" : "Not palindrome");
    }
}
""",
     "tests": [("12321", "12321\nPalindrome"), ("1230", "321\nNot palindrome"), ("7", "7\nPalindrome"), ("0", "0\nPalindrome"), ("1221", "1221\nPalindrome")],
     "why_en": "Each step moves the last digit of n (n % 10) onto the end of reversed (reversed * 10 + digit) and drops it from n (n /= 10). Keep a copy of the original to compare at the end; a trailing zero disappears (1230 → 321).",
     "why_ar": "كل خطوة بتاخد آخر رقم من n (n % 10) وتحطه في آخر reversed (reversed * 10 + الرقم)، وبتشيله من n (n /= 10). خلّي نسخة من الرقم الأصلي عشان تقارن في الآخر، والصفر اللي في الآخر بيختفي (1230 ← 321).",
     "key": [("reversed = reversed * 10 + n % 10", "reversed * 10 + n % 10", "* 10", "*10"), ("n /= 10 drops the last digit", "n /= 10 بتشيل آخر رقم", "/= 10", "/ 10"),
             ("Keep the original to compare", "نسخة من الأصل للمقارنة", "original", "copy", "نسخة"), ("Prints the verdict", "بيطبع النتيجة", "Palindrome")],
     "hint": "جرّب بإيدك على 123: أول خطوة reversed = 3 وn = 12. كمّل."},
    {"id": "PS-3801", "topic": "Palindrome word", "difficulty": "Beginner",
     "en": "Read one word (no spaces, at most 100 characters) and print Palindrome if it reads the same forwards and backwards, or Not palindrome. Compare characters exactly, so Level is Not palindrome.",
     "ar": "اقرا كلمة واحدة (من غير مسافات، و100 حرف بالكتير)، واطبع Palindrome لو بتتقري زي ما هي من الأول ومن الآخر، أو Not palindrome. قارن الحروف بالظبط، فكلمة Level تبقى Not palindrome.",
     "c": """#include <stdio.h>
#include <string.h>

int main(void) {
    char s[101];
    scanf("%100s", s);
    int i = 0, j = (int)strlen(s) - 1, ok = 1;
    while (i < j) {
        if (s[i] != s[j]) {
            ok = 0;
            break;
        }
        i++;
        j--;
    }
    printf(ok ? "Palindrome\\n" : "Not palindrome\\n");
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String s = in.next();
        int i = 0, j = s.length() - 1;
        boolean ok = true;
        while (i < j) {
            if (s.charAt(i) != s.charAt(j)) {
                ok = false;
                break;
            }
            i++;
            j--;
        }
        System.out.println(ok ? "Palindrome" : "Not palindrome");
    }
}
""",
     "tests": [("level", "Palindrome"), ("Level", "Not palindrome"), ("abba", "Palindrome"), ("abc", "Not palindrome"), ("a", "Palindrome")],
     "why_en": "Two indexes walk inwards from both ends; the first mismatch proves it is not a palindrome. Stopping when i meets j handles odd and even lengths, and a one-letter word is a palindrome.",
     "why_ar": "مؤشرين بيمشوا لجوه من الطرفين، وأول اختلاف بيثبت إنها مش palindrome. والوقوف لما i يقابل j بيمشي مع الطول الفردي والزوجي، والكلمة اللي حرف واحد palindrome.",
     "key": [("Two indexes from both ends", "مؤشرين من الطرفين", "i", "j", "length", "strlen"), ("Stop at the first mismatch", "يقف عند أول اختلاف", "!=", "break"),
             ("Loop while i < j", "يلف طول ما i < j", "i < j"), ("Prints the verdict", "بيطبع النتيجة", "Palindrome")],
     "hint": "قارن أول حرف بآخر حرف، وبعدين التاني باللي قبل الآخر… لحد إمتى؟"},
    {"id": "PS-3802", "topic": "Reverse a string in place", "difficulty": "Beginner",
     "en": "Read one word (no spaces, at most 100 characters) and print it reversed. Reverse it yourself by swapping characters from both ends; do not call a ready-made reverse function.",
     "ar": "اقرا كلمة واحدة (من غير مسافات، و100 حرف بالكتير)، واطبعها معكوسة. اعكسها بنفسك بتبديل الحروف من الطرفين، ومتستخدمش function جاهزة بتعكس.",
     "c": """#include <stdio.h>
#include <string.h>

int main(void) {
    char s[101];
    scanf("%100s", s);
    int i = 0, j = (int)strlen(s) - 1;
    while (i < j) {
        char t = s[i];
        s[i] = s[j];
        s[j] = t;
        i++;
        j--;
    }
    printf("%s\\n", s);
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        char[] c = in.next().toCharArray();
        int i = 0, j = c.length - 1;
        while (i < j) {
            char t = c[i];
            c[i] = c[j];
            c[j] = t;
            i++;
            j--;
        }
        System.out.println(new String(c));
    }
}
""",
     "tests": [("testing", "gnitset"), ("ITI", "ITI"), ("ab", "ba"), ("x", "x")],
     "why_en": "Swap the first and last characters, then move both indexes inwards until they meet: n / 2 swaps, O(n) time, no extra array. In Java a String cannot change, so work on a char array (or use StringBuilder.reverse() when the interviewer allows it).",
     "why_ar": "بدّل أول حرف بآخر حرف، وبعدين قرّب المؤشرين لجوه لحد ما يتقابلوا: n / 2 تبديل، ووقت O(n)، ومن غير array زيادة. وفي Java الـString مبيتغيرش، فاشتغل على char array (أو StringBuilder.reverse() لو الإنترفيور سمح).",
     "key": [("Swap from both ends", "تبديل من الطرفين", "swap", "temp", "t ="), ("Indexes move inwards until they meet", "المؤشرين يتقابلوا", "i < j", "i++", "j--"),
             ("No ready-made reverse", "من غير function جاهزة", "char", "toCharArray"), ("O(n)", "O(n)", "O(n)", "n / 2")],
     "hint": "محتاج متغير مؤقت (temp) عشان تبدّل حرفين."},
    {"id": "PS-3901", "topic": "Sum of digits", "difficulty": "Beginner",
     "en": "Read a whole number (0 or more) and print the sum of its digits. Example: 4096 → 19.",
     "ar": "اقرا رقم صحيح (0 أو أكتر)، واطبع مجموع أرقامه. مثال: 4096 ← 19.",
     "c": """#include <stdio.h>

int main(void) {
    long n;
    int sum = 0;
    scanf("%ld", &n);
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    printf("%d\\n", sum);
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        long n = in.nextLong();
        int sum = 0;
        while (n > 0) {
            sum += n % 10;
            n /= 10;
        }
        System.out.println(sum);
    }
}
""",
     "tests": [("4096", "19"), ("0", "0"), ("99999", "45"), ("1001", "2")],
     "why_en": "n % 10 is the last digit; add it, then n /= 10 removes it; stop at 0. The loop runs once per digit: O(number of digits).",
     "why_ar": "الـn % 10 هو آخر رقم: اجمعه، وبعدين n /= 10 بتشيله، واقف لما n تبقى 0. الـloop بتلف مرة لكل رقم.",
     "key": [("n % 10 is the last digit", "n % 10 آخر رقم", "% 10", "%10"), ("n /= 10 removes it", "n /= 10 بتشيله", "/= 10", "/ 10"),
             ("Loop until n is 0", "يلف لحد ما n = 0", "while", "> 0"), ("Sum starts at 0", "المجموع يبدأ بـ0", "sum = 0", "sum")],
     "hint": "نفس فكرة عكس الرقم، بس بدل ما تبني رقم جديد بتجمع."},
    {"id": "PS-3902", "topic": "Largest element and its position", "difficulty": "Beginner",
     "en": "Read n (1 to 100), then n whole numbers. Print the largest number and the position (counting from 1) where it first appears. Example: 5 then 4 9 2 9 1 → 9 2.",
     "ar": "اقرا n (من 1 لـ100)، وبعدين n رقم صحيح. اطبع أكبر رقم، والمكان (بالعدّ من 1) اللي ظهر فيه أول مرة. مثال: 5 وبعدين 4 9 2 9 1 ← 9 2.",
     "c": """#include <stdio.h>

int main(void) {
    int n, x, max, pos = 1;
    scanf("%d", &n);
    scanf("%d", &max);
    for (int i = 2; i <= n; i++) {
        scanf("%d", &x);
        if (x > max) {
            max = x;
            pos = i;
        }
    }
    printf("%d %d\\n", max, pos);
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int max = in.nextInt(), pos = 1;
        for (int i = 2; i <= n; i++) {
            int x = in.nextInt();
            if (x > max) {
                max = x;
                pos = i;
            }
        }
        System.out.println(max + " " + pos);
    }
}
""",
     "tests": [("5\n4 9 2 9 1", "9 2"), ("3\n-5 -2 -9", "-2 2"), ("1\n7", "7 1"), ("4\n1 2 3 4", "4 4")],
     "why_en": "Start max at the first value, not at 0, or an all-negative input gives 0. Using > (not >=) keeps the first position when the largest value repeats.",
     "why_ar": "ابدأ الـmax بأول قيمة مش بـ0، وإلا لو كل الأرقام سالبة هيطلع 0. واستخدام > (مش >=) بيحافظ على أول مكان لو أكبر رقم اتكرر.",
     "key": [("max starts at the first element", "الـmax يبدأ بأول عنصر", "first", "max ="), ("Compare with >, keep the first position", "مقارنة بـ> وأول مكان", ">", "pos"),
             ("Position counted from 1", "المكان من 1", "pos = 1", "i = 2", "+ 1"), ("Negative numbers work", "الأرقام السالبة", "negative", "سالب", "-")],
     "hint": "لو كل الأرقام سالبة، الـmax لو بدأ بـ0 هيبقى غلط ليه؟"},
    {"id": "PS-4001", "topic": "Count the vowels", "difficulty": "Beginner",
     "en": "Read one word (letters only, at most 100) and print how many vowels it has: a, e, i, o or u, upper or lower case. Example: Education → 5.",
     "ar": "اقرا كلمة واحدة (حروف بس، و100 بالكتير)، واطبع فيها كام حرف متحرك: a أو e أو i أو o أو u، كابيتال أو سمول. مثال: Education ← 5.",
     "c": """#include <stdio.h>
#include <ctype.h>

int main(void) {
    char s[101];
    int count = 0;
    scanf("%100s", s);
    for (int i = 0; s[i] != '\\0'; i++) {
        char c = (char)tolower((unsigned char)s[i]);
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u')
            count++;
    }
    printf("%d\\n", count);
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String s = in.next().toLowerCase();
        int count = 0;
        for (int i = 0; i < s.length(); i++) {
            if ("aeiou".indexOf(s.charAt(i)) >= 0)
                count++;
        }
        System.out.println(count);
    }
}
""",
     "tests": [("Education", "5"), ("rhythm", "0"), ("AEIOU", "5"), ("Testing", "2")],
     "why_en": "Lower-case each letter first so 'E' and 'e' count the same, then compare with the five vowels. In C the loop stops at the '\\0' that ends the string.",
     "why_ar": "حوّل كل حرف لسمول الأول عشان E وe يتحسبوا زي بعض، وبعدين قارنه بالخمس حروف. وفي C الـloop بتقف عند الـ'\\0' اللي في آخر الـstring.",
     "key": [("Lower-case first", "تحويل لسمول", "tolower", "toLowerCase"), ("Compare with a, e, i, o, u", "مقارنة بالخمس حروف", "aeiou", "'a'"),
             ("Loop over every character", "لفة على كل حرف", "for", "length", "\\0"), ("Counter starts at 0", "العدّاد يبدأ بـ0", "count = 0", "count++")],
     "hint": "إزاي تخلّي A وa يتحسبوا مرة واحدة من غير ما تكتب 10 شروط؟"},
    {"id": "PS-4002", "topic": "Prime check", "difficulty": "Intermediate",
     "en": "Read a whole number n and print Prime or Not prime. Numbers below 2 are not prime. Try divisors only up to the square root of n.",
     "ar": "اقرا رقم صحيح n، واطبع Prime أو Not prime. الأرقام اللي أقل من 2 مش prime. جرّب القواسم لحد الجذر التربيعي لـn بس.",
     "c": """#include <stdio.h>

int main(void) {
    int n, prime = 1;
    scanf("%d", &n);
    if (n < 2)
        prime = 0;
    for (int d = 2; prime && (long)d * d <= n; d++) {
        if (n % d == 0)
            prime = 0;
    }
    printf(prime ? "Prime\\n" : "Not prime\\n");
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        boolean prime = n >= 2;
        for (int d = 2; prime && (long) d * d <= n; d++) {
            if (n % d == 0)
                prime = false;
        }
        System.out.println(prime ? "Prime" : "Not prime");
    }
}
""",
     "tests": [("2", "Prime"), ("1", "Not prime"), ("0", "Not prime"), ("17", "Prime"), ("21", "Not prime"), ("97", "Prime"), ("-7", "Not prime"), ("49", "Not prime")],
     "why_en": "If n has a divisor bigger than √n, it also has one smaller than √n, so checking d * d <= n is enough: O(√n). Writing d * d <= n avoids a square root, and the long cast avoids overflow near the int limit.",
     "why_ar": "لو n ليها قاسم أكبر من الجذر، يبقى ليها قاسم أصغر منه كمان، فكفاية تجرّب لحد d * d <= n: يعني O(√n). وكتابة d * d <= n بتغنيك عن حساب الجذر، والـlong بيمنع الـoverflow عند أرقام كبيرة.",
     "key": [("Below 2 is not prime", "أقل من 2 مش prime", "< 2", ">= 2"), ("Try divisors from 2", "يجرّب من 2", "d = 2", "% d"),
             ("Only up to √n (d * d <= n)", "لحد الجذر بس", "d * d", "sqrt", "√"), ("Stop at the first divisor", "يقف عند أول قاسم", "break", "prime = 0", "false")],
     "hint": "لو 49 ليها قاسم، لازم تجرّب لحد كام عشان تلاقيه؟"},
    {"id": "PS-4003", "topic": "Leap year", "difficulty": "Beginner",
     "en": "Read a year and print Leap or Not leap. A year is a leap year when it is divisible by 4 but not by 100, or when it is divisible by 400. Examples: 2024 → Leap, 1900 → Not leap, 2000 → Leap.",
     "ar": "اقرا سنة واطبع Leap أو Not leap. السنة تبقى كبيسة لو بتقبل القسمة على 4 ومش بتقبل القسمة على 100، أو لو بتقبل القسمة على 400. أمثلة: 2024 ← Leap، و1900 ← Not leap، و2000 ← Leap.",
     "c": """#include <stdio.h>

int main(void) {
    int y;
    scanf("%d", &y);
    if ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0)
        printf("Leap\\n");
    else
        printf("Not leap\\n");
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int y = in.nextInt();
        boolean leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
        System.out.println(leap ? "Leap" : "Not leap");
    }
}
""",
     "tests": [("2024", "Leap"), ("1900", "Not leap"), ("2000", "Leap"), ("2027", "Not leap")],
     "why_en": "Divisible by 4 is not enough: century years (1900) are not leap unless divisible by 400 (2000). The brackets around the && part make the rule read exactly like the sentence.",
     "why_ar": "القسمة على 4 لوحدها مش كفاية: سنين القرون (زي 1900) مش كبيسة غير لو بتقبل القسمة على 400 (زي 2000). والأقواس حوالين جزء الـ&& بتخلي الشرط زي الجملة بالظبط.",
     "key": [("Divisible by 4", "القسمة على 4", "% 4"), ("Not by 100", "مش على 100", "% 100", "!= 0"), ("Or by 400", "أو على 400", "% 400", "||"),
             ("Tested with 1900 and 2000", "جرّب 1900 و2000", "1900", "2000")],
     "hint": "1900 بتقبل القسمة على 4. هي كبيسة؟"},
    {"id": "PS-4004", "topic": "Swap two numbers without a third variable", "difficulty": "Beginner",
     "en": "Read two whole numbers a and b, swap them without using a third variable, and print a = …, b = …. Example: 3 8 → a = 8, b = 3.",
     "ar": "اقرا رقمين صحاح a وb، وبدّلهم من غير ما تستخدم متغير تالت، واطبع a = …, b = …. مثال: 3 8 ← a = 8, b = 3.",
     "c": """#include <stdio.h>

int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    a = a + b;
    b = a - b;
    a = a - b;
    printf("a = %d, b = %d\\n", a, b);
    return 0;
}
""",
     "java": """import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt(), b = in.nextInt();
        a = a + b;
        b = a - b;
        a = a - b;
        System.out.println("a = " + a + ", b = " + b);
    }
}
""",
     "tests": [("3 8", "a = 8, b = 3"), ("-4 10", "a = 10, b = -4"), ("5 5", "a = 5, b = 5")],
     "why_en": "After a = a + b, the sum holds both values: b = sum − old b gives old a, then a = sum − new b gives old b. Mention the limit: a + b can overflow for very large ints (XOR swapping avoids that), and in real code a temp variable is clearer.",
     "why_ar": "بعد a = a + b، المجموع شايل القيمتين: b = المجموع − b القديم بيدي a القديم، وبعدين a = المجموع − b الجديد بيدي b القديم. واذكر العيب: a + b ممكن يعمل overflow لو الأرقام كبيرة جدًا (والـXOR بيتجنب ده)، وفي الكود الحقيقي المتغير المؤقت أوضح.",
     "key": [("a = a + b", "a = a + b", "a + b"), ("b = a - b", "b = a - b", "a - b"), ("a = a - b", "a = a - b", "a - b"),
             ("Mentions overflow or XOR", "يذكر الـoverflow أو XOR", "overflow", "XOR", "^")],
     "hint": "لو عرفت المجموع وعرفت رقم واحد، تعرف التاني إزاي؟"},
]
