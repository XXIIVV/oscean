'use strict'

let db = {en:{}, lo:{}, pre:{}, suf:{}, groups:{}, warnings:[]}

function is_vowel(letter) {
	return 'aeiou'.indexOf(letter) >= 0
}

function collapse(word) {
	return word.split('').filter((c, i, a) => c != a[i-1] || c == ' ' || c == '.').join('')
}

function strip_vowels(word) {
	let res = word.split('')
	if(res.length < 4 && is_vowel(res[res.length-1]))
		if(res.length < 3 || !is_vowel(res[0]))
			return word
	while(res.length > 1 && is_vowel(res[res.length-1]))
		res.pop()
	return res.join('')
}

function is_hiatus(word) {
	let a = word[word.length-2], b = word[word.length-1]
	return word.length > 1 && is_vowel(a) && is_vowel(b) && a != b
}

function is_reduced(word) {
	return word.split(' ').every((seg) => is_hiatus(seg) || make_lo(seg) == seg)
}

function make_lo(word) {
	return word.split(' ').map((seg) => strip_vowels(collapse(seg))).join(' ')
}

function gloss_key(gloss) {
	return gloss.split('(')[0].trim().toLowerCase()
}

function gloss_note(gloss) {
	return gloss.indexOf('(') >= 0 ? gloss.split('(')[1].split(')')[0].trim() : ''
}

dict.split('\n').forEach((line) => {
	if(!line.trim()) return
	if(line.indexOf('[') < 0)
		return db.warnings.push(`Malformed: ${line}`)
	let lo = line.split('[')[0].trim()
	let raw = line.split('[')[1].split(']')[0].trim(), mark = raw[raw.length-1]
	let whole = mark == '=', regular = mark == '+'
	let types = raw.replace(/[=+]$/, '').trim().split(' ')
	let glosses = line.split(']')[1].split(';').map((g) => g.trim()).filter((g) => g)
	if(lo[0] == '-')
		return db.suf[lo.slice(1)] = glosses.join('; ')
	if(lo[lo.length-1] == '-')
		return db.pre[lo.slice(0, -1)] = glosses.join('; ')
	if(db.lo[lo])
		return db.warnings.push(`Two senses: ${lo}`)
	if(!glosses.length)
		db.warnings.push(`No gloss: ${lo}`)
	if(!is_reduced(lo))
		db.warnings.push(`Not reduced: ${lo} -> ${make_lo(lo)}`)
	db.lo[lo] = {types: types, glosses: glosses, whole: whole, regular: regular}
	glosses.forEach((g) => {
		let k = gloss_key(g), n = gloss_note(g)
		if(!db.en[k]) db.en[k] = []
		if(db.en[k].indexOf(lo) < 0) db.en[k].push(lo)
		if(n) {
			if(!db.groups[n]) db.groups[n] = []
			if(db.groups[n].indexOf(lo) < 0) db.groups[n].push(lo)
		}
	})
})

lo_check_regular()
db.warnings.forEach((w) => console.warn(w))

let en_keys = Object.keys(db.en).sort()
let lo_keys = Object.keys(db.lo).sort()
let affix_count = Object.keys(db.pre).length + Object.keys(db.suf).length

document.getElementById("info").innerHTML = `${lo_keys.length} vocabul, ${affix_count} affix` + (db.warnings.length ? `, <b>${db.warnings.length} monit</b>` : '')

function link(lo) {
	return `<a href='#${lo.replaceAll(" ", "+")}'>${lo}</a>`
}

function print_lo(lo, a, b) {
	let e = db.lo[lo]
	return `${a}<b>${lo}</b>[${e.types.join(' ')}]: ${e.glosses.join(', ')}${b}`
}

function print_en(k, a, b) {
	return `${a}<b>${k}</b>: ${db.en[k].map(link).join(', ')}${b}`
}

function print_groups(lo) {
	let res = ""
	db.lo[lo].glosses.map(gloss_note).filter((n, i, a) => n && a.indexOf(n) == i && db.groups[n].length > 1).forEach((n) => {
		res += `<p><i>${n}</i>: ${db.groups[n].map(link).join(', ')}.</p>`
	})
	return res
}

function print_coin(latin) {
	let lo = make_lo(latin)
	if(!db.lo[lo])
		return `<p>Fac: <b>${latin}</b> &rarr; <b>${lo}</b>, liber.</p>`
	return `<p>Fac: <b>${latin}</b> &rarr; <s>${lo}</s>, jam occupat, tent un alter radic:</p><ul>${print_lo(lo, '<li>', '</li>')}</ul>`
}

