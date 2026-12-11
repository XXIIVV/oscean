let examples={}
examples.hello_world=`( Yo!Joy can always undo a computation )

1 2 pair            ( a cell: [1 . 2] )
3 4 add             ( add keeps its right side: 7 4 )
7 0 xor             ( xor onto zero copies: 7 7 )
10 20 30 2 roll     ( roll lifts an item: 20 30 10 2 )
5 12 [xor] run      ( quotations are data until run: 5 9 )
5 9 [xor] ~run      ( ~ runs them backward: 5 12 )

( The whole program is then ran
	backward to validate it )
`
examples.loop=`( Counted loop )

0 4 0

[0 0 eq] [] [1 add ~1 2 dig 1 dig add 2 dig 1 dig] [0 eq] loop

( i met n, so xor leaves a zero to remove )

xor ~0
`
examples.multiply=`( Multiply: x n -- x n x*n )

4 3

0 -2 dig 0

[0 0 eq] [] [3 dig 3 dig add 3 dig 3 dig 1 add ~1] [0 eq] loop

( i met n, so xor leaves a zero to remove )

xor ~0 2 dig
`
examples.fibonacci=`( Fibonacci: n -- F(n) F(n+1) n )

10 0 1 2 dig

( [from] [do] [loop] [until] loop: count i up to n )

0 [0 0 eq] [] [3 dig 3 dig add 1 dig 3 dig 3 dig 1 add ~1] [0 eq] loop

( i now equals n, xor leaves a 0 for ~0 to remove )

xor ~0
`
examples.reverse_list=`( Reverse a list in place, 
	every ~pair frees the cell the next pair takes )

1 2 3 0 pair pair pair 0

[0 0 eq] [] [1 dig ~pair -2 dig 1 dig pair] [1 dig 0 0 eq] loop

1 dig ~0
`
examples.factorial=`( Psi-Lisp factorial )

5 1 1 dig
[1 dig 1 0 eq]
[	0 -2 dig 0 [0 0 eq] [] [3 dig 3 dig add 3 dig 3 dig 1 add ~1] [0 eq] loop xor ~0 2 dig
	-2 dig 1 dig
	[1 dig 0 xor -2 dig 0 [0 0 eq] [] [-3 dig 1 dig ~add 1 dig 3 dig 1 add ~1] [1 dig 0 0 eq] loop 1 dig ~0] ~run
	~[1 dig 0 xor -2 dig 0 [0 0 eq] [] [-3 dig 1 dig ~add 1 dig 3 dig 1 add ~1] [1 dig 0 0 eq] loop 1 dig ~0] ]
[-1 add ~-1]
[1 0 eq] loop

~1`
