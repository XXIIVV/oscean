let examples={}
examples.hello_world=`( This is a comment, and is ignored by the compiler.
  Click the Reduce button to evaluate the program.
  Select the next example with the dropdown. )

1 2 pair            ( a cell: [1 . 2] )
3 4 add             ( add keeps its right side: 7 4 )
7 0 xor             ( xor onto zero copies: 7 7 )
10 20 30 2 roll     ( roll lifts an item: 20 30 10 2 )
5 12 [xor] run      ( quotations are data until run: 5 9 )
5 9 [xor] ~run      ( ~ runs them backward: 5 12 )
5 [~6] try          ( try reports getting stuck: 5 [~6] 1 )

( The whole program is then ran backward and validated, 
	It will print "Ok." if it is reversible, enjoy! )
`
examples.loop=`( Counted loop: total n i )

@inc ( n -- n+1 ) [1 add ~1]
@swap ( a b -- b a ) [1 dig]
@accumulate ( total n i -- total+i n i ) [2 dig swap add 2 dig swap]

0 4 0
[~0] [] [inc accumulate] [xor ~0] loop

( i met n, so xor leaves a zero to remove )

xor ~0
`
examples.multiply=`( Multiply: x n -- x n x*n )

@inc ( n -- n+1 ) [1 add ~1]
@flip ( a b c d -- c d a b ) [3 dig 3 dig]

4 3
0 -2 dig 0
[~0] [] [flip add flip inc] [xor ~0] loop

( i met n, so xor leaves a zero to remove )

xor ~0 2 dig
`
examples.fibonacci=`( Fibonacci: a b -- b a+b )

@fib ( a b -- b a+b ) [add 1 dig]
@fib5 [fib fib fib fib fib]

0 1
fib5            ( 5 8 )
fib5            ( 55 89 )
~fib5 ~fib5     ( 0 1 )
~fib5           ( 5 -3 )
~fib5           ( -55 34 )
`
examples.factorial=`( Psi-Lisp factorial )

@inc ( n -- n+1 ) [1 add ~1]
@dec ( n -- n-1 ) [-1 add ~-1]
@swap ( a b -- b a ) [1 dig]
@flip ( a b c d -- c d a b ) [3 dig 3 dig]

@mul ( x n -- x n x*n ) [
	0 -2 dig 0 [~0] [] [flip add flip inc] [xor ~0] loop xor ~0 2 dig ]

@div ( p n -- p n p/n ) [
	swap 0 xor -2 dig 0
	[~0] [] [-3 dig swap ~add swap 3 dig inc] [swap ~0] loop
	swap ~0 ]

@mul-in ( a i -- a*i i ) [
	mul -2 dig swap ~div ]

@fact ( n -- n! ) [
	1 swap [swap ~1] [mul-in] [dec] [~1] loop ~1 ]

5 fact          ( 120 )
720 ~fact       ( 6 )`
examples.reverse_list=`( Reverse a list in place,
	every ~pair frees the cell the next pair takes )

@swap ( a b -- b a ) [1 dig]
@move ( list acc -- list' acc' ) [swap ~pair -2 dig swap pair]

1 2 3 0 pair pair pair 0

[~0] [] [move] [swap ~0] loop

swap ~0`
examples.fizzbuzz=`( Fizzbuzz, but 
    103 is for fizz
    105 is for buzz
    115 is for fizzbuzz )

@fizzbuzz ( -- L ) [
    0 0 0 0 [3 dig ~0] [step] [] [2 dig ~100] loop
    ~0 ~1 ~100 reverse]
@step ( L i f b -- L' i' f' b' ) [
    2 dig 1 add ~1 -2 dig swap next3 swap next5
    label 4 dig pair -3 dig]
@label ( i f b -- i f b x ) [
    [~0 ~0] [~115] [115]
    [[swap ~0] [~103] [103]
    [[~0] [~105] [105] [2 dig 0 xor -3 dig] if] if] if]
@reverse ( L -- L' ) [
    0 [~0] [] [1 dig ~pair -2 dig 1 dig pair] [1 dig ~0] loop 1 dig ~0]
@next3 ( f -- f' ) [[~2] [~0] [~2 0] [1 add ~1] if]
@next5 ( b -- b' ) [[~4] [~0] [~4 0] [1 add ~1] if]
@swap ( a b -- b a ) [1 dig]

fizzbuzz`
examples.forth=`( Forth hosted in Yo-Joy. 
	S=stack, G=graveyard, D=trace )

@forth ( P -- S G D ) [
	0 0 0 3 dig
	[1 dig ~0] [] [step] [~0] loop ~0]

@step ( S G D P -- S' G' D' P' ) [
	[literal?] [1 dig ~pair 1 dig ~0]
	[~pair 1 dig ~pair 5 dig pair -4 dig 2 dig pair 1 dig]
	[~pair -4 dig 1 dig -3 dig 0 pair run ~pair ~0 3 dig pair 3 dig] if]
	
@push ( L x -- [x . L] ) [
	1 dig pair]

@literal? ( [[0 . n] . P] -- ) [
	~pair 1 dig ~pair 1 dig ~0]

@mul ( x n -- x n x*n ) [0 -2 dig 0
	[~0] [] [3 dig 3 dig add 3 dig 3 dig 1 add ~1] [xor ~0] loop
	xor ~0 2 dig]

@binary ( S G [f] -- S' G' [f] ) [
	-2 dig 1 dig ~push 1 dig ~push 2 dig 4 dig run
	-4 dig 3 dig 1 dig push -2 dig push 1 dig 2 dig]

(
@|Words )

@+ ( a b -- a+b ) [[add] binary ~[add]]
@- ( a b -- a-b ) [[~add] binary ~[~add]]
@* ( a b -- a*b ) [[mul -2 dig pair] binary ~[mul -2 dig pair]]
@dup ( a -- a a ) [1 dig ~push 0 xor -2 dig push 1 dig push 1 dig]
@drop ( a -- ) [1 dig ~push 2 dig 1 dig push]
@swap ( a b -- b a ) [1 dig ~push 1 dig ~push 1 dig 2 dig push 1 dig push 1 dig]

(
@|Test )

[2 3 + 4 * dup drop]
( run ) forth
( undo ) ~forth
`
examples.church=`( Numbers are quotations that runs a program n times )

@count ( N -- N n ) [
	0 [1 add ~1] 2 dig run swap ~[1 add ~1] swap]

@plus ( M N -- M M+N ) [
	[1 dig ~0] [1 dig ~0] []
	[swap ~pair -2 dig copy -3 dig swap pair plus -2 dig pair swap] if]

@times ( M N -- M N M*N )
	[0 times']

@times' ( M N P -- M N P' ) [
	[2 dig ~0] [2 dig ~0] []
	[2 dig ~pair -3 dig -3 dig plus times' 3 dig 3 dig pair -2 dig] if]

@copy [0 xor]
@swap [1 dig]
@succ ( N -- N+1 ) [5 swap pair]
@zero ( -- N ) [[]]
@one ( -- N ) [[run]]
@two [one succ]
@three [two succ]
@four [three succ]

two three plus four times count
`
examples.sierpinski=`( Sierpinski's Triangle
	Uses secret '15 opcode for printing. )

@step ( L -- L' ) [
	0 swap row swap ~0]
@row ( p L -- p L' ) [
	[~0] [~0] [] [~pair row -2 dig xor 2 dig pair] if]
@start ( -- L ) [
	[1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0] atoms]
@atoms ( L -- L' ) [
	[~0] [~0] [] [~pair atoms swap ~pair swap ~0 swap pair] if]
@swap ( a b -- b a ) [1 dig]

start 
[start xor ~0] ['15 step] [] [start xor ~0] loop
`
examples.metacircular=`( eval is defined by using three main functions called evitem,
  evcon and evlis. evitem handles an item of a program,
  while evcon and evlis handle the quotations. Each clause
  has a result column needed by the evaluator to run backward. )

@eval ( S P -- S' P ) [
  [~0]     [~0]    []
  [[atom?] [atom?] [run]
                   [evpair run ~evpair] if] if]

@evpair ( [x . r] -- [X . [r eval ~r]] ) [
  ~pair swap evitem swap evquo pair]

@evitem ( x -- X ) [
  [atom?] [atomic?] [evatom] [evcell] if]

@evatom ( x -- X ) [
  [~RUN]    [EVAL xor ~0]    [~RUN EVAL]
  [[~UNRUN] [UNEVAL xor ~0]  [~UNRUN UNEVAL]
  [[~TRY]   [EVTRY xor ~0]   [~TRY EVTRY]
  [[~UNTRY] [UNEVTRY xor ~0] [~UNTRY UNEVTRY]
                             [] if] if] if] if]

@evcell ( x -- X ) [
  [CALL head?]    [IF block?]    [evword IF block]
  [[UNCALL head?] [UNIF block?]  [evword UNIF block]
  [[IF head?]     [IF head?]     [evcon]
  [[UNIF head?]   [UNIF head?]   [evcon]
  [[LOOP head?]   [LOOP head?]   [evcon]
  [[UNLOOP head?] [UNLOOP head?] [evcon]
                                 [] if] if] if] if] if] if]

( head? and block? are defined below. )

@evcon ( [h t r a b] -- [h T R A B] ) [
  ~pair evlis pair]

@evlis ( L -- L' ) [
  [~0] [~0] [] [~pair evlis swap evquo cons] if]

@evquo ( q -- [q eval ~q] ) [
  copy unlit 0 pair EVAL cons swap lit cons]

@evword ( w -- [w body swap ~w eval w swap ~body ~w] ) [
  0 swap copy unlit emit UNBODY emit DIG 1 pair emit copy lit emit
  EVAL emit copy unlit emit DIG 1 pair emit BODY emit lit cons]

@evtry ( S q -- S' q c ) [
  evquo try swap ~evquo swap]

(
@|Callers )

@EVAL [[eval] ~pair ~0]
@UNEVAL [[~eval] ~pair ~0]
@EVTRY [[evtry] ~pair ~0]
@UNEVTRY [[~evtry] ~pair ~0]

(
@|Dictionary )

@RUN [5]    @TRY [6]    @BODY [7]    @IF [9]    @LOOP [10]   @CALL [12]
@UNRUN [21] @UNTRY [22] @UNBODY [23] @UNIF [25] @UNLOOP [26] @UNCALL [28]
@DIG [11]

( 
@|Utils )

@atom? ( x -- x ) [
  [~pair pair] [~pair pair] [0 ~1] [] if]
@atomic? ( X -- X ) [
  [~pair pair] [~pair pair] [[CALL head?] [CALL head?] [] [UNCALL head?] if]
                            [] if]
@head? ( [h . t] h -- [h . t] ) [
  swap ~pair swap 2 dig xor ~0 swap pair]
@block? ( X h -- X ) [
  head? ~pair ~pair swap ~0 0 swap pair pair]
@block ( F h -- X ) [
  swap 0 0 cons swap cons 0 cons 0 cons swap cons]
@emit ( L w i -- L' w ) [
  2 dig swap cons swap]
@lit ( v -- [0 . v] ) [
  0 swap pair]
@unlit ( v -- [16 . v] ) [
  16 swap pair]
@cons ( L x -- [x . L] ) [
  swap pair]
@copy ( x -- x x ) [
  0 xor]
@swap ( a b -- b a ) [
  1 dig]

( 
@|Test )

5 12 [xor]
( fwd evaluator ) eval
( bwd evaluator ) ~eval
( fwd evaluator interpreting fwd evaluator ) [eval] eval ~[eval]
( fwd evaluator interpreting bwd evaluator ) [~eval] eval ~[~eval]
`