function decompose(word, strict) {
	let memo = {}
	function cost(parts) {
		return parts.length + parts.filter((p) => db.lo[p]).length / 10
	}
	function parse(i, state) {
		let key = i + ':' + state
		if(key in memo) return memo[key]
		let best = null
		function take(len, piece, next) {
			let rest = i + len == word.length ? (next < 2 ? null : []) : parse(i + len, next)
			if(rest && (!best || cost([piece].concat(rest)) < cost(best)))
				best = [piece].concat(rest)
		}
		for(let len = word.length - i; len > 0; len--) {
			let seg = word.substr(i, len), end = i + len == word.length
			if(state == 0 && db.pre[seg] && !end) take(len, seg + '-', 1)
			if(state < (strict ? 2 : 3) && len >= 3 && db.lo[seg] && len < word.length) take(len, seg, 2)
			if(state >= 2 && db.suf[seg] && (seg != 's' || end && !strict)) take(len, '-' + seg, 3)
		}
		return memo[key] = best
	}
	let res = parse(0, 0)
	return res && res.length > 1 ? res : null
}

function lo_check_regular() {
	Object.keys(db.lo).filter((k) => db.lo[k].regular && !decompose(k, true)).forEach((k) => db.warnings.push(`Not regular: ${k}`))
}

function piece_gloss(piece) {
	if(piece[0] == '-') return db.suf[piece.slice(1)]
	if(piece[piece.length-1] == '-') return db.pre[piece.slice(0, -1)]
	return db.lo[piece].glosses.join(', ')
}

function print_parts(parts) {
	return parts.map((p) => `${link(p)} <i>(${piece_gloss(p)})</i>`).join(' + ')
}

function print_affix(target) {
	if(target[0] == '-' && db.suf[target.slice(1)])
		return `<p>Suffix: <b>${target}</b>: ${db.suf[target.slice(1)]}</p>`
	if(target[target.length-1] == '-' && db.pre[target.slice(0, -1)])
		return `<p>Prefix: <b>${target}</b>: ${db.pre[target.slice(0, -1)]}</p>`
	return ''
}

function dump() {
	console.log(lo_keys.map((k) => `${k} [${db.lo[k].types.join(' ')}${db.lo[k].whole ? '=' : db.lo[k].regular ? '+' : ''}] ${db.lo[k].glosses.join('; ')}`).join('\n'))
}

function search_term(target) {
	let res = ""
	if(target == "___")
		return dump()
	res += print_affix(target)
	let parts = target.split('-').every((t) => t) ? target.split('-') : [target]
	if(parts.length > 1 && parts.every((t) => db.lo[t]))
		res += `<p>Lø: <b>${target}</b> ex ${print_parts(parts)}</p>`
	if(db.lo[target])
		res += print_lo(target, '<p>Lø: ', '</p>') + print_groups(target)
	let made = parts.length == 1 && !res ? decompose(target, false) : null
	if(made)
		res += `<p>Lø: <b>${target}</b> ex ${print_parts(made)}</p>`
	else if(db.lo[target] && !db.lo[target].whole && (made = decompose(target, true)))
		res += `<p><i>${db.lo[target].regular ? 'Ex' : 'Pot es ex'}</i>: ${print_parts(made)}</p>`
	if(db.en[target])
		res += print_en(target, '<p>Angl: ', '</p>')
	let res_a = en_keys.filter((k) => k.indexOf(target) >= 0 && k != target).map((k) => print_en(k, '<li>', '</li>')).join('')
	if(res_a)
		res += `<p><i>Angl/Lø</i></p><ul>${res_a}</ul>`
	let res_b = lo_keys.filter((k) => k.indexOf(target) >= 0 && k != target).map((k) => print_lo(k, '<li>', '</li>')).join('')
	if(res_b)
		res += `<p><i>Lø/Angl</i></p><ul>${res_b}</ul>`
	if(!res)
		res += `<p>Il es <b>nul respons</b> pro quaer "${target}", tent un alter vocabul.</p>`
	document.getElementById("result").innerHTML += res
}

function run_search(target) {
	if(!target.length) return
	window.location.hash = target.replaceAll(" ", "+")
	document.getElementById("search").value = target
	document.getElementById("result").innerHTML = ""
	if(target[0] == '~')
		return target.slice(1).split(' ').filter((w) => w).forEach((w) => document.getElementById("result").innerHTML += print_coin(w))
	let clean = target.toLowerCase().replaceAll(",","").replaceAll("!","").replaceAll("?","").replaceAll(".","").replaceAll("'"," ").trim()
	if(clean.indexOf(' ') >= 0 && (db.lo[clean] || db.en[clean]))
		return search_term(clean)
	clean.split(" ").forEach(search_term)
}

document.getElementById("search").addEventListener("keyup", (event) => {
	if(event.key === "Enter") run_search(event.target.value.toLowerCase())
})

document.getElementById("button").onclick = (event) => {
	run_search(document.getElementById("search").value.toLowerCase())
}

window.addEventListener("hashchange", () => {
	let h = decodeURIComponent(window.location.hash.substring(1)).replaceAll("+", " ")
	if(h && h != document.getElementById("search").value) run_search(h)
})

if(window.location.hash.substring(1))
	run_search(decodeURIComponent(window.location.hash.substring(1)).replaceAll("+", " "))
