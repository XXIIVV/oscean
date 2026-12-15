'use strict'

function System(emu)
{
	this.vector = 0
	this.meta = 0

	function print_byte(value) {
		return `${(value >> 4).toString(16)}${(value & 0xf).toString(16)}`
	}

	function print_stack(id) {
		const ptr = emu.uxn.get_ptr(id)
		const stk = emu.uxn.get_stk(id)
		let res = `${id ? 'RST' : 'WST'}${ptr - 8 ? ' ' : '|'}`
		for(let i = ptr - 8; i != ptr; i++) {
			res += print_byte(stk[i & 0xff])
			res += ((i + 1) & 0xff) ? ' ' : '|'
		}
		res += `<${print_byte(ptr)}`
		return res
	}

	this.print_wst = () => {
		return print_stack(0)
	}

	this.print_rst = () => {
		return print_stack(1)
	}
}

function Console(emu)
{
	this.vector = 0
	this.stdout_bytes = []
	this.stderr_body = ""

	this.write = (char) => {
		this.stdout_bytes.push(char)
	}

	this.write_string = (s) => {
		for(const b of new TextEncoder().encode(s))
			this.stdout_bytes.push(b)
	}

	this.stdout = () => {
		return new TextDecoder('utf-8').decode(new Uint8Array(this.stdout_bytes))
	}

	this.error = (char) => {
		this.stderr_body += String.fromCharCode(char)
	}

	this.error_string = (s) => {
		this.stderr_body += s
	}

	this.error_byte = (b) => {
		this.stderr_body += b.toString(16)
	}

	this.input = (char, type) => {
		emu.uxn.dev[0x17] = type
		emu.uxn.dev[0x12] = char
		if(this.vector)
			emu.uxn.eval(this.vector)
	}
}

function Emu ()
{
	this.uxn = new Uxn(this)
	this.system = new System(this)
	this.console = new Console(this)

	function doty(now) {
		let start = new Date(now.getFullYear(), 0, 0)
		let diff = (now - start) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000)
		let oneDay = 1000 * 60 * 60 * 24
		return Math.floor(diff / oneDay) - 1
	}

	this.dei = (port) => {
		switch (port) {
		case 0xc0: { const y = new Date().getFullYear(); this.uxn.dev[0xc1] = y & 0xff; return y >> 8; }
		case 0xc2: { return new Date().getMonth(); }
		case 0xc3: { return new Date().getDate(); }
		case 0xc4: { return new Date().getHours(); }
		case 0xc5: { return new Date().getMinutes(); }
		case 0xc6: { return new Date().getSeconds(); }
		case 0xc7: { return new Date().getDay(); }
		case 0xc8: { const d = doty(new Date()); this.uxn.dev[0xc9] = d & 0xff; return d >> 8; }
		}
		return this.uxn.dev[port]
	}

	this.deo = (port, val) => {
		this.uxn.dev[port] = val
		switch(port){
		/* System */
		case 0x01: this.system.vector = (this.uxn.dev[0x00] << 8) | this.uxn.dev[0x01]; break
		case 0x0e: this.console.write_string(`${this.system.print_wst()}\n${this.system.print_rst()}\n`); break
		case 0x0f: console.log("Evaluation ended."); break
		/* Console */
		case 0x11: this.console.vector = (this.uxn.dev[0x10] << 8) | this.uxn.dev[0x11]; break
		case 0x18: this.console.write(val); break
		case 0x19: this.console.error(val); break
		case 0x1a: this.console.error_byte(val); break
		case 0x1b: this.console.error_byte(val); break
		}
	}
}

/*
@|Generics */

