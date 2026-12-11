let examples={}
examples.hello_world=`( Yo!Joy is thermodynamically honest. )

1 2 pair            ( a cell: [1 . 2] )
3 4 add             ( add keeps its right side: 7 4 )
7 0 xor             ( xor onto zero copies: 7 7 )
10 20 30 2 roll     ( roll lifts an item: 20 30 10 2 )
5 12 [xor] run      ( quotations are data until run: 5 9 )
5 9 [xor] ~run      ( ~ runs them backward: 5 12 )

( The whole program is then ran
	backward to validate it )
`
examples.loop=`( Counted loop: total n i )

%inc ( n -- n+1 ) { 1 add ~1 }
%swap ( a b -- b a ) { 1 dig }
%is-zero ( n -- n f ) { 0 0 eq }
%accumulate ( total n i -- total+i n i ) { 2 dig swap add 2 dig swap }

0 4 0
[is-zero] [] [inc accumulate] [0 eq] loop

( i met n, so xor leaves a zero to remove )

xor ~0`
examples.multiply=`( Multiply: x n -- x n x*n )

%inc ( n -- n+1 ) { 1 add ~1 }
%is-zero ( n -- n f ) { 0 0 eq }
%flip ( a b c d -- c d a b ) { 3 dig 3 dig }

4 3
0 -2 dig 0
[is-zero] [] [flip add flip inc] [0 eq] loop

( i met n, so xor leaves a zero to remove )

xor ~0 2 dig`
examples.fibonacci=`( Fibonacci: n -- F(n) F(n+1) n )

%inc ( n -- n+1 ) { 1 add ~1 }
%swap ( a b -- b a ) { 1 dig }
%is-zero ( n -- n f ) { 0 0 eq }
%flip ( a b c d -- c d a b ) { 3 dig 3 dig }

10 0 1 2 dig 0
[is-zero] [] [flip add swap flip inc] [0 eq] loop

( i now equals n, xor leaves a 0 for ~0 to remove )

xor ~0`
examples.reverse_list=`( Reverse a list in place,
	every ~pair frees the cell the next pair takes )

%swap ( a b -- b a ) { 1 dig }
%is-zero ( n -- n f ) { 0 0 eq }
%move ( list acc -- list' acc' ) { swap ~pair -2 dig swap pair }

1 2 3 0 pair pair pair 0
[is-zero] [] [move] [swap is-zero] loop

swap ~0`
examples.factorial=`( Psi-Lisp factorial )

%inc ( n -- n+1 ) { 1 add ~1 }
%dec ( n -- n-1 ) { -1 add ~-1 }
%swap ( a b -- b a ) { 1 dig }
%is-zero ( n -- n f ) { 0 0 eq }
%flip ( a b c d -- c d a b ) { 3 dig 3 dig }

%mul ( x n -- x n x*n ) {
	0 -2 dig 0 [is-zero] [] [flip add flip inc] [0 eq] loop xor ~0 2 dig }

%div ( p n -- p n p/n ) {
	swap 0 xor -2 dig 0
	[is-zero] [] [-3 dig swap ~add swap 3 dig inc] [swap is-zero] loop
	swap ~0 }

%mul-in ( a i -- a*i i ) {
	mul -2 dig swap ~div }

%fact ( n -- n! ) {
	1 swap [swap 1 0 eq] [mul-in] [dec] [1 0 eq] loop ~1 }

5 fact          ( 120 )
720 ~fact       ( 6 )`
