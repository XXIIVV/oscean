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
examples.merge_lists=`