function Repl(rom, keyword)
{
	this.live = 0

	this.init = () => {
		// Connect to interface
		this.logs_el = document.getElementById("logs")
		this.editor_el = document.getElementById("editor")
		this.result_el = document.getElementById("result")
		this.run_el = document.getElementById("run")
		this.load_examples()
		this.load_metadata()
		// Connect textarea
		this.editor_el.addEventListener("keydown", (e) => {
			let { keyCode } = e
			let { value, selectionStart, selectionEnd } = this.editor_el
			if (keyCode === 9) { // TAB = 9
				e.preventDefault()
				this.editor_el.value = value.slice(0, selectionStart) + "\t" + value.slice(selectionEnd)
				this.editor_el.setSelectionRange(selectionStart+1, selectionStart+1)
				this.schedule()
			}
			else if (e.ctrlKey && e.key === 'Enter'){
				e.preventDefault()
				this.run()
			}
			else if (e.ctrlKey && e.key === 'l') {
				e.preventDefault()
				this.live = !this.live
				console.log(this.live == 0 ? "Idle" : "Live")
				this.schedule()
			}
		})
		this.editor_el.addEventListener("input", this.schedule)
		this.run_el.addEventListener("click", this.run)
		this.run_el.value = keyword
		document.body.className = "active"
		return this
	}

	this.load_examples = () => {
		this.examples_el = document.getElementById("examples")
		// Load examples
		Object.keys(examples).forEach(key => {
			const name = key.replace(/_/g, " ")
				.split(' ')
				.map(word => word.charAt(0).toUpperCase() + word.slice(1))
				.join(' ')
			this.examples_el.add(new Option(name, key))
		})
		// Load example from hash
		const choice = window.location.hash.slice(1)
		if(examples[choice]) {
			for (let i = 0; i < this.examples_el.options.length; i++)
				if (this.examples_el.options[i].value === choice)
					this.examples_el.selectedIndex = i
			this.select_example(choice)
		} else
			this.select_example(0)
		// Connect examples
		this.examples_el.addEventListener('change', (e) => {
			this.select_example(e.currentTarget.value)
		}, true)
	}
	
	this.load_metadata = () => {
		if(rom[0] != 0xa0) return
		if(rom[3] != 0x80) return
		if(rom[4] != 0x06) return
		if(rom[5] != 0x37) return
		let addr = (rom[1] << 8 | rom[2]) - 0xff
		let str = ""
		while(rom[addr])
			str += String.fromCharCode(rom[addr++]);
		console.log(str)
	}

	this.schedule = () => {
		if(!this.live) return
		clearTimeout(this.timer)
		this.timer = setTimeout(() => {
			if(balanced(this.editor_el.value)) this.run()
		}, 150)
	}

	function balanced(s) {
		let depth = 0, comment = 0
		for(const c of s) {
			if(c == '(') comment++
			else if(c == ')') { if(!comment--) return false }
			else if(comment) continue
			else if(c == '[') depth++
			else if(c == ']' && !depth--) return false
		}
		return !depth && !comment
	}

	this.popup = (text) => {
		const popup = window.open('', 'Popup', 'width=400,height=300')
		popup.document.body.innerHTML = `<pre>${text}</pre>`
	}

	this.select_example = (value) => {
		this.editor_el.value = value ? examples[value].trim() : examples.hello_world
		this.logs_el.innerHTML = `Press <b>${keyword}</b> to evaluate.`
	}

	this.run = () => {
		const query = this.editor_el.value + '\n';
		const encoder = new TextEncoder();
		const queryBytes = encoder.encode(query);
		const emu = new Emu();
		if(this.live) emu.uxn.limit = 0x400000;
		emu.uxn.dev[0x17] = 1;
		emu.uxn.load(rom).eval(0x0100);
		for (let i = 0; i < queryBytes.length; i++) 
			emu.console.input(queryBytes[i], 1);
		emu.console.input(0x00, 4);
		if(this.live) {
			if(emu.uxn.exhausted) {
				this.result_el.textContent = `Too long, press ${keyword}.`
				return
			}
			if(emu.console.stderr_body.includes("parse error"))
				return
		}
		const segments = mojibake(emu.console.stderr_body.trim()).split('\n');
		if(segments.length > 50)
			this.logs_el.textContent = "..\n" + segments.slice(-50).join('\n');
		else
			this.logs_el.textContent = segments.join('\n');
		this.logs_el.scrollTop = this.logs_el.scrollHeight;
		this.editor_el.focus();
		this.postrun(emu.console.stdout().trimEnd(), emu.console.stderr_body);
	}
	
	function mojibake(brokenStr) {
		const bytes = new Uint8Array(brokenStr.length);
		for (let i = 0; i < brokenStr.length; i++) 
			bytes[i] = brokenStr.charCodeAt(i) & 0xFF;
		const decoder = new TextDecoder('utf-8');
		return decoder.decode(bytes);
	}
	
	this.postrun = (stdout, stderr) => {
		this.emit(stdout)
	}
	
	this.emit = (res) => {
		if(res.includes('\n') && !this.live) {
			this.popup(res)
			this.result_el.textContent = "Result in new window"
		} else
			this.result_el.textContent = res
	}
}
