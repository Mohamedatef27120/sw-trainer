"""C and C++ snippets for the C/C++ question set (tools/v7/cpp.py).

CODE[question id] = (language, code, expected)
- language is "c" (built with gcc -std=c11) or "cpp" (g++ -std=c++17).
- code is exactly what the question shows. The test adds only the standard headers in front of it:
  C:   #include <stdio.h>, <string.h>, <stdlib.h>
  C++: #include <iostream>, <string>, <cstring>, and `using namespace std;`
- expected is the printed output (trailing spaces trimmed) or "Compilation error: <hint>", where <hint> must
  appear in g++/gcc's error message. tests/test_cpp_answers.py compiles and runs every snippet with
  -fsanitize=undefined,address, so no snippet relies on undefined behaviour.
- Nothing here depends on the size of int, on struct padding or on byte order: those are implementation-defined.
"""

CODE = {
    # ------------------------------------------------------------------ C: getting started, types and modifiers (day 36)
    "CP-3601": ("c", 'int main(void) {\n    int a = 10;\n    float f = 2.5f;\n    printf("%d %.1f %c", a, f, \'A\' + 2);\n}', "10 2.5 C"),
    "CP-3602": ("c", 'int main(void) {\n    float f = 7.9f;\n    int i = (int)f;\n    int j = (int)-7.9f;\n    printf("%d %d", i, j);\n}', "7 -7"),
    "CP-3603": ("c", 'int main(void) {\n    int x = 5 / 2 * 2.0;\n    double y = 5 / 2.0 * 2;\n    printf("%d %.1f", x, y);\n}', "4 5.0"),
    "CP-3604": ("c", 'int main(void) {\n    const int max = 3;\n    max = 4;\n    printf("%d", max);\n}', "Compilation error: read-only"),

    # ------------------------------------------------------------------ C: operators (day 37)
    "CP-3701": ("c", 'int main(void) {\n    int a = -7, b = 2;\n    printf("%d %d", a / b, a % b);\n}', "-3 -1"),
    "CP-3702": ("c", 'int main(void) {\n    int i = 5;\n    int a = i++;\n    int b = ++i;\n    printf("%d %d %d", a, b, i);\n}', "5 7 7"),
    "CP-3703": ("c", 'int main(void) {\n    int a = 0, b = 0;\n    if (++a || b++)\n        printf("yes ");\n    printf("%d %d", a, b);\n}', "yes 1 0"),
    "CP-3704": ("c", 'int main(void) {\n    printf("%d %d %d %d", 6 & 3, 6 | 3, 6 ^ 3, 1 << 3);\n}', "2 7 5 8"),
    "CP-3705": ("c", 'int main(void) {\n    int x = 2 + 3 * 4 % 5;\n    int y = x > 3 ? x * 2 : x / 2;\n    printf("%d %d", x, y);\n}', "4 8"),
    "CP-3706": ("c", 'int main(void) {\n    int x = 3;\n    if (x = 0)\n        printf("zero");\n    else\n        printf("not zero");\n    printf(" %d", x);\n}', "not zero 0"),
    "CP-3707": ("c", 'int main(void) {\n    int x = (1, 2, 3);\n    int y = (x++, x * 10);\n    printf("%d %d", x, y);\n}', "4 40"),

    # ------------------------------------------------------------------ C: decision making (day 38)
    "CP-3801": ("c", 'int main(void) {\n    int n = 2;\n    switch (n) {\n        case 1: printf("one ");\n        case 2: printf("two ");\n        case 3: printf("three ");\n                break;\n        default: printf("other");\n    }\n}', "two three"),
    "CP-3802": ("c", 'int main(void) {\n    int a = 5, b = 10;\n    if (a > 7)\n        if (b > 7)\n            printf("X");\n    else\n        printf("Y");\n    printf("Z");\n}', "Z"),
    "CP-3803": ("c", 'int main(void) {\n    char g = \'B\';\n    switch (g) {\n        default:  printf("?");\n        case \'A\': printf("A");\n        case \'B\': printf("B");\n    }\n}', "B"),
    "CP-3804": ("c", 'int main(void) {\n    int m = 85;\n    if (m >= 50)\n        printf("pass ");\n    if (m >= 80)\n        printf("good ");\n    else if (m >= 90)\n        printf("excellent ");\n    else\n        printf("try again");\n}', "pass good"),

    # ------------------------------------------------------------------ C: loops (day 39)
    "CP-3901": ("c", 'int main(void) {\n    int c = 0;\n    for (int i = 0; i < 10; i += 3)\n        c++;\n    printf("%d", c);\n}', "4"),
    "CP-3902": ("c", 'int main(void) {\n    int i;\n    for (i = 0; i < 3; i++);\n    printf("%d", i);\n}', "3"),
    "CP-3903": ("c", 'int main(void) {\n    int n = 10;\n    do {\n        printf("%d ", n);\n        n++;\n    } while (n < 5);\n    printf("| %d", n);\n}', "10 | 11"),
    "CP-3904": ("c", 'int main(void) {\n    for (int i = 1; i <= 6; i++) {\n        if (i % 2 == 0) continue;\n        if (i == 5) break;\n        printf("%d", i);\n    }\n}', "13"),
    "CP-3905": ("c", 'int main(void) {\n    int c = 0;\n    for (int i = 0; i < 3; i++)\n        for (int j = i; j < 3; j++)\n            c++;\n    printf("%d", c);\n}', "6"),
    "CP-3906": ("c", 'int main(void) {\n    int n = 3;\n    while (n--)\n        printf("%d", n);\n    printf(" %d", n);\n}', "210 -1"),

    # ------------------------------------------------------------------ C: functions and storage classes (day 40)
    "CP-4001": ("c", 'void twice(int x) {\n    x = x * 2;\n}\n\nint main(void) {\n    int a = 5;\n    twice(a);\n    printf("%d", a);\n}', "5"),
    "CP-4002": ("c", 'int counter(void) {\n    static int c = 0;\n    c++;\n    return c;\n}\n\nint main(void) {\n    counter();\n    counter();\n    printf("%d", counter());\n}', "3"),
    "CP-4003": ("c", 'int digits(int n) {\n    return n == 0 ? 0 : n % 10 + digits(n / 10);\n}\n\nint main(void) {\n    printf("%d", digits(1234));\n}', "10"),
    "CP-4004": ("c", 'void show(int n) {\n    if (n == 0) return;\n    show(n - 1);\n    printf("%d", n);\n}\n\nint main(void) {\n    show(3);\n}', "123"),
    "CP-4005": ("c", 'int x = 10;\n\nvoid show(void) {\n    printf("%d ", x);\n}\n\nint main(void) {\n    int x = 20;\n    show();\n    printf("%d", x);\n}', "10 20"),

    # ------------------------------------------------------------------ C: arrays and strings (day 41)
    "CP-4101": ("c", 'int main(void) {\n    int a[5] = {1, 2};\n    printf("%d %d", a[1], a[4]);\n}', "2 0"),
    "CP-4102": ("c", 'int main(void) {\n    char s[] = "ITI";\n    printf("%zu %zu", sizeof(s), strlen(s));\n}', "4 3"),
    "CP-4103": ("c", 'int main(void) {\n    int a[] = {4, 8, 15, 16, 23, 42};\n    printf("%zu", sizeof(a) / sizeof(a[0]));\n}', "6"),
    "CP-4104": ("c", 'int main(void) {\n    int m[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    printf("%d %d", m[1][0], m[0][2]);\n}', "4 3"),
    "CP-4105": ("c", 'int main(void) {\n    char s[10] = "hello";\n    s[2] = \'\\0\';\n    printf("%s %zu", s, strlen(s));\n}', "he 2"),
    "CP-4106": ("c", 'int main(void) {\n    printf("%d %d", strcmp("apple", "banana") < 0, strcmp("ITI", "ITI"));\n}', "1 0"),
    "CP-4107": ("c", 'void reset(int arr[]) {\n    arr[0] = 99;\n}\n\nint main(void) {\n    int a[3] = {1, 2, 3};\n    reset(a);\n    printf("%d", a[0]);\n}', "99"),

    # ------------------------------------------------------------------ C: pointers (days 42-43)
    "CP-4201": ("c", 'int main(void) {\n    int x = 10;\n    int *p = &x;\n    *p = 20;\n    printf("%d", x);\n}', "20"),
    "CP-4202": ("c", 'int main(void) {\n    int a[] = {10, 20, 30, 40};\n    int *p = a;\n    p += 2;\n    printf("%d %d", *p, *(p - 1));\n}', "30 20"),
    "CP-4203": ("c", 'void swap(int *a, int *b) {\n    int t = *a;\n    *a = *b;\n    *b = t;\n}\n\nint main(void) {\n    int x = 1, y = 2;\n    swap(&x, &y);\n    printf("%d %d", x, y);\n}', "2 1"),
    "CP-4204": ("c", 'int main(void) {\n    int a[] = {5, 10};\n    int *p = a;\n    int v = *p++;\n    printf("%d %d", v, *p);\n}', "5 10"),
    "CP-4205": ("c", 'int main(void) {\n    int x = 7;\n    int *p = &x;\n    int **pp = &p;\n    **pp = 9;\n    printf("%d", x);\n}', "9"),
    "CP-4301": ("c", 'int main(void) {\n    int a[] = {5, 10};\n    int *p = a;\n    (*p)++;\n    printf("%d %d", a[0], *p);\n}', "6 6"),
    "CP-4302": ("c", 'int main(void) {\n    int a[3] = {1, 2, 3};\n    printf("%d", *(a + 1) + a[2]);\n}', "5"),
    "CP-4303": ("c", 'int main(void) {\n    const char *s = "Hello";\n    printf("%c %s", *(s + 1), s + 3);\n}', "e lo"),

    # ------------------------------------------------------------------ C: user-defined types (day 44)
    "CP-4401": ("c", 'struct Point {\n    int x, y;\n};\n\nint main(void) {\n    struct Point p = {3, 4};\n    struct Point *q = &p;\n    q->x = 10;\n    printf("%d %d", p.x, (*q).y);\n}', "10 4"),
    "CP-4402": ("c", 'typedef struct {\n    int score;\n} Student;\n\nvoid bump(Student s) {\n    s.score += 10;\n}\n\nint main(void) {\n    Student a = {50};\n    Student b = a;\n    b.score = 70;\n    bump(a);\n    printf("%d %d", a.score, b.score);\n}', "50 70"),
    "CP-4403": ("c", 'enum Color { RED, GREEN = 5, BLUE };\n\nint main(void) {\n    printf("%d %d %d", RED, GREEN, BLUE);\n}', "0 5 6"),
    "CP-4404": ("c", 'union U {\n    char a[10];\n    char b[4];\n};\n\nint main(void) {\n    printf("%zu", sizeof(union U));\n}', "10"),
    "CP-4405": ("c", 'union V {\n    int a;\n    int b;\n};\n\nint main(void) {\n    union V v;\n    v.a = 5;\n    v.b = 9;\n    printf("%d", v.a);\n}', "9"),

    # ------------------------------------------------------------------ C: preprocessor (day 45)
    "CP-4501": ("c", '#define SQ(x) x * x\n\nint main(void) {\n    printf("%d", SQ(2 + 3));\n}', "11"),
    "CP-4502": ("c", '#define MAX(a, b) ((a) > (b) ? (a) : (b))\n\nint main(void) {\n    int i = 5;\n    int m = MAX(i++, 3);\n    printf("%d %d", m, i);\n}', "6 7"),
    "CP-4503": ("c", '#define DEBUG 0\n\nint main(void) {\n#if DEBUG\n    printf("debug ");\n#endif\n    printf("run");\n}', "run"),
    "CP-4504": ("c", '#define STR(x) #x\n#define TRACK "Testing"\n\nint main(void) {\n    printf("%s - %s", STR(ITI 2026), TRACK);\n}', "ITI 2026 - Testing"),

    # ------------------------------------------------------------------ C: dynamic memory (day 46)
    "CP-4601": ("c", 'int main(void) {\n    int *p = malloc(3 * sizeof(int));\n    if (p == NULL) return 1;\n    for (int i = 0; i < 3; i++)\n        p[i] = i * i;\n    printf("%d", p[0] + p[1] + p[2]);\n    free(p);\n}', "5"),
    "CP-4602": ("c", 'int main(void) {\n    int *p = calloc(4, sizeof(int));\n    if (p == NULL) return 1;\n    p[1] = 7;\n    printf("%d %d", p[1], p[0] + p[3]);\n    free(p);\n}', "7 0"),

    # ------------------------------------------------------------------ C++: from C to C++ (day 47)
    "CP-4701": ("cpp", 'int main() {\n    int a = 5;\n    int &r = a;\n    r = 10;\n    cout << a;\n}', "10"),
    "CP-4702": ("cpp", 'void show(int)    { cout << "int "; }\nvoid show(double) { cout << "double "; }\nvoid show(char)   { cout << "char "; }\n\nint main() {\n    show(5);\n    show(5.0);\n    show(\'5\');\n}', "int double char"),
    "CP-4703": ("cpp", 'int add(int a, int b = 10, int c = 100) {\n    return a + b + c;\n}\n\nint main() {\n    cout << add(1) << " " << add(1, 2);\n}', "111 103"),
    "CP-4704": ("cpp", 'void inc(int &x)    { x++; }\nvoid incCopy(int x) { x++; }\n\nint main() {\n    int n = 1;\n    inc(n);\n    incCopy(n);\n    cout << n;\n}', "2"),
    "CP-4705": ("cpp", 'int main() {\n    int *p = new int(7);\n    int *arr = new int[3]{1, 2, 3};\n    cout << *p * 2 << " " << arr[2];\n    delete p;\n    delete[] arr;\n}', "14 3"),
    "CP-4706": ("cpp", 'namespace A { int v = 1; }\nnamespace B { int v = 2; }\n\nint main() {\n    int v = 10;\n    cout << A::v + B::v + v;\n}', "13"),
    "CP-4707": ("cpp", 'int main() {\n    bool b = 5;\n    cout << b << " " << boolalpha << b;\n}', "1 true"),

    # ------------------------------------------------------------------ C++: classes and objects (days 48-49)
    "CP-4801": ("cpp", 'class T {\n    int id;\npublic:\n    T(int i) : id(i) { cout << "C" << id << " "; }\n    ~T() { cout << "D" << id << " "; }\n};\n\nint main() {\n    T a(1);\n    T b(2);\n}', "C1 C2 D2 D1"),
    "CP-4802": ("cpp", 'class Box {\n    int w = 3;\n};\n\nint main() {\n    Box b;\n    cout << b.w;\n}', "Compilation error: private"),
    "CP-4803": ("cpp", 'struct Box {\n    int w = 3;\n};\n\nint main() {\n    Box b;\n    cout << b.w;\n}', "3"),
    "CP-4804": ("cpp", 'class Counter {\npublic:\n    static int count;\n    Counter() { count++; }\n};\nint Counter::count = 0;\n\nint main() {\n    Counter a, b;\n    {\n        Counter c;\n    }\n    cout << Counter::count;\n}', "3"),
    "CP-4805": ("cpp", 'class S {\npublic:\n    S() {}\n    S(const S &) { cout << "copy "; }\n};\n\nvoid byValue(S) {}\nvoid byRef(const S &) {}\n\nint main() {\n    S a;\n    byValue(a);\n    byRef(a);\n    S b = a;\n}', "copy copy"),
    "CP-4806": ("cpp", 'class Total {\n    int v = 0;\npublic:\n    Total &add(int x) { v += x; return *this; }\n    int get() const { return v; }\n};\n\nint main() {\n    Total t;\n    cout << t.add(2).add(3).get();\n}', "5"),
    "CP-4901": ("cpp", 'class A {\n    int v = 1;\npublic:\n    void set() const { v = 2; }\n};\n\nint main() {\n    A a;\n    a.set();\n}', "Compilation error: read-only"),
    "CP-4902": ("cpp", 'class M {\npublic:\n    M(const char *n) { cout << n; }\n};\n\nclass W {\n    M x;\n    M y;\npublic:\n    W() : y("Y"), x("X") {}\n};\n\nint main() {\n    W w;\n}', "XY"),
    "CP-4903": ("cpp", 'class R {\npublic:\n    ~R() { cout << "bye "; }\n};\n\nint main() {\n    R *p = new R();\n    R q;\n    delete p;\n    cout << "end ";\n}', "bye end bye"),
    "CP-4904": ("cpp", 'class A {\npublic:\n    A(int) {}\n};\n\nint main() {\n    A a;\n}', "Compilation error: no matching function"),

    # ------------------------------------------------------------------ C++: operator overloading and relations (days 50-51)
    "CP-5001": ("cpp", 'class V {\npublic:\n    int x, y;\n    V(int a, int b) : x(a), y(b) {}\n    V operator+(const V &o) const { return V(x + o.x, y + o.y); }\n};\n\nint main() {\n    V a(1, 2), b(3, 4);\n    V c = a + b;\n    cout << c.x << "," << c.y;\n}', "4,6"),
    "CP-5002": ("cpp", 'class C {\npublic:\n    int v = 0;\n    C &operator++() { v += 1; return *this; }\n    C operator++(int) { C old = *this; v += 10; return old; }\n};\n\nint main() {\n    C c;\n    ++c;\n    c++;\n    cout << c.v;\n}', "11"),
    "CP-5003": ("cpp", 'class Money {\n    int pounds;\npublic:\n    Money(int p) : pounds(p) {}\n    friend ostream &operator<<(ostream &out, const Money &m) {\n        return out << m.pounds << " EGP";\n    }\n};\n\nint main() {\n    cout << Money(250);\n}', "250 EGP"),
    "CP-5004": ("cpp", 'class Point {\npublic:\n    int x, y;\n    bool operator==(const Point &o) const { return x == o.x && y == o.y; }\n};\n\nint main() {\n    Point a{1, 2}, b{1, 2}, c{2, 1};\n    cout << (a == b) << (a == c);\n}', "10"),
    "CP-5101": ("cpp", 'class Engine {\npublic:\n    Engine()  { cout << "E "; }\n    ~Engine() { cout << "~E "; }\n};\n\nclass Car {\n    Engine e;\npublic:\n    Car()  { cout << "C "; }\n    ~Car() { cout << "~C "; }\n};\n\nint main() {\n    Car c;\n}', "E C ~C ~E"),
    "CP-5102": ("cpp", 'class Teacher {\npublic:\n    ~Teacher() { cout << "~T "; }\n};\n\nclass Dept {\n    Teacher *head;\npublic:\n    Dept(Teacher *t) : head(t) {}\n    ~Dept() { cout << "~D "; }\n};\n\nint main() {\n    Teacher t;\n    {\n        Dept d(&t);\n    }\n    cout << "| ";\n}', "~D | ~T"),

    # ------------------------------------------------------------------ C++: inheritance and polymorphism (days 52-55)
    "CP-5201": ("cpp", 'class Base {\npublic:\n    Base()  { cout << "B "; }\n    ~Base() { cout << "~B "; }\n};\n\nclass Derived : public Base {\npublic:\n    Derived()  { cout << "D "; }\n    ~Derived() { cout << "~D "; }\n};\n\nint main() {\n    Derived d;\n}', "B D ~D ~B"),
    "CP-5202": ("cpp", 'class Person {\npublic:\n    Person(const string &n) { cout << "P:" << n << " "; }\n};\n\nclass Student : public Person {\npublic:\n    Student(const string &n) : Person(n) { cout << "S:" << n; }\n};\n\nint main() {\n    Student s("Ali");\n}', "P:Ali S:Ali"),
    "CP-5203": ("cpp", 'class A {\nprotected:\n    int x = 1;\n};\n\nclass B : public A {\npublic:\n    int get() { return x; }\n};\n\nint main() {\n    B b;\n    cout << b.get() << b.x;\n}', "Compilation error: protected"),
    "CP-5204": ("cpp", 'class A {\npublic:\n    void hi() { cout << "hi"; }\n};\n\nclass B : private A {};\n\nint main() {\n    B b;\n    b.hi();\n}', "Compilation error: inaccessible"),
    "CP-5301": ("cpp", 'class Animal {\npublic:\n    void speak() { cout << "..."; }\n};\n\nclass Dog : public Animal {\npublic:\n    void speak() { cout << "Woof"; }\n};\n\nint main() {\n    Dog d;\n    Animal *p = &d;\n    p->speak();\n    cout << " ";\n    d.speak();\n}', "... Woof"),
    "CP-5302": ("cpp", 'class Shape {\npublic:\n    virtual string name() { return "shape"; }\n    virtual ~Shape() {}\n};\n\nclass Circle : public Shape {\npublic:\n    string name() override { return "circle"; }\n};\n\nint main() {\n    Circle c;\n    Shape &ref = c;\n    Shape copy = c;\n    cout << ref.name() << " " << copy.name();\n}', "circle shape"),
    "CP-5303": ("cpp", 'class Shape {\npublic:\n    virtual double area() = 0;\n};\n\nint main() {\n    Shape s;\n}', "Compilation error: abstract"),
    "CP-5304": ("cpp", 'class Base {\npublic:\n    virtual ~Base() { cout << "~Base "; }\n};\n\nclass Derived : public Base {\npublic:\n    ~Derived() { cout << "~Derived "; }\n};\n\nint main() {\n    Base *p = new Derived();\n    delete p;\n}', "~Derived ~Base"),
    "CP-5401": ("cpp", 'class Base {\npublic:\n    Base() { hello(); }\n    virtual void hello() { cout << "Base "; }\n    virtual ~Base() {}\n};\n\nclass Derived : public Base {\npublic:\n    void hello() override { cout << "Derived "; }\n};\n\nint main() {\n    Derived d;\n    d.hello();\n}', "Base Derived"),
    "CP-5402": ("cpp", 'class A {\npublic:\n    void f(int) { cout << "A::f(int)"; }\n};\n\nclass B : public A {\npublic:\n    void f(double) { cout << "B::f(double)"; }\n};\n\nint main() {\n    B b;\n    b.f(1);\n}', "B::f(double)"),
    "CP-5403": ("cpp", 'class A {\npublic:\n    int v = 1;\n};\nclass B : public A {};\nclass C : public A {};\nclass D : public B, public C {};\n\nint main() {\n    D d;\n    cout << d.v;\n}', "Compilation error: ambiguous"),
    "CP-5404": ("cpp", 'class A { public: A() { cout << "A"; } };\nclass B : virtual public A { public: B() { cout << "B"; } };\nclass C : virtual public A { public: C() { cout << "C"; } };\nclass D : public B, public C { public: D() { cout << "D"; } };\n\nint main() {\n    D d;\n}', "ABCD"),
    "CP-5501": ("cpp", 'class Emp {\npublic:\n    virtual int pay() const { return 100; }\n    virtual ~Emp() {}\n};\n\nclass Manager : public Emp {\npublic:\n    int pay() const override { return 300; }\n};\n\nint main() {\n    Emp *staff[] = { new Emp(), new Manager(), new Emp() };\n    int total = 0;\n    for (Emp *e : staff) {\n        total += e->pay();\n        delete e;\n    }\n    cout << total;\n}', "500"),
    "CP-5502": ("cpp", 'class X { public: X() { cout << "X"; } };\nclass Y { public: Y() { cout << "Y"; } };\n\nclass Z : public Y, public X {\npublic:\n    Z() { cout << "Z"; }\n};\n\nint main() {\n    Z z;\n}', "YXZ"),
}
