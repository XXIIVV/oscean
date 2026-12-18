let examples={}
examples.hello_world=`comment Welcome to POP-2;

function printString s;
	loopif [s]
		then [s] => stdout, s + 1 -> s
	close
end

printString("Hello \\"World\\"!");
`
examples.string_length=`comment Get the length of a string;

function getStringLength s;
	vars start; s -> start;
	loopif [s]
		then s + 1 -> s
	close
	s - start;
end

getStringLength("POP-2");
`
examples.nested_function=`comment A function calling another inside a loop;

function row w;
	vars x; 0 -> x;
	loopif x < w
		then 0x2e => stdout, x + 1 -> x
	close
	0xa => stdout;
end

function box w h;
	vars y; 0 -> y;
	loopif y < h
		then row(w), y + 1 -> y
	close
end

box(4,5);
`
examples.quoted_function=`comment This example shows how to quote a function and apply it;

function double n;
	n + n;
end

function apply fn n;
	n <> fn;
end

apply(@double, 5);
`
examples.factorial=`comment Factorial, recursive;
function factRec n;
	if n = 0
		then 1
	else 
		n * factRec(n-1)
	close
end
factRec(5);

comment Factorial, tailcalls;
function fact n;
	vars p; 1 -> p;
	loopif n
		then n*p -> p, n-1 -> n
	close
	p;
end
fact(5);
`
examples.fizzbuzz=`function fizzbuzz;
	vars i; 1 -> i;
	loopif i < 101 then
		if i % 15 = 0
			then printString("FizzBuzz");
		elseif i % 5 = 0
			then printString("Buzz");
		elseif i % 3 = 0
			then printString("Fizz");
		else
			printNumber(i);
		close
		0xa => stdout;
		i + 1 -> i;
	close
end

function printNumber n;
	if n > 9
		then n / 10 % 10 + 0x30 => stdout
	close
	n % 10 + 0x30 => stdout;
end

function printString s;
	loopif [s]
		then [s] => stdout, s + 1 -> s
	close
end

fizzbuzz();
`
examples.sierpinski=`comment Draw the Sierpiński Triangle;

sierpinski(16);

function sierpinski size;
	vars x y; size - 1 -> y;
	loopif y then
		0 -> x;
		pad(y);
		loopif x+y < size then
			x & y = 0 * 10 + 0x20 => stdout;
			0x20 => stdout;
			x + 1 -> x;
		close
		0x0a => stdout;
		y - 1 -> y;
	close
end

function pad n;
	vars i; 0 -> i;
	loopif i < n then 0x20 => stdout, i + 1 -> i close
end
`
examples.proquints=`comment Convert four bytes into proquints;

printProquints(128, 30, 52, 45);

function printVowel id;
	vars arr:"aiou";
	[#arr + (id & 0x3)] => stdout;
end

function printConsonant id;
	vars arr:"bdfghjklmnprstvz";
	[#arr + (id & 0xf)] => stdout;
end

function printProquint hb lb;
	vars combined;
	hb * 0x100 | lb -> combined;
	printConsonant(combined / 0x1000);
	printVowel(combined / 0x400);
	printConsonant(combined / 0x40);
	printVowel(combined / 0x10);
	printConsonant(combined);
end

function printProquints a b c d;
	printProquint(a, b);
	0x2d => stdout;
	printProquint(c, d);
end
`
